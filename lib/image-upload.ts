function canvasToBlob(
    canvas: HTMLCanvasElement,
    mimeType: string,
    quality: number
): Promise<Blob | null> {
    return new Promise((resolve) => {
        canvas.toBlob((blob) => resolve(blob), mimeType, quality);
    });
}

async function encodeScaledCanvas(
    img: HTMLImageElement,
    maxWidth: number,
    quality: number
): Promise<{ blob: Blob; mimeType: string; ext: string } | null> {
    let targetWidth = img.naturalWidth || img.width;
    let targetHeight = img.naturalHeight || img.height;

    if (targetWidth > maxWidth) {
        targetHeight = Math.round((targetHeight * maxWidth) / targetWidth);
        targetWidth = maxWidth;
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const webpBlob = await canvasToBlob(canvas, "image/webp", quality);
    if (webpBlob && webpBlob.size > 0 && webpBlob.type === "image/webp") {
        return { blob: webpBlob, mimeType: "image/webp", ext: "webp" };
    }

    // Fallback to JPEG when browser (e.g. older Safari) falls back to PNG for WebP
    const jpegBlob = await canvasToBlob(canvas, "image/jpeg", quality);
    if (jpegBlob && jpegBlob.size > 0) {
        return { blob: jpegBlob, mimeType: "image/jpeg", ext: "jpg" };
    }

    return null;
}

export async function compressImageToWebp(
    file: File,
    maxWidth = 1080,
    quality = 0.78
): Promise<File> {
    if (typeof window === "undefined") return file;

    // Skip already compact WebP/AVIF files (<= 150 KB)
    if (
        (file.type === "image/webp" || file.type === "image/avif") &&
        file.size <= 150 * 1024
    ) {
        return file;
    }

    return new Promise((resolve) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new Image();

        img.onload = async () => {
            try {
                let encoded = await encodeScaledCanvas(img, maxWidth, quality);

                // Second pass if still heavy (> 350 KB)
                if (encoded && encoded.blob.size > 350 * 1024) {
                    const tighter = await encodeScaledCanvas(img, 900, 0.72);
                    if (tighter && tighter.blob.size < encoded.blob.size) {
                        encoded = tighter;
                    }
                }

                URL.revokeObjectURL(objectUrl);

                if (!encoded) {
                    resolve(file);
                    return;
                }

                const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
                const compressed = new File([encoded.blob], `${baseName}.${encoded.ext}`, {
                    type: encoded.mimeType,
                    lastModified: Date.now(),
                });

                // Only use compressed file if it's actually smaller than original
                resolve(compressed.size < file.size ? compressed : file);
            } catch {
                URL.revokeObjectURL(objectUrl);
                resolve(file);
            }
        };

        img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(file);
        };

        img.src = objectUrl;
    });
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
