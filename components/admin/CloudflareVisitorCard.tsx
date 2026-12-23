"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, RefreshCw, ShieldCheck, Users } from "lucide-react";

type PeriodKey = "24h" | "7d" | "30d";

type PeriodMetric = {
    visits: number;
    pageViews: number;
};

type CfAnalyticsResponse = {
    success?: boolean;
    configured?: boolean;
    message?: string;
    fetchedAt?: string;
    periods?: Record<PeriodKey, PeriodMetric>;
    topPages?: Array<{
        path: string;
        pageViews: number;
        visits: number;
    }>;
};

const PERIOD_OPTIONS: Array<{ key: PeriodKey; label: string; sublabel: string }> = [
    { key: "24h", label: "24 Jam", sublabel: "24 jam terakhir" },
    { key: "7d", label: "7 Hari", sublabel: "Per minggu" },
    { key: "30d", label: "30 Hari", sublabel: "Per bulan" },
];

export function CloudflareVisitorCard() {
    const [selectedPeriod, setSelectedPeriod] = useState<PeriodKey>("24h");
    const [data, setData] = useState<CfAnalyticsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const loadAnalytics = useCallback(async (isManual = false) => {
        try {
            if (isManual) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const response = await fetch("/api/admin/cf-analytics", {
                cache: "no-store",
            });
            const json = (await response.json()) as CfAnalyticsResponse;
            setData(json);
        } catch {
            setData({
                success: false,
                configured: true,
                message: "Gagal memuat data visitor Cloudflare.",
            });
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadAnalytics(false);
    }, [loadAnalytics]);

    const currentMetric = data?.periods?.[selectedPeriod] ?? {
        visits: 0,
        pageViews: 0,
    };

    const currentPeriodMeta =
        PERIOD_OPTIONS.find((item) => item.key === selectedPeriod) ??
        PERIOD_OPTIONS[0];

    return (
        <section className="mb-4 rounded-2xl border border-[#444748]/40 bg-[#1E1B19] p-4 sm:mb-6 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#45DFA4]/15 text-[#45DFA4]">
                        <Users className="h-4.5 w-4.5" />
                    </div>
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-sm font-bold text-[#E9E1DD] sm:text-base">
                                Real Visitor (Cloudflare)
                            </h2>
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#45DFA4]/30 bg-[#45DFA4]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#45DFA4]">
                                <ShieldCheck className="h-3 w-3" />
                                Exclude Bots
                            </span>
                        </div>
                        <p className="text-xs text-[#C4C7C8]">
                            Pengunjung manusia asli di saranwak.com ({currentPeriodMeta.sublabel})
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-xl border border-[#444748]/60 bg-[#100E0C] p-1">
                        {PERIOD_OPTIONS.map((option) => {
                            const active = selectedPeriod === option.key;
                            return (
                                <button
                                    key={option.key}
                                    type="button"
                                    onClick={() => setSelectedPeriod(option.key)}
                                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                                        active
                                            ? "bg-[#B52701] text-white shadow-xs"
                                            : "text-[#C4C7C8] hover:text-white"
                                    }`}
                                >
                                    {option.label}
                                </button>
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        onClick={() => loadAnalytics(true)}
                        disabled={loading || refreshing}
                        aria-label="Refresh visitor Cloudflare"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#444748]/60 bg-[#100E0C] text-[#C4C7C8] transition hover:border-[#FFB4A3]/50 hover:text-white disabled:opacity-50"
                    >
                        <RefreshCw
                            className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
                        />
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="h-20 animate-pulse rounded-xl bg-[#2D2927]/70" />
                    <div className="h-20 animate-pulse rounded-xl bg-[#2D2927]/70" />
                </div>
            ) : !data?.success ? (
                <div className="mt-4 rounded-xl border border-[#FFB4A3]/20 bg-[#2D2927]/50 px-3.5 py-3 text-xs text-[#FFB4A3]">
                    {data?.message || "Data visitor Cloudflare belum tersedia."}
                </div>
            ) : (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#444748]/40 bg-[#100E0C] p-3.5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#C4C7C8]">
                                Real Visitors (Visits)
                            </span>
                            <Users className="h-4 w-4 text-[#45DFA4]" />
                        </div>
                        <p className="mt-1.5 text-2xl font-black tracking-tight text-[#E9E1DD]">
                            {currentMetric.visits.toLocaleString("id-ID")}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#8E9192]">
                            Sesi kunjungan unik ({currentPeriodMeta.label})
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#444748]/40 bg-[#100E0C] p-3.5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#C4C7C8]">
                                Page Views
                            </span>
                            <Eye className="h-4 w-4 text-[#FFB4A3]" />
                        </div>
                        <p className="mt-1.5 text-2xl font-black tracking-tight text-[#E9E1DD]">
                            {currentMetric.pageViews.toLocaleString("id-ID")}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#8E9192]">
                            Total halaman dibuka ({currentPeriodMeta.label})
                        </p>
                    </div>
                </div>
            )}
        </section>
    );
}
