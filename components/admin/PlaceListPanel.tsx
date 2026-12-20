import type { AdminPlace } from "@/types/admin";
import { getCategoryName } from "@/lib/admin-utils";
import { getSafePlaceImageUrl } from "@/lib/image-url";
import { Pencil, RefreshCw, Search, Star, Trash2 } from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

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
        <aside className="w-full min-w-0 max-w-full space-y-4">
            <div className="w-full min-w-0 max-w-full space-y-4 xl:sticky xl:top-6 xl:rounded-[28px] xl:border xl:border-[#444748]/40 xl:bg-[#1E1B19] xl:p-6">
                {/* Desktop Sidebar Header */}
                <div className="hidden xl:flex xl:items-center xl:justify-between xl:gap-3">
                    <div>
                        <h2 className="text-2xl font-black text-[#E9E1DD]">
                            Data Tempat
                        </h2>

                        <p className="mt-0.5 text-sm text-[#C4C7C8]/75">
                            {filteredPlaces.length} dari {places.length} tempat
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onRefresh}
                        aria-label="Refresh data tempat"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#444748]/50 bg-[#100E0C] px-4 py-2 text-xs font-bold text-[#E9E1DD] transition hover:bg-white hover:text-[#161311]"
                    >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Refresh</span>
                    </button>
                </div>

                {/* 4-column KPI strip matching Stitch HTML */}
                <section className="grid w-full min-w-0 grid-cols-4 gap-1.5 sm:gap-2 xl:grid-cols-2">
                    <AdminMiniSummary label="TOTAL" value={placeSummary.total} tone="neutral" />
                    <AdminMiniSummary label="LIVE" value={placeSummary.live} tone="emerald" />
                    <AdminMiniSummary label="DRAFT" value={placeSummary.draft} tone="muted" />
                    <AdminMiniSummary label="FEATURED" value={placeSummary.featured} tone="terracotta" />
                </section>

                {/* Search & Filter Card matching Stitch HTML */}
                <section className="w-full min-w-0 space-y-3 rounded-xl border border-[#444748]/30 bg-[#1E1B19] p-3 sm:p-3.5">
                    <div className="relative flex min-w-0 items-center">
                        <Search className="pointer-events-none absolute left-3 h-[18px] w-[18px] text-[#C4C7C8]" />
                        <input
                            value={placeSearch}
                            onChange={(event) => onSearchChange(event.target.value)}
                            placeholder="Cari nama, area, kategori..."
                            className="w-full min-w-0 rounded-lg border border-[#444748]/40 bg-[#100E0C] py-2 pl-9 pr-3 text-[16px] text-[#E9E1DD] placeholder:text-[#C4C7C8]/60 transition-colors focus:border-[#B52701] focus:outline-none focus:ring-1 focus:ring-[#B52701] sm:text-sm"
                        />
                    </div>

                    {/* Mobile Horizontal Filter Chips + Right-Aligned Sort */}
                    <div className="flex flex-col gap-2 xl:hidden">
                        <div className="flex flex-wrap items-center gap-1.5 py-0.5">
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
                                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition-all active:scale-95 ${
                                            active
                                                ? "bg-white text-[#2F3131]"
                                                : "border border-[#444748]/30 bg-[#2D2927] text-[#C4C7C8] hover:text-[#E9E1DD]"
                                        }`}
                                    >
                                        {chip.label}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex justify-end">
                            <Select
                                value={placeSort}
                                onValueChange={(value) =>
                                    onSortChange(value as PlaceSortOption)
                                }
                            >
                                <SelectTrigger
                                    aria-label="Urutkan"
                                    className="h-8 w-auto min-w-[120px] rounded-full border-[#444748]/40 bg-[#2D2927] px-3 py-1 text-xs font-semibold text-[#E9E1DD]"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="newest">Terbaru</SelectItem>
                                    <SelectItem value="name_asc">Nama A-Z</SelectItem>
                                    <SelectItem value="featured_first">Featured dulu</SelectItem>
                                    <SelectItem value="draft_first">Draft dulu</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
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
                            className="w-full rounded-lg border border-[#444748]/50 px-4 py-2 text-xs font-bold text-[#FFB4A3] transition hover:bg-white hover:text-[#161311]"
                        >
                            Reset Filter
                        </button>
                    ) : null}
                </section>

                {places.length === 0 ? (
                    <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-neutral-400">
                        Belum ada data tempat.
                    </p>
                ) : filteredPlaces.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.03] p-5 text-sm font-bold text-neutral-400">
                        Tidak ada tempat yang cocok dengan filter ini.
                    </div>
                ) : (
                    <div className="custom-scroll min-w-0 w-full space-y-3 overflow-y-auto xl:max-h-[calc(100vh-360px)] xl:pr-1">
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
    const thumbUrl = getSafePlaceImageUrl(place.image_url, { width: 160 });

    return (
        <article
            className={`w-full min-w-0 space-y-3 overflow-hidden rounded-xl border p-3.5 transition-colors ${selected
                    ? "border-white bg-white text-[#161311]"
                    : "border-[#444748]/30 bg-[#1E1B19] hover:bg-[#221F1D]"
                }`}
        >
            <div className="flex min-w-0 items-start justify-between gap-2.5">
                <div className="flex min-w-0 flex-1 items-start gap-2.5 sm:gap-3">
                    <img
                        src={thumbUrl}
                        alt={place.name}
                        className="h-11 w-11 shrink-0 rounded-lg border border-[#444748]/40 bg-[#2D2927] object-cover sm:h-12 sm:w-12"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                    />

                    <div className="min-w-0 flex-1">
                        <h3 className="truncate text-[15px] font-semibold leading-snug sm:text-[16px]">
                            {place.name}
                        </h3>

                        <p
                            className={`truncate text-xs ${selected ? "text-[#161311]/70" : "text-[#C4C7C8]"
                                }`}
                        >
                            {getCategoryName(place.categories)} · {place.area || "Tanpa area"}
                        </p>

                        <p
                            className={`mt-1 truncate text-xs font-semibold ${selected ? "text-[#161311]/80" : "text-[#E9E1DD]"
                                }`}
                        >
                            Harga: {place.price_range || "Belum ada"}
                        </p>
                    </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1.5">
                    {place.is_published ? (
                        <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${selected
                                    ? "border-[#161311] bg-[#161311] text-white"
                                    : "border-[#45DFA4]/40 bg-[#003825]/40 text-[#45DFA4]"
                                }`}
                        >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            LIVE
                        </span>
                    ) : (
                        <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${selected
                                    ? "border-black/20 bg-black/10 text-black"
                                    : "border-[#444748]/50 bg-[#2D2927] text-[#C4C7C8]"
                                }`}
                        >
                            DRAFT
                        </span>
                    )}

                    {place.is_featured ? (
                        <span
                            title="Featured"
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${selected
                                    ? "border-amber-400 bg-amber-400 text-black"
                                    : "border-[#FFB4A3]/40 bg-[#B52701]/25 text-[#FFB4A3]"
                                }`}
                        >
                            <Star className="h-2.5 w-2.5 fill-current" />
                            FEATURED
                        </span>
                    ) : null}

                    {place.source === "admin_panel" ? (
                        <span
                            className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${selected
                                    ? "bg-violet-900 text-violet-100"
                                    : "border border-violet-500/30 bg-violet-500/20 text-violet-300"
                                }`}
                        >
                            Admin CMS
                        </span>
                    ) : null}
                </div>
            </div>

            <div className="grid min-w-0 grid-cols-2 gap-2 border-t border-[#444748]/20 pt-2.5">
                <button
                    type="button"
                    onClick={onEdit}
                    className={`inline-flex min-w-0 items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-all active:scale-95 ${selected
                            ? "bg-[#161311] text-white"
                            : "bg-white text-[#2F3131] hover:bg-[#E2E2E2]"
                        }`}
                >
                    <Pencil className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">Edit</span>
                </button>

                <button
                    type="button"
                    onClick={onDelete}
                    disabled={deleting}
                    className="inline-flex min-w-0 items-center justify-center gap-1.5 rounded-lg border border-[#FFB4AB]/40 bg-transparent px-2.5 py-2 text-xs font-semibold text-[#FFB4AB] transition-all hover:bg-[#93000A]/25 active:scale-95 disabled:opacity-60"
                >
                    <Trash2 className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{deleting ? "..." : "Delete"}</span>
                </button>
            </div>
        </article>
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
        emerald: "text-[#45DFA4]",
        muted: "text-[#C4C7C8]",
        terracotta: "text-[#FFB4A3]",
    }[tone];

    return (
        <div className="flex min-w-0 flex-col items-center justify-center rounded-xl border border-[#444748]/30 bg-[#1E1B19] px-1 py-2.5 text-center sm:p-2.5 xl:bg-[#100E0C]/70">
            <span className={`max-w-full truncate text-[9px] font-bold uppercase tracking-wider sm:text-[10px] ${toneClasses}`}>
                {label}
            </span>

            <span className={`mt-0.5 text-[18px] font-semibold leading-7 tabular-nums sm:text-[20px] ${toneClasses}`}>
                {value}
            </span>
        </div>
    );
}