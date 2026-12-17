import { ArrowLeft, Coffee, ExternalLink, LogOut } from "lucide-react";
import type { AdminTab } from "@/types/admin";

type AdminHeaderProps = {
    activeTab: AdminTab;
    isEditMode: boolean;
    showMobileBack?: boolean;
    onMobileBack?: () => void;
    onLogout: () => void;
};

export function AdminHeader({
    activeTab,
    isEditMode,
    showMobileBack = false,
    onMobileBack,
    onLogout,
}: AdminHeaderProps) {
    const title =
        activeTab === "places"
            ? isEditMode
                ? "Update Data Tempat"
                : "Data Tempat"
            : "Analytics";

    const description =
        activeTab === "places"
            ? "Tambahkan, update, atau hapus coffee shop dan data tempat dari database Saranwak."
            : "Pantau performa website, tempat paling banyak dilihat, dan klik penting untuk kebutuhan marketing.";

    return (
        <div className="mb-4 flex flex-col gap-3 sm:mb-8 sm:gap-4 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex min-w-0 items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                    {showMobileBack && onMobileBack ? (
                        <button
                            type="button"
                            onClick={onMobileBack}
                            aria-label="Kembali ke daftar tempat"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#444748]/40 bg-[#2D2927] text-[#E9E1DD] transition active:scale-95 xl:hidden"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </button>
                    ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#444748]/40 bg-[#2D2927] text-[#FFB4A3] sm:h-11 sm:w-11 sm:rounded-2xl">
                            <Coffee className="h-4 w-4 sm:h-5 sm:w-5" />
                        </div>
                    )}

                    <div className="min-w-0">
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#FFB4A3] sm:text-xs sm:tracking-[0.3em]">
                            Saranwak CMS
                        </p>

                        <h1 className="truncate text-xl font-black tracking-tight text-[#E9E1DD] sm:mt-1 sm:text-4xl lg:text-5xl">
                            {title}
                        </h1>

                        <p className="mt-1 hidden max-w-2xl text-sm leading-6 text-[#C4C7C8] sm:block sm:text-base">
                            {description}
                        </p>
                    </div>
                </div>

                {/* Compact Mobile Quick Actions */}
                <div className="flex shrink-0 items-center gap-1.5 sm:hidden">
                    <a
                        href="/"
                        aria-label="Lihat Website"
                        title="Lihat Website"
                        className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#444748]/40 bg-[#1E1B19] px-2.5 text-[11px] font-bold text-[#E9E1DD] transition active:scale-95"
                    >
                        <ExternalLink className="h-3.5 w-3.5 text-[#FFB4A3]" />
                        <span>Web</span>
                    </a>

                    <button
                        type="button"
                        onClick={onLogout}
                        aria-label="Logout"
                        title="Logout"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#FFB4AB]/25 bg-[#93000A]/25 text-[#FFB4AB] transition active:scale-95"
                    >
                        <LogOut className="h-3.5 w-3.5" />
                    </button>
                </div>
            </div>

            <div className="hidden sm:flex sm:flex-wrap sm:gap-3">
                <a
                    href="/"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#444748]/50 bg-[#1E1B19] px-5 py-3 text-center text-sm font-bold text-[#E9E1DD] transition hover:bg-white hover:text-[#161311]"
                >
                    <ExternalLink className="h-4 w-4" />
                    <span>Lihat Website</span>
                </a>

                <button
                    type="button"
                    onClick={onLogout}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#FFB4AB]/25 bg-[#93000A]/20 px-5 py-3 text-center text-sm font-bold text-[#FFB4AB] transition hover:bg-[#93000A]/40"
                >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
}