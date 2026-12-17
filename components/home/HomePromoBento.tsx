"use client";

import Link from "next/link";
import { ArrowRight, Calendar, Sparkles, Compass } from "lucide-react";

const WHATSAPP_NUMBER = "6281932097214";

const partnerWaUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Halo Saranwak, saya pemilik kedai kopi di Padang dan tertarik kolaborasi spotlight / event bersama Saranwak."
)}`;

export function HomePromoBento() {
    return (
        <section className="relative w-full">
            {/* Mobile Bento Banner */}
            <div className="block sm:hidden w-full px-4 mt-5">
                <div className="relative rounded-2xl overflow-hidden bg-[#291c14] p-4 text-white shadow-md border border-white/10 flex flex-col justify-between group">
                    <div
                        className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-overlay group-hover:scale-105 transition-transform duration-500"
                        style={{
                            backgroundImage: `url("https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=640&q=75&fm=webp")`,
                        }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#0d0401] via-[#0d0401]/85 to-[#0d0401]/40" />
                    <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-[#ff6e48]/20 blur-2xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col items-start mb-2">
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ac3311]/30 backdrop-blur-sm border border-[#ffdbd1]/30 text-[#ffddb8] text-[9.5px] font-bold tracking-wider uppercase mb-1.5">
                            <Sparkles className="h-2.5 w-2.5 text-[#ffddb8]" />
                            <span>MITRA KEDAI &amp; KOMUNITAS</span>
                        </div>
                        <h3 className="text-[15px] font-extrabold text-white tracking-tight leading-snug">
                            Kenalkan Kedai &amp; Event Kopimu ke Warga Padang
                        </h3>
                        <p className="text-[11.5px] text-white/90 mt-1 leading-snug">
                            Jangkau penikmat kopi, mahasiswa, dan pekerja WFC lewat halaman kurasi &amp; sorotan Saranwak.
                        </p>
                        <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#45DFA4]/30 bg-[#003825]/50 px-2.5 py-0.5 text-[10px] font-bold text-[#68FCBF]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#45DFA4]" />
                            <span>1.800+ pengunjung • 3.500+ views/bulan</span>
                        </div>
                    </div>

                    <div className="relative z-10 flex items-center gap-2 pt-2.5 mt-1 border-t border-white/10">
                        <a
                            href={partnerWaUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#ac3311] hover:bg-[#881f00] text-white text-[12px] font-bold shadow-xs transition-all active:scale-[0.98] group/btn"
                        >
                            <span className="truncate">Kolaborasi &amp; Event</span>
                            <ArrowRight className="h-3.5 w-3.5 text-white font-bold transition-transform group-hover/btn:translate-x-0.5" />
                        </a>
                        <Link
                            href="/rekomendasi"
                            className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-[11px] font-semibold transition-all active:scale-[0.98] backdrop-blur-sm shrink-0"
                        >
                            <span className="truncate">Koleksi Top 5</span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Desktop 2-Column Bento Grid */}
            <div className="hidden sm:block">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-black uppercase tracking-wider text-[#FF5C35]">
                            SOROTAN KURASI &amp; MITRA KEDAI
                        </span>
                        <span>✨</span>
                    </div>

                    <span className="inline-flex items-center gap-2 rounded-full border border-[#EBE5DC] bg-white px-3.5 py-1 text-xs font-bold text-[#19120D] shadow-2xs">
                        <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
                        <span>1.800+ Pengunjung • 3.500+ Views / Bulan</span>
                    </span>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {/* Card 1: Active Curated Editorial Showcase */}
                    <div className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#FF5C35]/40 bg-gradient-to-br from-[#2A180E] via-[#1E130B] to-[#140D08] p-6 text-white shadow-md transition-all duration-300 hover:border-[#FF5C35] hover:shadow-xl sm:p-7">
                        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-gradient-to-br from-[#FF5C35]/20 to-[#FDBA74]/10 blur-2xl" />

                        <div className="relative z-10 mb-4 flex items-start justify-between gap-4">
                            <span className="flex items-center gap-1.5 rounded-full border border-[#FF5C35]/40 bg-[#FF5C35]/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FDBA74]">
                                <Compass className="h-3.5 w-3.5 text-[#FDBA74]" />
                                <span>EDISI KURASI PILIHAN</span>
                            </span>
                            <span className="rounded-md bg-white/10 px-2 py-0.5 text-xs font-semibold text-white/80">
                                Top 5 Padang
                            </span>
                        </div>

                        <div className="relative z-10 mb-6">
                            <h3 className="font-sans text-xl font-extrabold leading-tight text-white transition-colors group-hover:text-[#FDBA74] sm:text-2xl">
                                Panduan Top 5 Coffee Shop untuk Nugas &amp; Nongkrong
                            </h3>
                            <p className="mt-2 text-xs leading-relaxed text-[#D4C9C3] sm:text-sm">
                                Bingung memilih di antara puluhan kedai? Lihat daftar Top 5 kurasi ketat lengkap dengan
                                alasan kenapa tiap tempat layak dikunjungi.
                            </p>
                        </div>

                        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-4">
                            <span className="flex items-center gap-1.5 text-xs font-bold text-[#FDBA74]">
                                <Sparkles className="h-4 w-4 text-[#FF5C35]" />
                                <span>6 Koleksi Terkurasi</span>
                            </span>

                            <Link
                                href="/rekomendasi/nugas-wfc/"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF5C35] px-4 py-2 text-xs font-bold text-white shadow-sm transition-all duration-300 hover:scale-105 hover:bg-[#D8431F] hover:shadow-lg active:scale-95"
                            >
                                <span>Lihat Top 5 Kurasi</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                    </div>

                    {/* Card 2: Partner Spotlight & Community Events */}
                    <div className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-[#2A180E] via-[#1E130B] to-[#140D08] p-6 text-white shadow-md transition-all duration-300 hover:border-[#FDBA74]/50 hover:shadow-xl sm:p-7">
                        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-gradient-to-br from-[#FDBA74]/20 to-[#FF5C35]/10 blur-2xl" />

                        <div className="relative z-10 mb-4 flex items-start justify-between gap-4">
                            <span className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#D4C9C3]">
                                <Calendar className="h-3.5 w-3.5 text-[#FDBA74]" />
                                <span>MITRA KEDAI &amp; EVENT</span>
                            </span>
                            <span className="rounded-md bg-white/10 px-2 py-0.5 text-xs font-semibold text-white/80">
                                Partner Program
                            </span>
                        </div>

                        <div className="relative z-10 mb-6">
                            <h3 className="font-sans text-xl font-extrabold leading-tight text-white transition-colors group-hover:text-[#FDBA74] sm:text-2xl">
                                Tampilkan Promo, Menu Baru, atau Event Kedaimu
                            </h3>
                            <p className="mt-2 text-xs leading-relaxed text-[#D4C9C3] sm:text-sm">
                                Jangkau ribuan penikmat kopi &amp; pekerja remote di Kota Padang. Cocok untuk peluncuran
                                menu, cupping session, hingga akustik akhir pekan.
                            </p>
                        </div>

                        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-4">
                            <span className="flex items-center gap-1.5 text-xs font-medium text-[#D6CECA]">
                                <Sparkles className="h-4 w-4 text-[#FF5C35]" />
                                <span>Kurasi Komunitas Padang</span>
                            </span>

                            <a
                                href={partnerWaUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white transition-all duration-300 hover:scale-105 hover:bg-white/20 hover:shadow-md active:scale-95"
                            >
                                <span>Ajukan Kolaborasi</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
