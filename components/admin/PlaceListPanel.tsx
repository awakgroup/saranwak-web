import type { AdminPlace } from "@/types/admin";
import { getCategoryName } from "@/lib/admin-utils";
import { getSafePlaceImageUrl } from "@/lib/image-url";
import { Plus, RefreshCw, Search, Star } from "lucide-react";

export type PlaceStatusFilter = "all" | "live" | "draft" | "featured";

export type PlaceSortOption =
    | "newest"
    | "name_asc"
    | "featured_first"
    | "draft_first";

type PlaceSummary = {
    total: number;
    live: number;
    draft: number;
    featured: number;
};

type PlaceListPanelProps = {
    places: AdminPlace[];
    filteredPlaces: AdminPlace[];
    selectedPlaceId: string;
    placeSummary: PlaceSummary;
    placeSearch: string;
    placeStatusFilter: PlaceStatusFilter;
    placeSort: PlaceSortOption;
    loadingDeleteId: string;
    onRefresh: () => void;
    onEdit: (place: AdminPlace) => void;
    onDelete: (place: AdminPlace) => void;
    onCreateNew?: () => void;
    onSearchChange: (value: string) => void;
    onStatusFilterChange: (value: PlaceStatusFilter) => void;
    onSortChange: (value: PlaceSortOption) => void;
    onResetFilter: () => void;
};

