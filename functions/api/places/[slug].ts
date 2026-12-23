type Env = {
    DB: D1Database;
};

type PlaceRow = {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    short_description: string | null;
    characteristics?: string | null;
    category_id: string | null;
    address: string | null;
    area: string | null;
    city: string | null;
    price_min: number | null;
    price_max: number | null;
    price_range: string | null;
    image_url: string | null;
    instagram_url: string | null;
    google_maps_url: string | null;
    whatsapp_url: string | null;
    website_url: string | null;
    opening_hours: string | null;
    wifi_download_mbps?: number | null;
    wifi_upload_mbps?: number | null;
    wifi_suitability?: string | null;
    wifi_tested_at?: string | null;
    is_featured: number;
    is_active: number;
    created_at: string;
    updated_at: string;
    category_name: string | null;
    category_slug: string | null;
};

type TagRow = {
    id: string;
    name: string;
    slug: string;
    type: string;
};

type GalleryRow = {
    id: string;
    image_url: string;
    alt_text: string | null;
    sort_order: number;
};

function getPublicCacheHeaders() {
    return {
        "Cache-Control":
            "public, max-age=60, s-maxage=300, stale-while-revalidate=86400",
        "CDN-Cache-Control": "public, max-age=300",
        "Cloudflare-CDN-Cache-Control": "public, max-age=300",
    };
}

export const onRequestHead: PagesFunction<Env> = async () => {
    return new Response(null, {
        status: 200,
        headers: getPublicCacheHeaders(),
    });
};

let hasEnsuredWifiColumns = false;

async function ensureWifiColumns(db: D1Database) {
    if (hasEnsuredWifiColumns) return;
    const alterStatements = [
        "ALTER TABLE places ADD COLUMN wifi_download_mbps REAL",
        "ALTER TABLE places ADD COLUMN wifi_upload_mbps REAL",
        "ALTER TABLE places ADD COLUMN wifi_suitability TEXT",
        "ALTER TABLE places ADD COLUMN wifi_tested_at TEXT",
    ];
    for (const sql of alterStatements) {
        try {
            await db.prepare(sql).run();
        } catch {
            // Ignored if column already exists
        }
    }
    hasEnsuredWifiColumns = true;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
    try {
        const slug = context.params.slug;

        if (!slug || typeof slug !== "string") {
            return Response.json(
                {
                    success: false,
                    message: "Slug is required",
                },
                { status: 400 }
            );
        }

        const edgeCache = (caches as unknown as { default?: Cache }).default;
        const cacheKey = new Request(context.request.url, { method: "GET" });

        if (edgeCache) {
            const cached = await edgeCache.match(cacheKey);
            if (cached) {
                return cached;
            }
        }


        await ensureWifiColumns(context.env.DB);

        const place = await context.env.DB
            .prepare(
                `
        SELECT
          p.id,
          p.name,
          p.slug,
          p.description,
          p.short_description,
          p.characteristics,
          p.category_id,
          p.address,
          p.area,
          p.city,
          p.price_min,
          p.price_max,
          p.price_range,
          p.image_url,
          p.instagram_url,
          p.google_maps_url,
          p.whatsapp_url,
          p.website_url,
          p.opening_hours,
          p.wifi_download_mbps,
          p.wifi_upload_mbps,
          p.wifi_suitability,
          p.wifi_tested_at,
          p.is_featured,
          p.is_active,
          p.created_at,
          p.updated_at,
          c.name AS category_name,
          c.slug AS category_slug
        FROM places p
        LEFT JOIN categories c ON c.id = p.category_id
        WHERE p.slug = ? AND p.is_active = 1
        LIMIT 1
      `
            )
            .bind(slug)
            .first<PlaceRow>();

        if (!place) {
            return Response.json(
                {
                    success: false,
                    message: "Place not found",
                },
                { status: 404 }
            );
        }

        let characteristics = null;
        if (place.characteristics) {
            try {
                characteristics = JSON.parse(place.characteristics);
            } catch {
                characteristics = null;
            }
        }

        const [tags, galleries] = await Promise.all([
            context.env.DB
                .prepare(
                    `
        SELECT 
          t.id,
          t.name,
          t.slug,
          t.type
        FROM tags t
        INNER JOIN place_tags pt ON pt.tag_id = t.id
        WHERE pt.place_id = ?
        ORDER BY t.type ASC, t.name ASC
      `
                )
                .bind(place.id)
                .all<TagRow>(),
            context.env.DB
                .prepare(
                    `
        SELECT 
          id,
          image_url,
          alt_text,
          sort_order
        FROM galleries
        WHERE place_id = ?
        ORDER BY sort_order ASC, created_at ASC
      `
                )
                .bind(place.id)
                .all<GalleryRow>(),
        ]);

        const response = Response.json(
            {
                success: true,
                data: {
                    ...place,
                    characteristics,
                    tags: tags.results ?? [],
                    galleries: galleries.results ?? [],
                },
            },
            {
                status: 200,
                headers: getPublicCacheHeaders(),
            }
        );

        if (edgeCache) {
            context.waitUntil(edgeCache.put(cacheKey, response.clone()));
        }

        return response;
    } catch (error) {
        console.error("GET /api/places/[slug] error:", error);

        return Response.json(
            {
                success: false,
                message: "Failed to fetch place detail",
            },
            { status: 500 }
        );
    }
};