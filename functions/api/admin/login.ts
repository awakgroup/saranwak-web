import {
    buildSessionCookie,
    createAdminSessionToken,
    isLocalRequest,
    timingSafeEqualStrings,
    type AdminAuthEnv,
} from "../../_lib/admin-auth";

type Env = AdminAuthEnv;

type LoginPayload = {
    username?: string;
    password?: string;
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
    try {
        const body = (await context.request.json()) as LoginPayload;

        const username = String(body.username ?? "").trim();
        const password = String(body.password ?? "").trim();

        const isLocal = isLocalRequest(context.request.url);
        const adminUsername =
            context.env.ADMIN_USERNAME || (isLocal ? "admin" : "");
        const adminPassword =
            context.env.ADMIN_PASSWORD || (isLocal ? "admin123" : "");

        if (!adminUsername || !adminPassword) {
            return Response.json(
                {
                    success: false,
                    message: "Konfigurasi keamanan admin belum lengkap di server.",
                },
                {
                    status: 503,
                    headers: { "Cache-Control": "no-store" },
                }
            );
        }

        if (!username || !password) {
            return Response.json(
                {
                    success: false,
                    message: "Username dan password wajib diisi.",
                },
                {
                    status: 400,
                    headers: { "Cache-Control": "no-store" },
                }
            );
        }

        const [usernameOk, passwordOk] = await Promise.all([
            timingSafeEqualStrings(username, adminUsername),
            timingSafeEqualStrings(password, adminPassword),
        ]);

        if (!usernameOk || !passwordOk) {
            return Response.json(
                {
                    success: false,
                    message: "Username atau password salah.",
                },
                {
                    status: 401,
                    headers: { "Cache-Control": "no-store" },
                }
            );
        }

        const token = await createAdminSessionToken(
            username,
            context.env,
            context.request.url,
            86400
        );
        const cookie = buildSessionCookie(token, context.request.url, 86400);

        return Response.json(
            {
                success: true,
                message: "Login berhasil.",
            },
            {
                headers: {
                    "Set-Cookie": cookie,
                    "Cache-Control": "no-store",
                },
            }
        );
    } catch (error) {
        console.error("POST /api/admin/login error:", error);

        return Response.json(
            {
                success: false,
                message: "Login gagal.",
            },
            { status: 500 }
        );
    }
};