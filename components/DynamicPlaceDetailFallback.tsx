"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Clock,
    Compass,
    ExternalLink,
    MapPin,
    Share2,
    Sparkles,
    Wallet,
} from "lucide-react";
import { MobilePlaceDetailView } from "@/components/MobilePlaceDetailView";
import { DesktopGallerySection } from "@/components/DesktopGallerySection";
import { OpenStatusBadge } from "@/components/OpenStatusBadge";
import { BookmarkButton } from "@/components/BookmarkButton";
import { CopyAddressButton } from "@/components/CopyAddressButton";
import { CopyPlaceLinkButton } from "@/components/CopyPlaceLinkButton";
import { PlaceDetailTracker } from "@/components/PlaceDetailTracker";
import { getSafePlaceImageUrl } from "@/lib/image-url";
import type { Place } from "@/types/database";

type ApiPlaceDetailResponse = {
    success?: boolean;
    data?: {
        id: string;
        name: string;
        slug: string;
        description: string | null;
        short_description: string | null;
        characteristics: Array<{ title: string; description: string }> | null;
        address: string | null;
        area: string | null;
        city: string | null;
        price_range: string | null;
        price_min: number | null;
        price_max: number | null;
        image_url: string | null;
        google_maps_url: string | null;
        instagram_url: string | null;
        opening_hours: string | null;
        wifi_download_mbps?: number | null;
        wifi_upload_mbps?: number | null;
        wifi_suitability?: string | null;
        wifi_tested_at?: string | null;
        is_featured: number | boolean;
        category_id?: string | null;
        category_name?: string | null;
        category_slug?: string | null;
        tags?: Array<{ id: string; name: string; slug: string; type: string | null }>;
        galleries?: Array<{
            id: string;
            image_url: string;
            alt_text?: string | null;
            sort_order?: number | null;
        }>;
    };
};

function extractPlaceSlug(pathname: string | null): string | null {
    if (!pathname) return null;
    const clean = pathname.replace(/\/+$/, "");
    const parts = clean.split("/").filter(Boolean);
    if (parts.length === 2 && parts[0] === "places" && parts[1]) {
        return parts[1];
    }
    return null;
}

