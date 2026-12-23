"use client";

import { useEffect, useState } from "react";
import type { ApiPlaceDetail } from "@/lib/api/places";

const livePlaceRequests = new Map<string, Promise<ApiPlaceDetail | null>>();

function fetchLivePlaceDetail(slug: string): Promise<ApiPlaceDetail | null> {
    const cleanSlug = slug.trim();
    if (!cleanSlug) return Promise.resolve(null);

    const existing = livePlaceRequests.get(cleanSlug);
    if (existing) return existing;

    const request = fetch(`/api/places/${encodeURIComponent(cleanSlug)}`, {
        cache: "no-cache",
    })
        .then(async (res) => {
            if (!res.ok) return null;
            const json = (await res.json()) as {
                success?: boolean;
                data?: ApiPlaceDetail;
            };
            return json?.success && json.data ? json.data : null;
        })
        .catch(() => null);

    livePlaceRequests.set(cleanSlug, request);
    return request;
}

export function useLivePlaceDetail(slug?: string | null) {
    const [livePlace, setLivePlace] = useState<ApiPlaceDetail | null>(null);

    useEffect(() => {
        if (!slug) return;
        let cancelled = false;

        fetchLivePlaceDetail(slug).then((data) => {
            if (!cancelled && data) {
                setLivePlace(data);
            }
        });

        return () => {
            cancelled = true;
        };
    }, [slug]);

    return livePlace;
}
