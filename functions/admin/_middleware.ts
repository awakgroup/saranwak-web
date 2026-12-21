import {
    isAdminAuthenticated,
    type AdminAuthEnv,
} from "../_lib/admin-auth";

export const onRequest: PagesFunction<AdminAuthEnv> = async (context) => {
    const url = new URL(context.request.url);

    // Allow login page, its subpaths, and the admin PWA manifest without session
    if (
        url.pathname === "/admin/login" ||
        url.pathname.startsWith("/admin/login/") ||
        url.pathname === "/admin/manifest.webmanifest"
    ) {
        return context.next();
    }

    // Require valid HMAC-signed admin session cookie
    const authenticated = await isAdminAuthenticated(context.request, context.env);
    if (!authenticated) {
        return Response.redirect(new URL("/admin/login", context.request.url), 302);
    }

    return context.next();
};
