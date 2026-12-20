type EncodedImage = {
    blob: Blob;
    mimeType: string;
    ext: string;
};

function canvasToBlob(
    canvas: HTMLCanvasElement,
    mimeType: string,
    quality: number
): Promise<Blob | null> {
    return new Promise((resolve) => {
        canvas.toBlob((blob) => resolve(blob), mimeType, quality);
    });
}

async function encodeSurface(
    source: ImageBitmap | HTMLImageElement,
    targetWidth: number,
    targetHeight: number,
    quality: number
): Promise<EncodedImage | null> {
    if (typeof OffscreenCanvas !== "undefined") {
        try {
            const offscreen = new OffscreenCanvas(targetWidth, targetHeight);
            const ctx = offscreen.getContext("2d");
            if (ctx) {
                ctx.drawImage(source, 0, 0, targetWidth, targetHeight);
                const webpBlob = await offscreen.convertToBlob({
                    type: "image/webp",
                    quality,
                });
                if (webpBlob && webpBlob.size > 0 && webpBlob.type === "image/webp") {
                    return { blob: webpBlob, mimeType: "image/webp", ext: "webp" };
                }
                const jpegBlob = await offscreen.convertToBlob({
                    type: "image/jpeg",
                    quality,
                });
                if (jpegBlob && jpegBlob.size > 0) {
                    return { blob: jpegBlob, mimeType: "image/jpeg", ext: "jpg" };
                }
            }
        } catch {
            // Fall through to HTMLCanvasElement
        }
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.drawImage(source, 0, 0, targetWidth, targetHeight);

    const webpBlob = await canvasToBlob(canvas, "image/webp", quality);
    if (webpBlob && webpBlob.size > 0 && webpBlob.type === "image/webp") {
        return { blob: webpBlob, mimeType: "image/webp", ext: "webp" };
    }

    const jpegBlob = await canvasToBlob(canvas, "image/jpeg", quality);
    if (jpegBlob && jpegBlob.size > 0) {
        return { blob: jpegBlob, mimeType: "image/jpeg", ext: "jpg" };
    }

    return null;
}

async function encodeViaImageBitmap(
    file: File,
    maxWidth: number,
    quality: number
): Promise<EncodedImage | null> {
    if (typeof createImageBitmap !== "function") return null;

    let bitmap: ImageBitmap | null = null;
    try {
        bitmap = await createImageBitmap(file, {
            resizeWidth: maxWidth,
            resizeQuality: "medium",
        });

        // Some browsers ignore resizeWidth if image is already smaller or unsupported
        let targetWidth = bitmap.width;
        let targetHeight = bitmap.height;
        if (targetWidth > maxWidth) {
            targetHeight = Math.round((targetHeight * maxWidth) / targetWidth);
            targetWidth = maxWidth;
        }

        return await encodeSurface(bitmap, targetWidth, targetHeight, quality);
    } catch {
        return null;
    } finally {
        bitmap?.close();
    }
}

function encodeViaHtmlImage(
    file: File,
    maxWidth: number,
    quality: number
): Promise<EncodedImage | null> {
    return new Promise((resolve) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new Image();

        img.onload = async () => {
            try {
                let targetWidth = img.naturalWidth || img.width;
                let targetHeight = img.naturalHeight || img.height;

                if (targetWidth > maxWidth) {
                    targetHeight = Math.round((targetHeight * maxWidth) / targetWidth);
                    targetWidth = maxWidth;
                }

                const encoded = await encodeSurface(img, targetWidth, targetHeight, quality);
                URL.revokeObjectURL(objectUrl);
                resolve(encoded);
            } catch {
                URL.revokeObjectURL(objectUrl);
                resolve(null);
            }
        };

        img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(null);
        };

        img.src = objectUrl;
    });
}

export async function compressImageToWebp(
    file: File,
    maxWidth = 960,
    quality = 0.75
): Promise<File> {
    if (typeof window === "undefined") return file;

    // Skip already compact WebP/AVIF files (<= 120 KB)
    if (
        (file.type === "image/webp" || file.type === "image/avif") &&
        file.size <= 120 * 1024
    ) {
        return file;
    }

    let encoded =
        (await encodeViaImageBitmap(file, maxWidth, quality)) ??
        (await encodeViaHtmlImage(file, maxWidth, quality));

    // Second pass if still heavy (> 180 KB)
    if (encoded && encoded.blob.size > 180 * 1024) {
        const tighter =
            (await encodeViaImageBitmap(file, 760, 0.68)) ??
            (await encodeViaHtmlImage(file, 760, 0.68));
        if (tighter && tighter.blob.size < encoded.blob.size) {
            encoded = tighter;
        }
    }

    if (!encoded) {
        return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
    const compressed = new File([encoded.blob], `${baseName}.${encoded.ext}`, {
        type: encoded.mimeType,
        lastModified: Date.now(),
    });

    return compressed.size < file.size ? compressed : file;
}

export async function uploadAdminPhoto(
    file: File,
    slug?: string
): Promise<string> {
    const processedFile = await compressImageToWebp(file);
    const formData = new FormData();
    formData.append("file", processedFile);
    if (slug?.trim()) {
        formData.append("slug", slug.trim());
    }

    const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
    });

    const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        url?: string;
        message?: string;
    } | null;

    if (!response.ok || !data?.success || !data.url) {
        throw new Error(data?.message || "Gagal mengunggah foto.");
    }

    return data.url;
}
