import { ArrowLeft, Coffee, ExternalLink, LogOut } from "lucide-react";
import type { AdminTab } from "@/types/admin";

type AdminHeaderProps = {
    activeTab: AdminTab;
    isEditMode: boolean;
    showMobileBack?: boolean;
    customMobileTitle?: string;
    onMobileBack?: () => void;
    onLogout: () => void;
};

export function AdminHeader({
    activeTab,
    isEditMode,
    showMobileBack = false,
    customMobileTitle,
    onMobileBack,
    onLogout,
}: AdminHeaderProps) {
    const title = customMobileTitle
        ? customMobileTitle
        : activeTab === "places"
            ? isEditMode
                ? "Update Data Tempat"
                : showMobileBack
                    ? "Input Data Tempat"
                    : "Data Tempat"
            : "Analytics";

    const description =
        activeTab === "places"
            ? "Tambahkan, update, atau hapus coffee shop dan data tempat dari database Saranwak."
            : "Pantau performa website, tempat paling banyak dilihat, dan klik penting untuk kebutuhan marketing.";

    return (
        <header className="sticky top-0 z-30 -mx-4 mb-4 border-b border-[#444748]/30 bg-[#1E1B19] px-4 py-3 sm:-mx-5 sm:px-5 xl:static xl:mx-0 xl:mb-10 xl:flex xl:items-end xl:justify-between xl:border-0 xl:bg-transparent xl:p-0">
            <div className="flex min-w-0 items-center gap-3">
                {showMobileBack && onMobileBack ? (
                    <button
                        type="button"
                        onClick={onMobileBack}
                        aria-label="Kembali ke daftar tempat"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#444748]/40 bg-[#2D2927] text-white transition active:scale-95 xl:hidden"
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </button>
                ) : (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#444748]/40 bg-[#2D2927] text-white xl:h-11 xl:w-11 xl:rounded-2xl">
                        <Coffee className="h-5 w-5" />
                    </div>
                )}

                <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#FFB4A3] xl:text-xs xl:tracking-[0.3em]">
                        Saranwak CMS
                    </p>

                    <h1 className="truncate text-[20px] font-bold leading-tight tracking-tight text-[#E9E1DD] xl:mt-1 xl:text-5xl xl:font-black">
                        {title}
                    </h1>

                    <p className="mt-1 hidden max-w-2xl text-base leading-6 text-[#C4C7C8] xl:block">
                        {description}
                    </p>
                </div>
            </div>

            <div className="hidden xl:flex xl:flex-wrap xl:gap-3">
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
        </header>
    );
}