"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
    Home,
    Compass,
    MapPin,
    Info,
    Bookmark,
    Megaphone,
    Coffee,
    Download,
    Search,
    Dices,
    X,
} from "lucide-react";
import { useSavedPlaces } from "@/lib/saved-places";

const SavedPlacesModal = dynamic(
    () => import("@/components/SavedPlacesModal").then((mod) => mod.SavedPlacesModal),
    { ssr: false }
);

const QuickSearchModal = dynamic(
    () => import("@/components/QuickSearchModal").then((mod) => mod.QuickSearchModal),
    { ssr: false }
);

const RandomPlaceModal = dynamic(
    () => import("@/components/RandomPlaceModal").then((mod) => mod.RandomPlaceModal),
    { ssr: false }
);

const WHATSAPP_NUMBER = "6281932097214";
const whatsappPromoMessage = encodeURIComponent(
    "Hi SaranWak, saya tertarik bekerjasama untuk promosi coffee shop"
);
const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappPromoMessage}`;

export function Navbar() {
    const pathname = usePathname();
    const [isViewMapParam, setIsViewMapParam] = useState(false);
    const { savedCount } = useSavedPlaces();
    const [isSavedModalOpen, setIsSavedModalOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isRandomOpen, setIsRandomOpen] = useState(false);
    const [isStandalone, setIsStandalone] = useState(false);
    const [installPillDismissed, setInstallPillDismissed] = useState(false);

    // Global keyboard shortcut: Cmd+K / Ctrl+K untuk membuka Quick Search
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setIsSearchOpen((prev) => !prev);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    useEffect(() => {
        if (typeof window !== "undefined") {
            const checkMap = () => {
                const params = new URLSearchParams(window.location.search);
                setIsViewMapParam(params.get("view") === "map");
            };
            checkMap();

            const standalone =
                window.matchMedia("(display-mode: standalone)").matches ||
                (window.navigator as unknown as { standalone?: boolean }).standalone === true;
            setIsStandalone(Boolean(standalone));
            setInstallPillDismissed(
                localStorage.getItem("saranwak_install_pill_dismissed") === "1"
            );

            window.addEventListener("popstate", checkMap);
            return () => window.removeEventListener("popstate", checkMap);
        }
    }, [pathname]);

    // Sembunyikan navbar publik di area admin
    if (pathname.startsWith("/admin")) {
        return null;
    }

    // Normalisasi pathname agar kompatibel dengan trailingSlash: true
    const cleanPathname = (pathname ? pathname.replace(/\/+$/, "") : "") || "/";
    const pathSegments = cleanPathname.split("/").filter(Boolean);
    const isPlaceDetailPage = pathSegments.length === 2 && pathSegments[0] === "places";

    const isMapView = cleanPathname === "/map" || (cleanPathname === "/places" && isViewMapParam);
    const isExploreView = cleanPathname === "/places" && !isViewMapParam;
    const isRekomendasi = cleanPathname === "/rekomendasi" || cleanPathname.startsWith("/rekomendasi/");
    const isHome = cleanPathname === "/";
    const isAbout = cleanPathname === "/about" || cleanPathname.startsWith("/about/");
    const isSavedView = cleanPathname === "/saved" || cleanPathname === "/tersimpan";

    const mobileBottomNavItems = [
        {
            label: "Home",
            href: "/",
            icon: Home,
            isActive: isHome,
        },
        {
            label: "Explore",
            href: "/places?category=coffee-shop",
            icon: Compass,
            isActive: isExploreView,
        },
        {
            label: "Map",
            href: "/map",
            icon: MapPin,
            isActive: isMapView,
        },
        {
            label: "Tentang",
            href: "/about",
            icon: Info,
            isActive: isAbout,
        },
    ];

    return (
        <>
            {/* Top Header Navbar - Aligned with Stitch Landing Page & Mobile 3f54a1c6760d4badb78d709f20d14900 */}
            <header className={`sticky top-0 z-50 w-full border-b border-[#EBE5DC] bg-[#FAF7F2]/90 backdrop-blur-xl transition-all duration-300 ${isPlaceDetailPage ? "hidden md:block" : ""}`}>
                <div className="mx-auto flex h-14 sm:h-20 max-w-7xl items-center justify-between gap-2 sm:gap-3 lg:gap-4 px-3.5 sm:px-6 lg:px-8 xl:px-10">
                    {/* Brand & Location Pill */}
                    <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
                        <Link href="/" className="group flex shrink-0 items-center gap-2 sm:gap-3">
                            <div className="relative flex h-8 w-8 sm:h-10 sm:w-10 xl:h-11 xl:w-11 shrink-0 overflow-hidden rounded-xl sm:rounded-2xl shadow-xs sm:shadow-md transition-transform group-hover:scale-105">
                                <Image
                                    src="/icon-192.png"
                                    alt="Saranwak Logo"
                                    fill
                                    sizes="(max-width: 640px) 32px, 44px"
                                    className="object-cover"
                                />
                            </div>

                            <div className="flex flex-col">
                                <div className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
                                    <span className="font-sans text-[17px] sm:text-lg xl:text-xl font-bold sm:font-black tracking-tight text-[#0d0401] sm:text-[#19120D]">
                                        Saranwak
                                    </span>
                                    <span className="rounded-full bg-[#ffdbd1] sm:bg-[#FFECE5] px-2 sm:px-2.5 py-0.5 sm:py-1 text-[10px] sm:text-[10px] xl:text-[11px] font-bold tracking-wider uppercase text-[#3c0800] sm:text-[#D8431F]">
                                        Padang
                                    </span>
                                </div>
                                <span className="hidden text-[11px] xl:text-xs font-medium text-[#756A63] whitespace-nowrap sm:inline md:hidden lg:inline">
                                    Curated Coffee &amp; WFC Guide
                                </span>
                            </div>
                        </Link>
                    </div>

                    {/* Navigation Tabs - Exact match to Stitch Pill Bar */}
                    <nav className="hidden shrink-0 items-center gap-0.5 lg:gap-1 rounded-full bg-[#EAE4DC] p-1.5 lg:px-2 lg:py-1.5 xl:px-3 xl:py-2 md:flex">
                        {/* 1. Home */}
                        <Link
                            href="/"
                            className={[
                                "whitespace-nowrap rounded-full text-xs xl:text-sm transition-all",
                                isHome
                                    ? "bg-white text-[#19120D] shadow-sm font-bold px-3.5 py-1.5 lg:px-4 xl:px-6 lg:py-2"
                                    : "px-3 py-1.5 lg:px-3.5 xl:px-5 lg:py-2 font-semibold text-[#756A63] hover:text-[#19120D]",
                            ].join(" ")}
                        >
                            Home
                        </Link>

                        {/* 2. Explore */}
                        <Link
                            href="/places?category=coffee-shop"
                            className={[
                                "whitespace-nowrap rounded-full text-xs xl:text-sm transition-all",
                                isExploreView
                                    ? "bg-white text-[#19120D] shadow-sm font-bold px-3.5 py-1.5 lg:px-4 xl:px-6 lg:py-2"
                                    : "px-3 py-1.5 lg:px-3.5 xl:px-5 lg:py-2 font-semibold text-[#756A63] hover:text-[#19120D]",
                            ].join(" ")}
                        >
                            Explore
                        </Link>

                        {/* 3. Koleksi Rekomendasi */}
                        <Link
                            href="/rekomendasi"
                            className={[
                                "whitespace-nowrap rounded-full text-xs xl:text-sm transition-all",
                                isRekomendasi
                                    ? "bg-white text-[#19120D] shadow-sm font-bold px-3.5 py-1.5 lg:px-4 xl:px-6 lg:py-2"
                                    : "px-3 py-1.5 lg:px-3.5 xl:px-5 lg:py-2 font-semibold text-[#756A63] hover:text-[#19120D]",
                            ].join(" ")}
                        >
                            Koleksi
                        </Link>

                        {/* 3. Map */}
                        <Link
                            href="/map"
                            className={[
                                "whitespace-nowrap rounded-full text-xs xl:text-sm transition-all",
                                isMapView
                                    ? "bg-white text-[#19120D] shadow-sm font-bold px-3.5 py-1.5 lg:px-4 xl:px-6 lg:py-2"
                                    : "px-3 py-1.5 lg:px-3.5 xl:px-5 lg:py-2 font-semibold text-[#756A63] hover:text-[#19120D]",
                            ].join(" ")}
                        >
                            Map
                        </Link>

                        {/* 4. Tentang */}
                        <Link
                            href="/about"
                            className={[
                                "whitespace-nowrap rounded-full text-xs xl:text-sm transition-all",
                                isAbout
                                    ? "bg-white text-[#19120D] shadow-sm font-bold px-3.5 py-1.5 lg:px-4 xl:px-6 lg:py-2"
                                    : "px-3 py-1.5 lg:px-3.5 xl:px-5 lg:py-2 font-semibold text-[#756A63] hover:text-[#19120D]",
                            ].join(" ")}
                        >
                            Tentang
                        </Link>
                    </nav>

                    {/* Right Action CTA */}
                    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:gap-2.5 xl:gap-3">
                        {/* Quick Search Button (Desktop lg+) */}
                        <button
                            type="button"
                            onClick={() => setIsSearchOpen(true)}
                            className="hidden lg:inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-full border border-[#EBE5DC] bg-white px-3 xl:px-3.5 py-2 text-xs font-semibold text-[#756A63] shadow-2xs transition-all hover:border-[#FF5C35]/50 hover:bg-[#FAF4EE] hover:text-[#19120D] active:scale-95 cursor-pointer"
                            title="Cari coffee shop (⌘K)"
                        >
                            <Search className="h-3.5 w-3.5 shrink-0 text-[#FF5C35]" />
                            <span>Cari kafe...</span>
                            <kbd className="rounded bg-[#EAE4DC] px-1.5 py-0.5 text-[10px] font-bold text-[#80756F]">
                                ⌘K
                            </kbd>
                        </button>

                        {/* Kocok Tempat Button */}
                        <button
                            type="button"
                            onClick={() => setIsRandomOpen(true)}
                            aria-label="Kocok Tempat"
                            title="Kocok Tempat — Rekomendasi Acak"
                            className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border border-[#EBE5DC] bg-white px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs font-bold text-[#19120D] shadow-2xs transition-all hover:border-[#FF5C35]/50 hover:bg-[#FAF4EE] hover:text-[#FF5C35] active:scale-95 cursor-pointer"
                        >
                            <Dices className="h-3.5 w-3.5 shrink-0 text-[#FF5C35]" />
                            <span className="hidden xl:inline">Kocok Tempat</span>
                        </button>

                        {/* Quick Search Button (Mobile & Tablet < lg) */}
                        <button
                            type="button"
                            onClick={() => setIsSearchOpen(true)}
                            aria-label="Cari coffee shop"
                            title="Cari coffee shop (⌘K)"
                            className="flex lg:hidden shrink-0 h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-[#EBE5DC] bg-white text-[#19120D] shadow-xs transition-all hover:border-[#FF5C35]/50 hover:bg-[#FAF4EE] hover:text-[#FF5C35] active:scale-95 cursor-pointer"
                        >
                            <Search className="h-4 w-4 text-[#756A63]" />
                        </button>

                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="hidden shrink-0 whitespace-nowrap cursor-pointer items-center gap-1.5 lg:gap-2 rounded-full bg-[#19120D] px-3.5 py-2 lg:px-4 xl:px-5 xl:py-2.5 text-xs xl:text-sm font-bold text-white shadow-sm transition-all duration-300 ease-out hover:scale-105 hover:bg-[#FF5C35] hover:shadow-lg active:scale-95 sm:inline-flex"
                        >
                            <Megaphone className="h-3.5 w-3.5 lg:h-4 lg:w-4 shrink-0 text-[#FDBA74]" />
                            <span>Pasang Promo</span>
                        </a>

                        <Link
                            href="/saved"
                            aria-label={`Lihat ${savedCount} tempat tersimpan`}
                            title={`${savedCount} Tempat Tersimpan`}
                            className={`group relative flex shrink-0 h-8 w-8 sm:h-10 sm:w-10 xl:h-11 xl:w-11 items-center justify-center rounded-full border shadow-xs transition-all hover:border-[#FF5C35]/50 hover:bg-[#FAF4EE] hover:text-[#FF5C35] active:scale-95 ${
                                isSavedView
                                    ? "border-[#FF5C35] bg-[#FFECE5] text-[#FF5C35]"
                                    : "border-[#EBE5DC] bg-white text-[#19120D]"
                            }`}
                        >
                            <Bookmark className={`h-4 w-4 sm:h-4.5 sm:w-4.5 xl:h-5 xl:w-5 text-[#FF5C35] transition-transform group-hover:scale-110 ${savedCount > 0 || isSavedView ? "fill-current" : ""}`} />
                            <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 sm:h-4.5 sm:w-4.5 xl:h-5 xl:w-5 items-center justify-center rounded-full border border-white sm:border-2 bg-[#FF5C35] text-[8px] sm:text-[9px] xl:text-[10px] font-black text-white shadow-xs">
                                {savedCount}
                            </span>
                        </Link>
                    </div>
                </div>
            </header>

            {/* Floating Install App Pill */}
            {!isPlaceDetailPage && !isStandalone && !installPillDismissed && (
                <div
                    className="fixed right-3.5 z-40 flex items-center gap-1 rounded-full bg-[#291c14] text-[#ffdbd1] shadow-[0_8px_20px_rgba(41,28,20,0.25)] border border-[#ffdbd1]/30 py-1.5 pl-3 pr-1.5 md:hidden transition-all duration-300"
                    style={{ bottom: "calc(4.25rem + env(safe-area-inset-bottom, 0px))" }}
                >
                    <button
                        type="button"
                        onClick={() => {
                            if (typeof window !== "undefined") {
                                window.dispatchEvent(new CustomEvent("saranwak:install-pwa"));
                            }
                        }}
                        aria-label="Pasang Aplikasi Saranwak"
                        className="inline-flex items-center gap-1.5 active:scale-95 group cursor-pointer"
                    >
                        <Download className="h-3.5 w-3.5 text-[#ffdbd1] group-hover:scale-110 transition-transform" />
                        <span className="text-[11px] font-semibold text-[#ffdbd1] tracking-wide whitespace-nowrap">
                            Install App
                        </span>
                    </button>
                    <button
                        type="button"
                        aria-label="Tutup tombol Install App"
                        onClick={() => {
                            setInstallPillDismissed(true);
                            try {
                                localStorage.setItem("saranwak_install_pill_dismissed", "1");
                            } catch {
                                // Ignore storage errors
                            }
                        }}
                        className="ml-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-[#ffdbd1]/80 hover:bg-white/20 hover:text-white cursor-pointer"
                    >
                        <X className="h-3 w-3" />
                    </button>
                </div>
            )}

            {/* Mobile Bottom Fixed Navigation Dock - Grounded firmly to bottom */}
            {!isPlaceDetailPage && (
                <nav
                    aria-label="Mobile Navigation"
                    className="fixed bottom-0 inset-x-0 z-50 bg-[#FAF7F2]/98 backdrop-blur-xl border-t border-[#E5DFD5] pb-[env(safe-area-inset-bottom,0px)] md:hidden shadow-[0_-1px_3px_rgba(0,0,0,0.03)]"
                >
                    <div className="mx-auto flex h-14 max-w-md items-center justify-around px-2">
                        {/* 1. Home */}
                        <Link
                            href="/"
                            className={`flex min-w-[50px] flex-col items-center justify-center py-1 transition-colors active:scale-95 ${
                                isHome ? "text-[#ac3311] font-bold" : "text-[#756A63] hover:text-[#19120D]"
                            }`}
                        >
                            <Home className="h-5 w-5" strokeWidth={isHome ? 2.5 : 2} />
                            <span className="text-[10px] mt-0.5 font-semibold">Home</span>
                        </Link>

                        {/* 2. Explore */}
                        <Link
                            href="/places?category=coffee-shop"
                            className={`flex min-w-[50px] flex-col items-center justify-center py-1 transition-colors active:scale-95 ${
                                isExploreView ? "text-[#ac3311] font-bold" : "text-[#756A63] hover:text-[#19120D]"
                            }`}
                        >
                            <Compass className="h-5 w-5" strokeWidth={isExploreView ? 2.5 : 2} />
                            <span className="text-[10px] mt-0.5 font-semibold">Explore</span>
                        </Link>

                        {/* 3. Center Elevated Floating MAP Button */}
                        <Link
                            href="/map"
                            aria-label="Peta Spot Ngopi Padang"
                            className={`relative -top-1.5 px-1 group transition-transform active:scale-95 flex flex-col items-center justify-center ${
                                isMapView ? "text-[#ac3311] font-bold" : "text-[#756A63]"
                            }`}
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ac3311] text-white ring-4 ring-[#FAF7F2] shadow-md transition-all group-hover:scale-105">
                                <MapPin className="h-5 w-5 text-white" strokeWidth={2.5} />
                            </div>
                            <span className="text-[10px] mt-0.5 font-semibold">Peta</span>
                        </Link>

                        {/* 4. Tersimpan */}
                        <Link
                            href="/saved"
                            className={`relative flex min-w-[50px] flex-col items-center justify-center py-1 transition-colors active:scale-95 ${
                                isSavedView ? "text-[#ac3311] font-bold" : "text-[#756A63] hover:text-[#19120D]"
                            }`}
                        >
                            <div className="relative flex items-center justify-center">
                                <Bookmark
                                    className={`h-5 w-5 ${savedCount > 0 ? "fill-current text-[#ac3311]" : ""}`}
                                    strokeWidth={isSavedView ? 2.5 : 2}
                                />
                                {savedCount > 0 && (
                                    <span className="absolute -top-1 -right-2 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#ac3311] text-[8px] font-bold text-white shadow-xs">
                                        {savedCount}
                                    </span>
                                )}
                            </div>
                            <span className="text-[10px] mt-0.5 font-semibold">Tersimpan</span>
                        </Link>

                        {/* 5. Tentang */}
                        <Link
                            href="/about"
                            className={`flex min-w-[50px] flex-col items-center justify-center py-1 transition-colors active:scale-95 ${
                                isAbout ? "text-[#ac3311] font-bold" : "text-[#756A63] hover:text-[#19120D]"
                            }`}
                        >
                            <Info className="h-5 w-5" strokeWidth={isAbout ? 2.5 : 2} />
                            <span className="text-[10px] mt-0.5 font-semibold">Tentang</span>
                        </Link>
                    </div>
                </nav>
            )}

            {/* Saved Places Modal (For Quick Pop-up if triggered anywhere) */}
            <SavedPlacesModal
                isOpen={isSavedModalOpen}
                onClose={() => setIsSavedModalOpen(false)}
            />

            {/* Quick Search Modal */}
            <QuickSearchModal
                isOpen={isSearchOpen}
                onClose={() => setIsSearchOpen(false)}
            />

            {/* Kocok Tempat Modal */}
            {isRandomOpen && (
                <RandomPlaceModal
                    isOpen={isRandomOpen}
                    onClose={() => setIsRandomOpen(false)}
                />
            )}
        </>
    );
}