export function DynamicPlaceDetailFallback() {
    const pathname = usePathname();
    const [slug, setSlug] = useState<string | null>(() => extractPlaceSlug(pathname));
    const [status, setStatus] = useState<"checking" | "found" | "not_found">(
        slug ? "checking" : "not_found"
    );
    const [detail, setDetail] = useState<ApiPlaceDetailResponse["data"] | null>(null);

    useEffect(() => {
        const resolvedSlug =
            extractPlaceSlug(pathname) ||
            (typeof window !== "undefined"
                ? extractPlaceSlug(window.location.pathname)
                : null);

        setSlug(resolvedSlug);

        if (!resolvedSlug) {
            setStatus("not_found");
            return;
        }

        let cancelled = false;
        setStatus("checking");

        fetch(`/api/places/${encodeURIComponent(resolvedSlug)}`)
            .then(async (res) => {
                if (!res.ok) throw new Error("Not found");
                const json = (await res.json()) as ApiPlaceDetailResponse;
                if (!json.success || !json.data) throw new Error("Invalid");
                if (!cancelled) {
                    setDetail(json.data);
                    setStatus("found");
                    document.title = `${json.data.name} | Saranwak`;
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setStatus("not_found");
                }
            });

        return () => {
            cancelled = true;
        };
    }, [pathname]);

    if (status === "checking") {
        return (
            <main className="min-h-screen bg-[#FAF7F2] px-5 py-12 text-[#19120D]">
                <div className="mx-auto max-w-4xl space-y-6">
                    <div className="h-8 w-56 animate-pulse rounded-xl bg-[#EBE5DC]" />
                    <div className="h-72 w-full animate-pulse rounded-3xl bg-[#EBE5DC]" />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="h-32 animate-pulse rounded-2xl bg-[#EBE5DC]" />
                        <div className="h-32 animate-pulse rounded-2xl bg-[#EBE5DC]" />
                    </div>
                </div>
            </main>
        );
    }

    if (status === "found" && detail) {
        const category = detail.category_id
            ? {
                  id: detail.category_id,
                  name: detail.category_name || "Coffee Shop",
                  slug: detail.category_slug || "coffee-shop",
              }
            : null;
        const tags = detail.tags ?? [];
        const characteristics = Array.isArray(detail.characteristics)
            ? detail.characteristics
            : [];
        const galleryImages = (detail.galleries ?? []).map((g) => ({
            id: g.id,
            image_url: g.image_url,
            caption: g.alt_text ?? null,
            sort_order: g.sort_order ?? 0,
        }));
        const mainImageUrl = getSafePlaceImageUrl(detail.image_url, { width: 800 });
        const detailUrl = `https://saranwak.com/places/${detail.slug}`;
        const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
            `Eh, nongkrong di *${detail.name}* yuk! ☕\nCek foto, jam buka & lokasinya di sini:\n${detailUrl}`
        )}`;

        const placeForMobile = {
            id: detail.id,
            name: detail.name,
            slug: detail.slug,
            description: detail.description,
            short_description: detail.short_description,
            address: detail.address,
            area: detail.area,
            city: detail.city,
            price_range: detail.price_range,
            price_min: detail.price_min,
            price_max: detail.price_max,
            image_url: detail.image_url,
            google_maps_url: detail.google_maps_url,
            instagram_url: detail.instagram_url,
            opening_hours: detail.opening_hours,
            wifi_download_mbps: detail.wifi_download_mbps ?? null,
            wifi_upload_mbps: detail.wifi_upload_mbps ?? null,
            wifi_suitability: detail.wifi_suitability ?? null,
            wifi_tested_at: detail.wifi_tested_at ?? null,
            is_featured: Boolean(detail.is_featured),
            is_published: true,
            place_photos: galleryImages,
            characteristics,
            categories: category,
        };

        return (
            <main className="min-h-screen bg-[#FAF7F2] text-[#19120D]">
                <PlaceDetailTracker
                    placeId={detail.id}
                    placeName={detail.name}
                    placeSlug={detail.slug}
                    metadata={{
                        area: detail.area,
                        city: detail.city,
                        category: category?.slug ?? null,
                    }}
                />

                {/* Mobile View */}
                <div className="block md:hidden">
                    <MobilePlaceDetailView
                        place={placeForMobile}
                        category={category}
                        tags={tags}
                        characteristics={characteristics}
                        galleryImages={galleryImages}
                        relatedPlaces={[]}
                        mainImageUrl={mainImageUrl}
                        whatsappShareUrl={whatsappShareUrl}
                    />
                </div>

                {/* Desktop View */}
                <div className="hidden px-5 pb-16 pt-8 md:block lg:px-8">
                    <section className="mx-auto max-w-7xl space-y-6">
                        <nav className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#756A63]">
                            <Link href="/" className="transition hover:text-[#19120D]">
                                Home
                            </Link>
                            <span>/</span>
                            <Link
                                href="/places?category=coffee-shop"
                                className="transition hover:text-[#19120D]"
                            >
                                Explore
                            </Link>
                            <span>/</span>
                            <span className="font-bold text-[#19120D]">{detail.name}</span>
                        </nav>

                        <DesktopGallerySection
                            placeName={detail.name}
                            images={
                                galleryImages.length > 0
                                    ? galleryImages
                                    : detail.image_url
                                        ? [{ id: "main", image_url: detail.image_url }]
                                        : []
                            }
                        />

                        <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
                            <div className="space-y-6 rounded-3xl border border-[#EBE5DC] bg-white p-8 shadow-bento">
                                <div className="flex flex-wrap items-center gap-2">
                                    <OpenStatusBadge openingHours={detail.opening_hours} />
                                    {detail.area ? (
                                        <span className="rounded-full bg-[#FAF6F0] px-3 py-1 text-xs font-bold text-[#756A63]">
                                            {detail.area}, {detail.city || "Padang"}
                                        </span>
                                    ) : null}
                                </div>

                                <h1 className="font-serif text-4xl font-bold tracking-tight text-[#19120D]">
                                    {detail.name}
                                </h1>

                                <p className="text-base leading-relaxed text-[#4B4038]">
                                    {detail.description || detail.short_description}
                                </p>

                                {characteristics.length > 0 ? (
                                    <div className="space-y-3 border-t border-[#EBE5DC] pt-6">
                                        <div className="flex items-center gap-2 text-sm font-extrabold text-[#19120D]">
                                            <Sparkles className="h-4 w-4 text-[#FF5C35]" />
                                            <span>Karakteristik &amp; Keunggulan</span>
                                        </div>
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            {characteristics.map((item, idx) => (
                                                <div
                                                    key={idx}
                                                    className="rounded-2xl border border-[#EBE5DC] bg-[#FAF6F0] p-4"
                                                >
                                                    <p className="text-sm font-bold text-[#19120D]">
                                                        {item.title}
                                                    </p>
                                                    {item.description ? (
                                                        <p className="mt-1 text-xs leading-relaxed text-[#756A63]">
                                                            {item.description}
                                                        </p>
                                                    ) : null}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ) : null}

                                {tags.length > 0 ? (
                                    <div className="flex flex-wrap gap-2 border-t border-[#EBE5DC] pt-6">
                                        {tags.map((tag) => (
                                            <span
                                                key={tag.id}
                                                className="rounded-full border border-[#EBE5DC] bg-[#FAF6F0] px-3 py-1 text-xs font-bold text-[#4B4038]"
                                            >
                                                {tag.name}
                                            </span>
                                        ))}
                                    </div>
                                ) : null}
                            </div>

                            <aside className="space-y-4 rounded-3xl border border-[#EBE5DC] bg-white p-6 shadow-bento">
                                {detail.price_range ? (
                                    <div className="flex items-start gap-3">
                                        <Wallet className="mt-0.5 h-4 w-4 text-[#FF5C35]" />
                                        <div>
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#756A63]">
                                                Kisaran Harga
                                            </p>
                                            <p className="text-sm font-bold text-[#19120D]">
                                                {detail.price_range}
                                            </p>
                                        </div>
                                    </div>
                                ) : null}

                                {detail.opening_hours ? (
                                    <div className="flex items-start gap-3">
                                        <Clock className="mt-0.5 h-4 w-4 text-[#FF5C35]" />
                                        <div>
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#756A63]">
                                                Jam Operasional
                                            </p>
                                            <p className="text-sm font-bold text-[#19120D]">
                                                {detail.opening_hours}
                                            </p>
                                        </div>
                                    </div>
                                ) : null}

                                {detail.address ? (
                                    <div className="flex items-start gap-3">
                                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5C35]" />
                                        <div className="space-y-2">
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#756A63]">
                                                Alamat
                                            </p>
                                            <p className="text-sm leading-relaxed text-[#4B4038]">
                                                {detail.address}
                                            </p>
                                            <CopyAddressButton address={detail.address} />
                                        </div>
                                    </div>
                                ) : null}

                                <div className="flex flex-col gap-2.5 border-t border-[#EBE5DC] pt-4">
                                    {detail.google_maps_url ? (
                                        <a
                                            href={detail.google_maps_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#FF5C35] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#D8431F]"
                                        >
                                            <MapPin className="h-4 w-4" />
                                            <span>Buka di Google Maps</span>
                                        </a>
                                    ) : null}

                                    {detail.instagram_url ? (
                                        <a
                                            href={detail.instagram_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#EBE5DC] bg-white px-5 py-2.5 text-xs font-bold text-[#19120D] transition hover:bg-[#19120D] hover:text-white"
                                        >
                                            <ExternalLink className="h-4 w-4" />
                                            <span>Lihat Instagram</span>
                                        </a>
                                    ) : null}

                                    <a
                                        href={whatsappShareUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#EBE5DC] bg-[#FAF6F0] px-5 py-2.5 text-xs font-bold text-[#19120D] transition hover:border-[#25D366] hover:bg-[#F0FDF4] hover:text-[#166534]"
                                    >
                                        <Share2 className="h-4 w-4 text-[#25D366]" />
                                        <span>Ajak Teman via WA</span>
                                    </a>

                                    <CopyPlaceLinkButton url={detailUrl} />

                                    <BookmarkButton
                                        place={placeForMobile as unknown as Place}
                                        variant="button"
                                    />
                                </div>
                            </aside>
                        </div>
                    </section>
                </div>
            </main>
        );
    }

    return (
        <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#FAF7F2] px-6 py-16 text-center text-[#19120D]">
            <div className="max-w-md space-y-4 rounded-3xl border border-[#EBE5DC] bg-white p-8 shadow-bento">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFECE5] text-[#FF5C35]">
                    <Compass className="h-7 w-7" />
                </div>
                <h1 className="font-serif text-2xl font-bold text-[#19120D]">
                    Halaman Tidak Ditemukan
                </h1>
                <p className="text-sm leading-relaxed text-[#756A63]">
                    {slug
                        ? `Tempat "${slug}" belum tersedia atau sudah dihapus dari direktori.`
                        : "Halaman yang kamu cari tidak tersedia di Saranwak."}
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <Link
                        href="/places?category=coffee-shop"
                        className="rounded-full bg-[#19120D] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#FF5C35]"
                    >
                        Explore Coffee Shop
                    </Link>
                    <Link
                        href="/"
                        className="rounded-full border border-[#EBE5DC] bg-white px-5 py-2.5 text-xs font-bold text-[#19120D] transition hover:bg-[#FAF6F0]"
                    >
                        Ke Beranda
                    </Link>
                </div>
            </div>
        </main>
    );
}
