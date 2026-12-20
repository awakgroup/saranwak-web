type Env = {
    MEDIA_BUCKET?: R2Bucket;
};

function getObjectKey(params: Record<string, string | string[]>) {
    const rawPath = params.path;
    const segments = Array.isArray(rawPath) ? rawPath : rawPath ? [rawPath] : [];
    const key = segments.join("/").replace(/^\/+/, "");

    if (!key || key.includes("..")) {
        return null;
    }

    return key;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
    if (!context.env.MEDIA_BUCKET) {
        return new Response("Storage not configured", { status: 404 });
    }

    const key = getObjectKey(context.params);
    if (!key) {
        return new Response("Invalid media path", { status: 400 });
    }

    const edgeCache = (caches as unknown as { default?: Cache }).default;
    const cacheKey = new Request(context.request.url, { method: "GET" });

    if (edgeCache) {
        const cached = await edgeCache.match(cacheKey);
        if (cached) {
            return cached;
        }
    }

    const object = await context.env.MEDIA_BUCKET.get(key);
    if (!object) {
        return new Response("Media not found", { status: 404 });
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("etag", object.httpEtag);
    if (!headers.get("content-type")) {
        headers.set("content-type", "image/webp");
    }
    headers.set("cache-control", "public, max-age=31536000, immutable");
    headers.set("cdn-cache-control", "public, max-age=31536000, immutable");

    const response = new Response(object.body, {
        status: 200,
        headers,
    });

    if (edgeCache) {
        context.waitUntil(edgeCache.put(cacheKey, response.clone()));
    }

    return response;
};

export const onRequestHead: PagesFunction<Env> = async (context) => {
    if (!context.env.MEDIA_BUCKET) {
        return new Response(null, { status: 404 });
    }

    const key = getObjectKey(context.params);
    if (!key) {
        return new Response(null, { status: 400 });
    }

    const object = await context.env.MEDIA_BUCKET.head(key);
    if (!object) {
        return new Response(null, { status: 404 });
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("etag", object.httpEtag);
    if (!headers.get("content-type")) {
        headers.set("content-type", "image/webp");
    }
    headers.set("cache-control", "public, max-age=31536000, immutable");

    return new Response(null, {
        status: 200,
        headers,
    });
};
