export type AdminAuthEnv = {
    ADMIN_SESSION_SECRET?: string;
    ADMIN_PASSWORD?: string;
    ADMIN_USERNAME?: string;
};

export const ADMIN_SESSION_COOKIE = "saranwak_admin_session";

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function toBase64Url(bytes: Uint8Array): string {
    let binary = "";
    for (let i = 0; i < bytes.length; i += 1) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array | null {
    try {
        const padded = value.replace(/-/g, "+").replace(/_/g, "/");
        const padLength = (4 - (padded.length % 4)) % 4;
        const binary = atob(padded + "=".repeat(padLength));
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) {
            bytes[i] = binary.charCodeAt(i);
        }
        return bytes;
    } catch {
        return null;
    }
}

async function importHmacKey(env: AdminAuthEnv): Promise<CryptoKey> {
    const secret =
        env.ADMIN_SESSION_SECRET ||
        env.ADMIN_PASSWORD ||
        "saranwak-local-dev-secret";

    return crypto.subtle.importKey(
        "raw",
        textEncoder.encode(`saranwak-admin-v1:${secret}`),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign", "verify"]
    );
}

export async function createAdminSessionToken(
    username: string,
    env: AdminAuthEnv,
    ttlSeconds = 86400
): Promise<string> {
    const payload = {
        u: username,
        exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    };
    const payloadB64 = toBase64Url(textEncoder.encode(JSON.stringify(payload)));
    const key = await importHmacKey(env);
    const sigBuffer = await crypto.subtle.sign(
        "HMAC",
        key,
        textEncoder.encode(payloadB64)
    );
    const sigB64 = toBase64Url(new Uint8Array(sigBuffer));
    return `${payloadB64}.${sigB64}`;
}

export async function verifyAdminSessionToken(
    token: string,
    env: AdminAuthEnv
): Promise<boolean> {
    if (!token || !token.includes(".")) return false;

    const parts = token.split(".");
    if (parts.length !== 2) return false;

    const [payloadB64, sigB64] = parts;
    if (!payloadB64 || !sigB64) return false;

    const sigBytes = fromBase64Url(sigB64);
    const payloadBytes = fromBase64Url(payloadB64);
    if (!sigBytes || !payloadBytes) return false;

    try {
        const key = await importHmacKey(env);
        const isValidSig = await crypto.subtle.verify(
            "HMAC",
            key,
            sigBytes.buffer as ArrayBuffer,
            textEncoder.encode(payloadB64)
        );
        if (!isValidSig) return false;

        const payload = JSON.parse(textDecoder.decode(payloadBytes)) as {
            u?: string;
            exp?: number;
        };

        if (!payload?.u || typeof payload.exp !== "number") return false;
        return payload.exp > Math.floor(Date.now() / 1000);
    } catch {
        return false;
    }
}

export function getCookieValue(cookieHeader: string, name: string): string | null {
    if (!cookieHeader) return null;
    const prefix = `${name}=`;
    for (const part of cookieHeader.split(";")) {
        const trimmed = part.trim();
        if (trimmed.startsWith(prefix)) {
            return trimmed.slice(prefix.length);
        }
    }
    return null;
}

export async function isAdminAuthenticated(
    request: Request,
    env: AdminAuthEnv
): Promise<boolean> {
    const cookieHeader = request.headers.get("Cookie") || "";
    const token = getCookieValue(cookieHeader, ADMIN_SESSION_COOKIE);
    if (!token) return false;
    return verifyAdminSessionToken(token, env);
}

export function buildSessionCookie(
    value: string,
    requestUrl: string,
    maxAgeSeconds: number
): string {
    const isHttps = requestUrl.startsWith("https:");
    const cookieParts = [
        `${ADMIN_SESSION_COOKIE}=${value}`,
        "Path=/",
        "HttpOnly",
        "SameSite=Lax",
        `Max-Age=${maxAgeSeconds}`,
    ];
    if (isHttps) {
        cookieParts.push("Secure");
    }
    return cookieParts.join("; ");
}
