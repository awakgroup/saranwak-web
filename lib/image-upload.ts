export async function compressImageToWebp(
    file: File,
    maxWidth = 1200,
    quality = 0.82
): Promise<File> {
    if (typeof window === "undefined") return file;

    // Skip non-raster or already tiny WebP files (< 180 KB)
    if (file.type === "image/webp" && file.size <= 180 * 1024) {
        return file;
    }

    return new Promise((resolve) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new Image();

        img.onload = () => {
            try {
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
                if (!ctx) {
                    URL.revokeObjectURL(objectUrl);
                    resolve(file);
                    return;
                }

                ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

                canvas.toBlob(
                    (blob) => {
                        URL.revokeObjectURL(objectUrl);
                        if (!blob || blob.size === 0) {
                            resolve(file);
                            return;
                        }

                        const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
                        const compressed = new File([blob], `${baseName}.webp`, {
                            type: "image/webp",
                            lastModified: Date.now(),
                        });

                        // Only use compressed file if it's actually smaller than original
                        resolve(compressed.size < file.size ? compressed : file);
                    },
                    "image/webp",
                    quality
                );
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
