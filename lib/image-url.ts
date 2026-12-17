const PLACEHOLDER_IMAGE = "/images/place-placeholder.svg";

function extractGoogleDriveFileId(url: string) {
    const patterns = [
        /drive\.google\.com\/file\/d\/([^/]+)/,
        /drive\.google\.com\/open\?id=([^&]+)/,
        /drive\.google\.com\/uc\?id=([^&]+)/,
        /drive\.google\.com\/thumbnail\?id=([^&]+)/,
        /id=([^&]+)/,
    ];

    for (const pattern of patterns) {
        const match = url.match(pattern);

        if (match?.[1]) {
            return match[1];
        }
    }

    return null;
}

function isGoogleDriveUrl(url: string) {
    return url.includes("drive.google.com");
}

function isDirectGoogleImageUrl(url: string) {
    return url.includes("lh3.googleusercontent.com");
}

function applyGoogleImageResize(url: string, width: number) {
    if (!url.includes("lh3.googleusercontent.com/d/")) {
        return url;
    }

    const sizeMatch = url.match(/=([ws])(\d+)(-[a-zA-Z0-9]+)?$/);
    if (sizeMatch) {
        const existingSize = Number(sizeMatch[2]);
        // Only keep existing size if it is already smaller/equal to target width (and not s0 = original)
        if (existingSize > 0 && existingSize <= width) {
            return url;
        }
        return url.replace(/=[ws]\d+(-[a-zA-Z0-9]+)?$/, `=w${width}-rw`);
    }

    return `${url}=w${width}-rw`;
}

export function getSafePlaceImageUrl(
    imageUrl?: string | null,
    options?: { width?: number }
) {
    const targetWidth = options?.width ?? 800;

    if (!imageUrl) {
        return PLACEHOLDER_IMAGE;
    }

    const trimmedUrl = imageUrl.trim();

    if (!trimmedUrl) {
        return PLACEHOLDER_IMAGE;
    }

    if (isDirectGoogleImageUrl(trimmedUrl)) {
        return applyGoogleImageResize(trimmedUrl, targetWidth);
    }

    if (isGoogleDriveUrl(trimmedUrl)) {
        const fileId = extractGoogleDriveFileId(trimmedUrl);

        if (fileId) {
            return `https://lh3.googleusercontent.com/d/${fileId}=w${targetWidth}-rw`;
        }

        return PLACEHOLDER_IMAGE;
    }

    return trimmedUrl;
}