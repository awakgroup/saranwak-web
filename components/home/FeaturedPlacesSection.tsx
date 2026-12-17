"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Bookmark, Star } from "lucide-react";
import { getSafePlaceImageUrl } from "@/lib/image-url";
import { getFeaturedPlaces, mapApiPlaceToLegacyPlace } from "@/lib/api/places";
import { useSavedPlaces, savePlaceToStorage } from "@/lib/saved-places";
import { OpenStatusBadge } from "@/components/OpenStatusBadge";
import type { Place } from "@/types/database";

type FeaturedPlacesSectionProps = {
    places: Place[];
};

export function FeaturedPlacesSection({ places }: FeaturedPlacesSectionProps) {
    const router = useRouter();
    const { isPlaceSaved } = useSavedPlaces();
    const [displayPlaces, setDisplayPlaces] = useState<Place[]>(() => places.slice(0, 4));
    const [activeSlide, setActiveSlide] = useState(0);
    const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
    const carouselRef = useRef<HTMLDivElement>(null);

    const handleCarouselScroll = () => {
        const container = carouselRef.current;
        if (!container || displayPlaces.length <= 1) return;

        const maxScroll = container.scrollWidth - container.clientWidth;
        if (maxScroll <= 0) {
            setActiveSlide(0);
            return;
        }

        const ratio = Math.min(1, Math.max(0, container.scrollLeft / maxScroll));
        const nextIndex = Math.round(ratio * (displayPlaces.length - 1));
        setActiveSlide((prev) => (prev === nextIndex ? prev : nextIndex));
    };

    const scrollToSlide = (index: number) => {
        const container = carouselRef.current;
        if (!container || displayPlaces.length <= 1) return;

        const maxScroll = container.scrollWidth - container.clientWidth;
        const targetLeft = (index / (displayPlaces.length - 1)) * maxScroll;
        container.scrollTo({ left: targetLeft, behavior: "smooth" });
        setActiveSlide(index);
    };

    // Sinkronkan 4 spot featured langsung dari API D1 agar perubahan di CMS langsung tampil di Home
    useEffect(() => {
        let isCancelled = false;

        getFeaturedPlaces(4)
            .then((apiPlaces) => {
                if (isCancelled || !apiPlaces || apiPlaces.length === 0) return;

                const featured = apiPlaces
                    .map(mapApiPlaceToLegacyPlace)
                    .filter((p) => Boolean(p.is_featured))
                    .slice(0, 4);

                if (featured.length > 0) {
                    setDisplayPlaces(featured);
                }
            })
            .catch(() => {
                // Tetap gunakan initial places hasil build jika offline / API gagal
            });

        return () => {
            isCancelled = true;
        };
    }, []);

    if (!displayPlaces || displayPlaces.length === 0) {
        return null;
    }

    return (
        <section className="relative w-full mt-6 sm:mt-0" id="rekomendasi-populer">
            {/* Header matching Stitch Landing Page & Mobile */}
            <div className="px-4 sm:px-0 mb-3 flex items-center justify-between sm:mb-8 sm:items-end">
                <div>
                    <div className="mb-1 flex items-center gap-1.5 sm:gap-2">
                        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#FF5C35]">
                            POPULAR DESTINATIONS
                        </span>
                        <span className="text-xs">☕</span>
                    </div>

                    <h2 className="font-sans text-[20px] sm:text-3xl font-extrabold tracking-tight text-[#0d0401] sm:text-[#19120D]">
                        Rekomendasi
                    </h2>
                    <p className="mt-0.5 hidden sm:block text-xs text-[#756A63] sm:text-sm">
                        Handpicked coffee shops di Padang dengan suasana kondusif dan rasa teruji.
                    </p>
                </div>

                <Link
                    href="/places?category=coffee-shop"
                    className="inline-flex items-center gap-1 text-[12px] sm:text-sm font-semibold text-[#ac3311] sm:text-[#FF5C35] hover:underline shrink-0"
                >
                    <span>Lihat Semua</span>
                    <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </Link>
            </div>

            {/* 4 Cards: Mobile Horizontal Snap Carousel (155x215 rounded-2xl), Desktop 4-Column Grid */}
            <div
                ref={carouselRef}
                onScroll={handleCarouselScroll}
                className="no-scrollbar flex gap-3 overflow-x-auto px-4 pb-1.5 snap-x snap-mandatory overscroll-x-contain sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4"
                style={{ scrollPaddingLeft: "1rem" }}
            >
                {displayPlaces.map((place, index) => {
                    const resolvedUrl = getSafePlaceImageUrl(place.image_url || place.main_image_url, {
                        width: 480,
                    });
                    const imageUrl = failedIds[place.id] ? "/images/place-placeholder.svg" : resolvedUrl;
                    const district = getDistrictName(place);
                    const subtitle = getVibeSubtitle(place);
                    const priceLabel = getDisplayPrice(place);
                    const isSaved = isPlaceSaved(place.slug);

                    return (
                        <article
                            key={place.id}
                            onClick={() => router.push(`/places/${place.slug}`)}
                            className="group relative flex h-[215px] w-[155px] shrink-0 snap-start cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0d0401] p-3 text-white shadow-sm transition-all duration-300 hover:border-[#FF5C35]/50 active:scale-[0.98] sm:h-96 sm:w-auto sm:rounded-3xl sm:p-5 sm:shadow-bento"
                        >
                            {/* Accessible Link overlay for crawlers & keyboard navigation */}
                            <Link
                                href={`/places/${place.slug}`}
                                className="absolute inset-0 z-10"
                                aria-label={`Buka detail ${place.name}`}
                            />

                            {/* Background Image */}
                            <Image
                                src={imageUrl}
                                alt={place.name}
                                fill
                                priority={index === 0}
                                onError={() =>
                                    setFailedIds((prev) => ({ ...prev, [place.id]: true }))
                                }
                                sizes="(max-width: 640px) 160px, (max-width: 1024px) 50vw, 25vw"
                                className="pointer-events-none object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                            />

                            {/* Gradients */}
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d0401] via-[#0d0401]/40 to-transparent" />

                            {/* Top Badges */}
                            <div className="pointer-events-none relative z-20 flex items-center justify-between w-full">
                                <div className="flex items-center gap-1.5">
                                    <OpenStatusBadge openingHours={place.opening_hours} mode="compact" />

                                    {place.is_featured ? (
                                        <span
                                            title="Tempat Pilihan"
                                            className="hidden sm:grid h-5 w-5 place-items-center rounded-full bg-white shadow-sm sm:h-6 sm:w-6"
                                        >
                                            <Star className="h-3 w-3 fill-amber-400 text-amber-500 sm:h-3.5 sm:w-3.5" />
                                        </span>
                                    ) : null}
                                </div>

                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        savePlaceToStorage(place);
                                    }}
                                    aria-label={`Simpan ${place.name}`}
                                    className={`pointer-events-auto relative z-30 flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-md transition-all active:scale-95 sm:h-8 sm:w-8 ${
                                        isSaved
                                            ? "bg-[#ac3311] text-white"
                                            : "bg-black/40 text-white hover:text-[#ffdbd1] border border-white/20"
                                    }`}
                                >
                                    <Bookmark className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${isSaved ? "fill-current text-white" : ""}`} />
                                </button>
                            </div>

                            {/* Bottom Information */}
                            <div className="pointer-events-none relative z-20 flex flex-col text-white">
                                <span className="truncate text-[10px] font-bold uppercase tracking-wider text-[#ffdbd1]">
                                    {district}
                                </span>
                                <h3 className="truncate font-sans text-[14px] sm:text-base font-bold leading-tight text-white transition-colors group-hover:text-[#FDBA74]">
                                    {place.name}
                                </h3>
                                <span className="font-sans text-[12px] sm:text-sm font-bold text-[#ffddb8] mt-0.5">
                                    {priceLabel}
                                </span>
                            </div>
                        </article>
                    );
                })}
            </div>

            {/* Mobile Carousel Indicator Dots matching Stitch 3f54a1c6760d4badb78d709f20d14900 */}
            {displayPlaces.length > 1 && (
                <div className="flex items-center justify-center gap-1.5 mt-3 mb-2 sm:hidden">
                    {displayPlaces.map((place, index) => {
                        const isActive = index === activeSlide;
                        return (
                            <button
                                key={place.id}
                                type="button"
                                onClick={() => scrollToSlide(index)}
                                aria-label={`Geser ke rekomendasi ${index + 1}: ${place.name}`}
                                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                                    isActive ? "w-5 bg-[#ac3311]" : "w-1.5 bg-[#e4e2de]"
                                }`}
                            />
                        );
                    })}
                </div>
            )}
        </section>
    );
}

function getDistrictName(place: Place): string {
    if (place.area) {
        return place.area;
    }
    if (place.address) {
        const match = place.address.match(/Kec\.?\s*([a-zA-Z\s]+?)(?:,|$)/i);
        if (match?.[1]) {
            return match[1].trim();
        }
    }
    return "Padang Barat";
}

function getVibeSubtitle(place: Place): string {
    if (place.short_description) {
        return place.short_description.slice(0, 36);
    }
    if (place.description) {
        return place.description.slice(0, 36);
    }
    return "Co-Working & WFC Tenang";
}

function getDisplayPrice(place: Place): string {
    if (place.price_range) {
        const match = place.price_range.match(/Rp?\s*(\d+)k/i);
        if (match && match[1]) {
            return `Rp ${match[1]}k`;
        }
        return place.price_range.split("-")[0].trim();
    }
    if (place.price_min) {
        return `Rp ${Math.round(place.price_min / 1000)}k`;
    }
    return "Rp 20k";
}
