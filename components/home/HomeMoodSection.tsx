"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
    Laptop,
    Heart,
    Coffee,
    Users,
    Music,
    Dices,
    Sparkles,
    ArrowRight,
} from "lucide-react";

const RandomPlaceModal = dynamic(
    () => import("@/components/RandomPlaceModal").then((mod) => mod.RandomPlaceModal),
    { ssr: false }
);

const MOOD_DOORS = [
    {
        label: "Nugas",
        desc: "WiFi stabil & colokan",
        href: "/places?category=coffee-shop&tags=nugas",
        icon: Laptop,
        accent: "bg-[#FFEAE5] text-[#D8431F]",
    },
    {
        label: "Nge-date",
        desc: "Hangat & aesthetic",
        href: "/places?category=coffee-shop&tags=nge-date",
        icon: Heart,
        accent: "bg-[#FCE8F3] text-[#BE185D]",
    },
    {
        label: "Me-time",
        desc: "Tenang buat sendiri",
        href: "/places?category=coffee-shop&tags=me-time",
        icon: Coffee,
        accent: "bg-[#F3EDE2] text-[#8C6D53]",
    },
    {
        label: "Meeting",
        desc: "Rapat & diskusi rapi",
        href: "/places?category=coffee-shop&tags=meeting",
        icon: Users,
        accent: "bg-[#E6F4EA] text-[#1E7E34]",
    },
    {
        label: "Live Musik",
        desc: "Suasana akustik sore",
        href: "/places?category=coffee-shop&tags=live-musik",
        icon: Music,
        accent: "bg-[#EDE8FC] text-[#6B46C1]",
    },
];

export function HomeMoodSection() {
    const [isRandomOpen, setIsRandomOpen] = useState(false);

    return (
        <section className="px-4 pt-3 pb-2 sm:px-0 sm:pt-0 sm:pb-0">
            <div className="flex items-end justify-between gap-3 mb-3 sm:mb-4">
                <div>
                    <span className="block text-[10px] sm:text-xs font-extrabold uppercase tracking-widest text-[#C8784A]">
                        PINTU MOOD &amp; PENOLONG KEPUTUSAN
                    </span>
                    <h2 className="font-sans text-[17px] sm:text-2xl font-extrabold tracking-tight text-[#19120D]">
                        Mau ngapain hari ini?
                    </h2>
                </div>
                <Link
                    href="/rekomendasi"
                    prefetch={false}
                    className="inline-flex shrink-0 items-center gap-1 text-[11px] sm:text-xs font-bold text-[#ac3311] hover:text-[#651400] transition-colors"
                >
                    <span>Lihat Koleksi</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                </Link>
            </div>

            {/* 5 Pintu Mood */}
            <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-5 sm:gap-3 sm:overflow-visible">
                {MOOD_DOORS.map((mood) => {
                    const Icon = mood.icon;
                    return (
                        <Link
                            key={mood.label}
                            href={mood.href}
                            prefetch={false}
                            className="group flex min-w-[132px] shrink-0 items-center gap-2.5 rounded-2xl border border-[#EBE5DC] bg-white p-3 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#FF5C35]/50 hover:shadow-sm sm:min-w-0 sm:flex-col sm:items-start sm:p-4"
                        >
                            <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 sm:h-10 sm:w-10 ${mood.accent}`}
                            >
                                <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                            </div>
                            <div className="min-w-0">
                                <span className="block text-[13px] sm:text-sm font-extrabold text-[#19120D] group-hover:text-[#FF5C35] transition-colors">
                                    {mood.label}
                                </span>
                                <span className="block truncate text-[10px] sm:text-xs text-[#756A63]">
                                    {mood.desc}
                                </span>
                            </div>
                        </Link>
                    );
                })}
            </div>

            {/* Quick Decision Helpers: Kocok Tempat + Koleksi Kurasi */}
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:mt-4 sm:grid-cols-2 sm:gap-3">
                <button
                    type="button"
                    onClick={() => setIsRandomOpen(true)}
                    className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#E7D8C8] bg-[#FFFDF8] px-4 py-3 text-left shadow-2xs transition-all hover:border-[#FF5C35]/60 hover:bg-white active:scale-[0.99]"
                >
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF5C35] text-white shadow-xs transition-transform group-hover:rotate-12">
                            <Dices className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                            <span className="block text-[13px] sm:text-sm font-extrabold text-[#19120D]">
                                Kocok Tempat
                            </span>
                            <span className="block truncate text-[11px] sm:text-xs text-[#756A63]">
                                Bingung pilih? Biar Saranwak pilihkan coffee shop acak
                            </span>
                        </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#FF5C35] transition-transform group-hover:translate-x-1" />
                </button>

                <Link
                    href="/rekomendasi"
                    className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-[#E7D8C8] bg-[#FFFDF8] px-4 py-3 text-left shadow-2xs transition-all hover:border-[#FF5C35]/60 hover:bg-white active:scale-[0.99]"
                >
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#19120D] text-[#FDBA74] shadow-xs transition-transform group-hover:scale-105">
                            <Sparkles className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                            <span className="block text-[13px] sm:text-sm font-extrabold text-[#19120D]">
                                Koleksi Rekomendasi
                            </span>
                            <span className="block truncate text-[11px] sm:text-xs text-[#756A63]">
                                Top 5 Nugas, Outdoor, Hemat &lt;25k, &amp; First Date
                            </span>
                        </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#19120D] transition-transform group-hover:translate-x-1" />
                </Link>
            </div>

            {isRandomOpen && (
                <RandomPlaceModal
                    isOpen={isRandomOpen}
                    onClose={() => setIsRandomOpen(false)}
                />
            )}
        </section>
    );
}