export function PlaceListPanel({
    places,
    filteredPlaces,
    selectedPlaceId,
    placeSummary,
    placeSearch,
    placeStatusFilter,
    placeSort,
    loadingDeleteId,
    onRefresh,
    onEdit,
    onDelete,
    onCreateNew,
    onSearchChange,
    onStatusFilterChange,
    onSortChange,
    onResetFilter,
}: PlaceListPanelProps) {
    const hasActiveFilter =
        placeSearch || placeStatusFilter !== "all" || placeSort !== "newest";

    return (
        <aside className="min-w-0 space-y-4 sm:space-y-6">
            <div className="rounded-2xl border border-[#444748]/40 bg-[#1E1B19] p-3.5 sm:rounded-[28px] sm:p-5 md:p-7 xl:sticky xl:top-6">
                <div className="mb-4 flex items-center justify-between gap-3 sm:mb-5">
                    <div>
                        <h2 className="text-lg font-black text-[#E9E1DD] sm:text-2xl">
                            Data Tempat
                        </h2>

                        <p className="mt-0.5 text-xs text-[#C4C7C8]/75 sm:text-sm">
                            {filteredPlaces.length} dari {places.length} tempat
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        {onCreateNew ? (
                            <button
                                type="button"
                                onClick={onCreateNew}
                                className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-2 text-xs font-black text-[#161311] transition hover:bg-[#E2E2E2] xl:hidden"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                <span>Tambah</span>
                            </button>
                        ) : null}

                        <button
                            type="button"
                            onClick={onRefresh}
                            aria-label="Refresh data tempat"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#444748]/50 bg-[#100E0C] px-3 py-2 text-xs font-bold text-[#E9E1DD] transition hover:bg-white hover:text-[#161311] sm:px-4"
                        >
                            <RefreshCw className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Refresh</span>
                        </button>
                    </div>
                </div>

                {/* 4-column KPI strip matching Stitch Data Tempat */}
                <div className="mb-4 grid grid-cols-4 gap-2 xl:grid-cols-2">
                    <AdminMiniSummary label="Total" value={placeSummary.total} tone="neutral" />
                    <AdminMiniSummary label="Live" value={placeSummary.live} tone="emerald" />
                    <AdminMiniSummary label="Draft" value={placeSummary.draft} tone="muted" />
                    <AdminMiniSummary label="Featured" value={placeSummary.featured} tone="terracotta" />
                </div>

                {/* Search & Filter Card */}
                <div className="mb-4 space-y-2.5 rounded-2xl border border-[#444748]/35 bg-[#100E0C]/70 p-2.5 sm:space-y-3 sm:p-3">
                    <div className="relative flex items-center">
                        <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#C4C7C8]/60" />
                        <input
                            value={placeSearch}
                            onChange={(event) => onSearchChange(event.target.value)}
                            placeholder="Cari nama, area, kategori..."
                            className="input-cms !pl-10"
                        />
                    </div>

                    {/* Mobile Horizontal Filter Chips + Sort */}
                    <div className="flex items-center gap-2 xl:hidden">
                        <div className="no-scrollbar flex flex-1 items-center gap-1.5 overflow-x-auto py-0.5">
                            {(
                                [
                                    { key: "all", label: "Semua" },
                                    { key: "live", label: "Live" },
                                    { key: "draft", label: "Draft" },
                                    { key: "featured", label: "Featured" },
                                ] as const
                            ).map((chip) => {
                                const active = placeStatusFilter === chip.key;
                                return (
                                    <button
                                        key={chip.key}
                                        type="button"
                                        onClick={() => onStatusFilterChange(chip.key)}
                                        className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-extrabold transition ${
                                            active
                                                ? "bg-white text-[#161311]"
                                                : "border border-[#444748]/50 bg-[#1E1B19] text-[#C4C7C8]"
                                        }`}
                                    >
                                        {chip.label}
                                    </button>
                                );
                            })}
                        </div>

                        <select
                            value={placeSort}
                            onChange={(event) =>
                                onSortChange(event.target.value as PlaceSortOption)
                            }
                            aria-label="Urutkan"
                            className="shrink-0 rounded-full border border-[#444748]/50 bg-[#1E1B19] px-3 py-1.5 text-[11px] font-bold text-[#E9E1DD] outline-none"
                        >
                            <option value="newest" className="bg-[#1E1B19]">
                                Terbaru
                            </option>
                            <option value="name_asc" className="bg-[#1E1B19]">
                                A-Z
                            </option>
                            <option value="featured_first" className="bg-[#1E1B19]">
                                Featured
                            </option>
                            <option value="draft_first" className="bg-[#1E1B19]">
                                Draft
                            </option>
                        </select>
                    </div>

                    {/* Desktop Select Filters */}
                    <div className="hidden xl:grid xl:grid-cols-1 xl:gap-2">
                        <select
                            value={placeStatusFilter}
                            onChange={(event) =>
                                onStatusFilterChange(event.target.value as PlaceStatusFilter)
                            }
                            className="input-cms"
                        >
                            <option value="all" className="bg-[#1E1B19]">
                                Semua status
                            </option>
                            <option value="live" className="bg-[#1E1B19]">
                                Live
                            </option>
                            <option value="draft" className="bg-[#1E1B19]">
                                Draft
                            </option>
                            <option value="featured" className="bg-[#1E1B19]">
                                Featured
                            </option>
                        </select>

                        <select
                            value={placeSort}
                            onChange={(event) =>
                                onSortChange(event.target.value as PlaceSortOption)
                            }
                            className="input-cms"
                        >
                            <option value="newest" className="bg-[#1E1B19]">
                                Terbaru
                            </option>
                            <option value="name_asc" className="bg-[#1E1B19]">
                                Nama A-Z
                            </option>
                            <option value="featured_first" className="bg-[#1E1B19]">
                                Featured dulu
                            </option>
                            <option value="draft_first" className="bg-[#1E1B19]">
                                Draft dulu
                            </option>
                        </select>
                    </div>

                    {hasActiveFilter ? (
                        <button
                            type="button"
                            onClick={onResetFilter}
                            className="w-full rounded-xl border border-[#444748]/50 px-4 py-2.5 text-xs font-black text-[#FFB4A3] transition hover:bg-white hover:text-[#161311]"
                        >
                            Reset Filter
                        </button>
                    ) : null}
                </div>

                {places.length === 0 ? (
                    <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-neutral-400">
                        Belum ada data tempat.
                    </p>
                ) : filteredPlaces.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.03] p-5 text-sm font-bold text-neutral-400">
                        Tidak ada tempat yang cocok dengan filter ini.
                    </div>
                ) : (
                    <div className="custom-scroll space-y-3 overflow-y-auto pr-1 xl:max-h-[calc(100vh-360px)]">
                        {filteredPlaces.map((place) => (
                            <PlaceListItem
                                key={place.id}
                                place={place}
                                selected={selectedPlaceId === place.id}
                                deleting={loadingDeleteId === place.id}
                                onEdit={() => onEdit(place)}
                                onDelete={() => onDelete(place)}
                            />
                        ))}
                    </div>
                )}
            </div>
        </aside>
    );
}

function PlaceListItem({
    place,
    selected,
    deleting,
    onEdit,
    onDelete,
}: {
    place: AdminPlace;
    selected: boolean;
    deleting: boolean;
    onEdit: () => void;
    onDelete: () => void;
}) {
    const thumbUrl = getSafePlaceImageUrl(place.image_url);

    return (
        <div
            className={`rounded-2xl border p-3.5 transition sm:p-4 ${selected
                    ? "border-white bg-white text-[#161311]"
                    : "border-[#444748]/35 bg-[#221F1D]"
                }`}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#444748]/40 bg-[#100E0C]">
                        <img
                            src={thumbUrl}
                            alt={place.name}
                            className="h-full w-full object-cover"
                            referrerPolicy="no-referrer"
                            loading="lazy"
                        />
                    </div>

                    <div className="min-w-0">
                        <h3 className="truncate text-sm font-black leading-tight sm:text-base">
                            {place.name}
                        </h3>

                        <p
                            className={`mt-1 line-clamp-1 text-xs ${selected ? "text-[#161311]/70" : "text-[#C4C7C8]/75"
                                }`}
                        >
                            {getCategoryName(place.categories)} · {place.area || "Tanpa area"}
                        </p>

                        <p
                            className={`mt-1.5 text-xs font-bold ${selected ? "text-[#161311]/70" : "text-[#FFB4A3]"
                                }`}
                        >
                            {place.price_range || "Belum ada harga"}
                        </p>
                    </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <div
                        className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${place.is_published
                                ? selected
                                    ? "bg-[#161311] text-white"
                                    : "bg-[#68FCBF]/15 text-[#68FCBF]"
                                : selected
                                    ? "bg-black/10 text-black"
                                    : "bg-[#383432] text-[#C4C7C8]"
                            }`}
                    >
                        {place.is_published ? "Live" : "Draft"}
                    </div>

                    {place.source === "admin_panel" ? (
                        <div
                            className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider ${selected
                                    ? "bg-violet-900 text-violet-100"
                                    : "border border-violet-500/30 bg-violet-500/20 text-violet-300"
                                }`}
                        >
                            Admin CMS
                        </div>
                    ) : null}

                    {place.is_featured ? (
                        <div
                            title="Featured"
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${selected
                                    ? "bg-amber-400 text-black"
                                    : "bg-[#B52701]/25 text-[#FFB4A3]"
                                }`}
                        >
                            <Star className="h-2.5 w-2.5 fill-current" />
                            <span>Featured</span>
                        </div>
                    ) : null}
                </div>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2">
                <button
                    type="button"
                    onClick={onEdit}
                    className={`rounded-xl px-3 py-2.5 text-xs font-black transition ${selected
                            ? "bg-[#161311] text-white"
                            : "bg-white text-[#161311] hover:bg-[#E2E2E2]"
                        }`}
                >
                    Edit
                </button>

                <button
                    type="button"
                    onClick={onDelete}
                    disabled={deleting}
                    className="rounded-xl border border-[#FFB4AB]/25 px-3 py-2.5 text-xs font-black text-[#FFB4AB] transition hover:bg-[#93000A]/30 disabled:opacity-60"
                >
                    {deleting ? "..." : "Delete"}
                </button>
            </div>
        </div>
    );
}

function AdminMiniSummary({
    label,
    value,
    tone = "neutral",
}: {
    label: string;
    value: number;
    tone?: "neutral" | "emerald" | "muted" | "terracotta";
}) {
    const toneClasses = {
        neutral: "text-[#E9E1DD]",
        emerald: "text-[#68FCBF]",
        muted: "text-[#C4C7C8]",
        terracotta: "text-[#FFB4A3]",
    }[tone];

    return (
        <div className="rounded-xl border border-[#444748]/35 bg-[#100E0C]/70 p-2.5 text-center sm:p-3 xl:text-left">
            <p className={`truncate text-[9px] font-black uppercase tracking-[0.14em] sm:text-[10px] ${toneClasses}`}>
                {label}
            </p>

            <p className={`mt-0.5 text-lg font-black tabular-nums sm:mt-1 sm:text-xl ${toneClasses}`}>
                {value}
            </p>
        </div>
    );
}