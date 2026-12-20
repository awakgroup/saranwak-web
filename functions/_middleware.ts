/**
 * Cloudflare Pages Edge Middleware (P0-04):
 * Ensure parameterized filter/search/sort URLs are never indexed by search engines
 * while keeping canonical pages indexable.
 */
export const onRequest: PagesFunction = async (context) => {
    const response = await context.next();
    const url = new URL(context.request.url);

    // Skip API and Admin routes (they manage their own headers)
    if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin")) {
        return response;
    }

    const filterParams = [
        "tags",
        "tag",
        "price",
        "area",
        "openNow",
        "q",
        "sort",
        "view",
        "category",
        "page",
    ];

    const hasQueryFilter = filterParams.some((param) => url.searchParams.has(param));

    if (hasQueryFilter) {
        const nextHeaders = new Headers(response.headers);
        nextHeaders.set("X-Robots-Tag", "noindex, follow");
        return new Response(response.body, {
            status: response.status,
            statusText: response.statusText,
            headers: nextHeaders,
        });
    }

    return response;
};
