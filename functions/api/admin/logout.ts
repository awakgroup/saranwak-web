import { buildSessionCookie } from "../../_lib/admin-auth";

export const onRequestPost: PagesFunction = async (context) => {
    const cookie = buildSessionCookie("", context.request.url, 0);

    return Response.json(
        {
            success: true,
            message: "Logout berhasil.",
        },
        {
            headers: {
                "Set-Cookie": cookie,
                "Cache-Control": "no-store",
            },
        }
    );
};