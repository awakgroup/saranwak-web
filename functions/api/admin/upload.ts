import {
    isAdminAuthenticated,
    type AdminAuthEnv,
} from "../../_lib/admin-auth";

type Env = AdminAuthEnv & {
    MEDIA_BUCKET?: R2Bucket;
    R2_PUBLIC_URL?: string;
};

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME_TYPES: Record<string, string> = {
    "image/webp": "webp",
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/avif": "avif",
};

function hasValidImageSignature(buffer: ArrayBuffer, ext: string): boolean {
    const bytes = new Uint8Array(buffer);
    if (bytes.length < 12) return false;

    if (ext === "jpg") {
        return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    }
    if (ext === "png") {
        return (
            bytes[0] === 0x89 &&
            bytes[1] === 0x50 &&
            bytes[2] === 0x4e &&
            bytes[3] === 0x47 &&
            bytes[4] === 0x0d &&
            bytes[5] === 0x0a &&
            bytes[6] === 0x1a &&
            bytes[7] === 0x0a
        );
    }
    if (ext === "webp") {
        return (
            bytes[0] === 0x52 &&
            bytes[1] === 0x49 &&
            bytes[2] === 0x46 &&
            bytes[3] === 0x46 &&
            bytes[8] === 0x57 &&
            bytes[9] === 0x45 &&
            bytes[10] === 0x42 &&
            bytes[11] === 0x50
        );
    }
    if (ext === "avif") {
        const ftyp =
            bytes[4] === 0x66 &&
            bytes[5] === 0x74 &&
            bytes[6] === 0x79 &&
            bytes[7] === 0x70;
        const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
        return ftyp && (brand === "avif" || brand === "avis" || brand === "mif1");
    }
    return false;
}

function jsonResponse(body: unknown, status = 200) {
    return Response.json(body, {
        status,
        headers: {
            "Cache-Control": "no-store",
        },
    });
}

function sanitizeSlug(raw?: string | null) {
    const cleaned = String(raw ?? "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, "");

    return cleaned || "general";
}

function extractMediaKeyFromUrlOrKey(value?: string | null) {
    const raw = String(value ?? "").trim();
    if (!raw) return null;

    if (raw.startsWith("/api/media/")) {
        return raw.slice("/api/media/".length);
    }

    try {
        const parsed = new URL(raw);
        if (parsed.pathname.startsWith("/api/media/")) {
            return parsed.pathname.slice("/api/media/".length);
        }
    } catch {
        // Treat as raw key if it doesn't contain path traversal
    }

    if (!raw.includes("..") && raw.startsWith("places/")) {
        return raw;
    }

    return null;
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
    if (!(await isAdminAuthenticated(context.request, context.env))) {
        return jsonResponse(
            { success: false, message: "Unauthorized. Silakan login ulang." },
            401
        );
    }

    if (!context.env.MEDIA_BUCKET) {
        return jsonResponse(
            {
                success: false,
                message:
                    "Storage foto (Cloudflare R2 binding MEDIA_BUCKET) belum diaktifkan di dashboard Cloudflare.",
            },
            503
        );
    }

    try {
        const formData = await context.request.formData();
        const file = formData.get("file");
        const slugRaw = formData.get("slug");

        if (!(file instanceof File)) {
            return jsonResponse(
                { success: false, message: "File gambar tidak ditemukan." },
                400
            );
        }

        const ext = ALLOWED_MIME_TYPES[file.type.toLowerCase()];
        if (!ext) {
            return jsonResponse(
                {
                    success: false,
                    message: "Format gambar harus WebP, JPG, PNG, atau AVIF.",
                },
                400
            );
        }

        if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
            return jsonResponse(
                {
                    success: false,
                    message: "Ukuran file maksimal 5 MB.",
                },
                400
            );
        }

        const folder = sanitizeSlug(typeof slugRaw === "string" ? slugRaw : null);
        const randomId = Math.random().toString(36).slice(2, 8);
        const key = `places/${folder}/${Date.now()}-${randomId}.${ext}`;

        const buffer = await file.arrayBuffer();

        if (!hasValidImageSignature(buffer, ext)) {
            return jsonResponse(
                {
                    success: false,
                    message: "Isi file tidak cocok dengan format gambar yang diizinkan.",
                },
                400
            );
        }

        await context.env.MEDIA_BUCKET.put(key, buffer, {
            httpMetadata: {
                contentType: file.type,
                cacheControl: "public, max-age=31536000, immutable",
            },
        });

        const publicBase = context.env.R2_PUBLIC_URL?.replace(/\/+$/, "");
        const url = publicBase ? `${publicBase}/${key}` : `/api/media/${key}`;

        return jsonResponse({
            success: true,
            url,
            key,
            size: file.size,
            contentType: file.type,
        });
    } catch (error) {
        console.error("POST /api/admin/upload error:", error);
        return jsonResponse(
            { success: false, message: "Gagal mengunggah foto ke storage." },
            500
        );
    }
};

export const onRequestDelete: PagesFunction<Env> = async (context) => {
    if (!(await isAdminAuthenticated(context.request, context.env))) {
        return jsonResponse(
            { success: false, message: "Unauthorized. Silakan login ulang." },
            401
        );
    }

    if (!context.env.MEDIA_BUCKET) {
        return jsonResponse({ success: true, message: "No bucket configured." });
    }

    try {
        const urlParam = new URL(context.request.url).searchParams.get("url");
        let key = extractMediaKeyFromUrlOrKey(urlParam);

        if (!key) {
            const body = (await context.request.json().catch(() => null)) as {
                url?: string;
                key?: string;
            } | null;
            key = extractMediaKeyFromUrlOrKey(body?.key || body?.url);
        }

        if (!key) {
            return jsonResponse(
                { success: false, message: "Key media tidak valid." },
                400
            );
        }

        await context.env.MEDIA_BUCKET.delete(key);

        return jsonResponse({
            success: true,
            message: "File foto dihapus dari storage.",
        });
    } catch (error) {
        console.error("DELETE /api/admin/upload error:", error);
        return jsonResponse(
            { success: false, message: "Gagal menghapus foto dari storage." },
            500
        );
    }
};
