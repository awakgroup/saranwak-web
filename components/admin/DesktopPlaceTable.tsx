import { useEffect, useMemo, useState } from "react";
import type { AdminPlace } from "@/types/admin";
import { getCategoryName } from "@/lib/admin-utils";
import { getSafePlaceImageUrl } from "@/lib/image-url";
import type { PlaceSortOption, PlaceStatusFilter } from "@/components/admin/PlaceListPanel";
import {
    ChevronDown,
    Copy,
    ExternalLink,
    FileEdit,
    Pencil,
    RefreshCw,
    Search,
    Star,
    Store,
    Trash2,
} from "lucide-react";

type DesktopPlaceTableProps = {
    places: AdminPlace[];
    filteredPlaces: AdminPlace[];
    selectedPlaceId: string;
    placeSummary: {
        total: number;
        live: number;
        draft: number;
        featured: number;
    };
    placeSearch: string;
    placeStatusFilter: PlaceStatusFilter;
    placeSort: PlaceSortOption;
    loadingDeleteId: string;
    loadingToggleId: string;
    onRefresh: () => void;
    onEdit: (place: AdminPlace) => void;
    onDuplicate: (place: AdminPlace) => void;
    onToggleStatus: (place: AdminPlace, field: "is_published" | "is_featured") => void;
    onDelete: (place: AdminPlace) => void;
    onSearchChange: (value: string) => void;
    onStatusFilterChange: (value: PlaceStatusFilter) => void;
    onSortChange: (value: PlaceSortOption) => void;
    onResetFilter: () => void;
};

const PAGE_SIZE = 10;

export function DesktopPlaceTable({
    places,
    filteredPlaces,
    selectedPlaceId,
    placeSummary,
    placeSearch,
    placeStatusFilter,
    placeSort,
    loadingDeleteId,
    loadingToggleId,
    onRefresh,
    onEdit,
    onDuplicate,
    onToggleStatus,
    onDelete,
    onSearchChange,
    onStatusFilterChange,
    onSortChange,
    onResetFilter,
}: DesktopPlaceTableProps) {
    const [currentPage, setCurrentPage] = useState(1);

    const totalPages = Math.max(1, Math.ceil(filteredPlaces.length / PAGE_SIZE));
    const safePage = Math.min(currentPage, totalPages);

    useEffect(() => {
        setCurrentPage(1);
    }, [placeSearch, placeStatusFilter, placeSort]);

    const paginatedPlaces = useMemo(() => {
        const start = (safePage - 1) * PAGE_SIZE;
        return filteredPlaces.slice(start, start + PAGE_SIZE);
    }, [filteredPlaces, safePage]);

    const startIndex = filteredPlaces.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
    const endIndex = Math.min(safePage * PAGE_SIZE, filteredPlaces.length);

    const livePercent =
        placeSummary.total > 0
            ? Math.round((placeSummary.live / placeSummary.total) * 100)
            : 0;

    const hasActiveFilter =
        Boolean(placeSearch) || placeStatusFilter !== "all" || placeSort !== "newest";

    return (
        <div className="flex flex-col gap-6">
            {/* Page Header */}
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight text-[#E9E1DD]">
                        Data Tempat
                    </h1>
                    <p className="mt-1 text-sm text-[#C4C7C8]">
                        Kelola direktori kedai kopi, status publikasi, dan penempatan unggulan.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={onRefresh}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#444748] bg-[#1E1B19] px-3 py-1.5 text-xs font-semibold text-[#E9E1DD] transition-colors hover:bg-[#2D2927]"
                    >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Refresh</span>
                    </button>

                    <a
                        href="/"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#444748] bg-[#1E1B19] px-3 py-1.5 text-xs font-semibold text-[#FFB4A3] transition-colors hover:bg-[#2D2927]"
                    >
                        <span>Lihat Website</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                </div>
            </div>

            {/* 4-Column Summary KPI Cards */}
            <section
                aria-label="Ringkasan Statistik"
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
                {/* TOTAL */}
                <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#444748] bg-[#1E1B19] p-5 transition-colors hover:bg-[#221F1D]">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#C4C7C8]">
                            TOTAL
                        </span>
                        <Store className="h-4 w-4 text-[#C4C7C8]" />
                    </div>
                    <div className="flex items-baseline justify-between">
                        <span className="text-4xl font-bold tabular-nums text-[#E9E1DD]">
                            {placeSummary.total}
                        </span>
                        <span className="text-xs text-[#C4C7C8]">Terdaftar</span>
                    </div>
                </div>

                {/* LIVE */}
                <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#444748] bg-[#1E1B19] p-5 transition-colors hover:bg-[#221F1D]">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#C4C7C8]">
                            LIVE
                        </span>
                        <span className="h-2 w-2 rounded-full bg-[#45DFA4]" />
                    </div>
                    <div className="flex items-baseline justify-between">
                        <span className="text-4xl font-bold tabular-nums text-[#45DFA4]">
                            {placeSummary.live}
                        </span>
                        <span className="text-xs text-[#45DFA4]">{livePercent}% Aktif</span>
                    </div>
                </div>

                {/* DRAFT */}
                <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#444748] bg-[#1E1B19] p-5 transition-colors hover:bg-[#221F1D]">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#C4C7C8]">
                            DRAFT
                        </span>
                        <FileEdit className="h-4 w-4 text-[#C4C7C8]" />
                    </div>
                    <div className="flex items-baseline justify-between">
                        <span className="text-4xl font-bold tabular-nums text-[#E9E1DD]">
                            {placeSummary.draft}
                        </span>
                        <span className="text-xs text-[#C4C7C8]">Menunggu review</span>
                    </div>
                </div>

                {/* FEATURED */}
                <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#444748] bg-[#1E1B19] p-5 transition-colors hover:bg-[#221F1D]">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#C4C7C8]">
                            FEATURED
                        </span>
                        <Star className="h-4 w-4 fill-[#FFB4A3] text-[#FFB4A3]" />
                    </div>
                    <div className="flex items-baseline justify-between">
                        <span className="text-4xl font-bold tabular-nums text-[#FFB4A3]">
                            {placeSummary.featured}
                        </span>
                        <span className="text-xs text-[#FFB4A3]">Pilihan Editor</span>
                    </div>
                </div>
            </section>

            {/* Toolbar: Search, Filter Chips, Sort Dropdown */}
            <section className="flex flex-col justify-between gap-3 rounded-xl border border-[#444748] bg-[#1E1B19] p-4 lg:flex-row lg:items-center">
                <div className="relative max-w-md flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C4C7C8]" />
                    <input
                        value={placeSearch}
                        onChange={(event) => onSearchChange(event.target.value)}
                        placeholder="Cari nama, area, kategori..."
                        type="text"
                        className="w-full rounded-lg border border-[#444748] bg-[#100E0C] py-2 pl-10 pr-4 text-sm text-[#E9E1DD] placeholder:text-[#C4C7C8]/70 transition-colors focus:border-[#FFB4A3] focus:outline-none focus:ring-1 focus:ring-[#FFB4A3]"
                    />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
                    <div aria-label="Filter status" className="flex items-center gap-2" role="group">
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
                                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                                        active
                                            ? "bg-white text-[#2F3131]"
                                            : "border border-[#444748] bg-[#221F1D] text-[#C4C7C8] hover:bg-[#2D2927] hover:text-[#E9E1DD]"
                                    }`}
                                >
                                    {chip.label}
                                </button>
                            );
                        })}
                    </div>

                    <div className="hidden h-5 w-px bg-[#444748] sm:block" />

                    <div className="relative">
                        <select
                            aria-label="Urutkan"
                            value={placeSort}
                            onChange={(event) =>
                                onSortChange(event.target.value as PlaceSortOption)
                            }
                            className="cursor-pointer appearance-none rounded-lg border border-[#444748] bg-[#100E0C] py-1.5 pl-3 pr-8 text-xs font-semibold text-[#E9E1DD] transition-colors focus:border-[#FFB4A3] focus:outline-none focus:ring-1 focus:ring-[#FFB4A3]"
                        >
                            <option value="newest">Terbaru</option>
                            <option value="name_asc">Nama (A-Z)</option>
                            <option value="featured_first">Featured dulu</option>
                            <option value="draft_first">Draft dulu</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#C4C7C8]" />
                    </div>

                    {hasActiveFilter ? (
                        <button
                            type="button"
                            onClick={onResetFilter}
                            className="rounded-lg border border-[#444748] px-3 py-1.5 text-xs font-semibold text-[#FFB4A3] transition-colors hover:bg-[#2D2927]"
                        >
                            Reset
                        </button>
                    ) : null}
                </div>
            </section>

            {/* Desktop Data Table */}
            <section className="overflow-hidden rounded-xl border border-[#444748] bg-[#1E1B19]">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                        <thead>
                            <tr className="border-b border-[#444748] bg-[#221F1D]">
                                <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-[#C4C7C8]">
                                    Tempat
                                </th>
                                <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-wider text-[#C4C7C8]">
                                    Kategori &amp; Area
                                </th>
                                <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-wider text-[#C4C7C8]">
                                    Rentang Harga
                                </th>
                                <th className="px-4 py-3.5 text-[10px] font-bold uppercase tracking-wider text-[#C4C7C8]">
                                    Status
                                </th>
                                <th className="px-5 py-3.5 text-right text-[10px] font-bold uppercase tracking-wider text-[#C4C7C8]">
                                    Aksi
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[#444748]/60">
                            {paginatedPlaces.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-5 py-10 text-center text-sm text-[#C4C7C8]"
                                    >
                                        {places.length === 0
                                            ? "Belum ada data tempat."
                                            : "Tidak ada tempat yang cocok dengan filter ini."}
                                    </td>
                                </tr>
                            ) : (
                                paginatedPlaces.map((place) => {
                                    const thumbUrl = getSafePlaceImageUrl(place.image_url);
                                    const isSelected = selectedPlaceId === place.id;
                                    const isDeleting = loadingDeleteId === place.id;

                                    return (
                                        <tr
                                            key={place.id}
                                            className={`transition-colors duration-150 hover:bg-[#221F1D] ${
                                                isSelected ? "bg-[#2D2927]/60" : ""
                                            }`}
                                        >
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={thumbUrl}
                                                        alt={place.name}
                                                        className="h-10 w-10 shrink-0 rounded-lg border border-[#444748] bg-[#2D2927] object-cover"
                                                        referrerPolicy="no-referrer"
                                                        loading="lazy"
                                                    />
                                                    <div className="flex min-w-0 flex-col">
                                                        <span className="truncate text-sm font-semibold text-[#E9E1DD]">
                                                            {place.name}
                                                        </span>
                                                        <span className="truncate text-xs text-[#C4C7C8]">
                                                            /{place.slug}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-4 py-3.5 text-sm">
                                                <span className="text-[#E9E1DD]">
                                                    {getCategoryName(place.categories)}
                                                </span>
                                                <span className="text-[#C4C7C8]">
                                                    {" "}
                                                    · {place.area || "Tanpa area"}
                                                </span>
                                            </td>

                                            <td className="px-4 py-3.5 text-sm tabular-nums text-[#E9E1DD]">
                                                {place.price_range || "Belum ada"}
                                            </td>

                                            <td className="px-4 py-3.5">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <button
                                                        type="button"
                                                        disabled={loadingToggleId === place.id}
                                                        onClick={() => onToggleStatus(place, "is_published")}
                                                        title={
                                                            place.is_published
                                                                ? "Klik untuk ubah ke Draft"
                                                                : "Klik untuk publish (Live)"
                                                        }
                                                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider transition hover:opacity-80 disabled:opacity-50 ${
                                                            place.is_published
                                                                ? "border-[#005137] bg-[#003825] text-[#45DFA4]"
                                                                : "border-[#444748] bg-[#2D2927] text-[#C4C7C8]"
                                                        }`}
                                                    >
                                                        {place.is_published ? (
                                                            <span className="h-1.5 w-1.5 rounded-full bg-[#45DFA4]" />
                                                        ) : null}
                                                        <span>
                                                            {loadingToggleId === place.id
                                                                ? "..."
                                                                : place.is_published
                                                                    ? "LIVE"
                                                                    : "DRAFT"}
                                                        </span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        disabled={loadingToggleId === place.id}
                                                        onClick={() => onToggleStatus(place, "is_featured")}
                                                        title={
                                                            place.is_featured
                                                                ? "Klik untuk hapus dari Featured"
                                                                : "Klik untuk jadikan Featured"
                                                        }
                                                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider transition hover:opacity-80 disabled:opacity-50 ${
                                                            place.is_featured
                                                                ? "border-[#B52701] bg-[#621100] text-[#FFB4A3]"
                                                                : "border-[#444748]/60 bg-transparent text-[#C4C7C8]/60 hover:border-[#FFB4A3]/50 hover:text-[#FFB4A3]"
                                                        }`}
                                                    >
                                                        <Star
                                                            className={`h-2.5 w-2.5 ${
                                                                place.is_featured ? "fill-current" : ""
                                                            }`}
                                                        />
                                                        <span>
                                                            {place.is_featured ? "FEATURED" : "Featured"}
                                                        </span>
                                                    </button>
                                                </div>
                                            </td>

                                            <td className="px-5 py-3.5 text-right">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <a
                                                        href={`/places/${place.slug}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        title="Lihat halaman publik"
                                                        className="inline-flex items-center justify-center rounded-lg border border-[#444748] p-1.5 text-[#C4C7C8] transition-colors hover:bg-[#2D2927] hover:text-[#FFB4A3] focus:outline-none focus:ring-2 focus:ring-[#FFB4A3]"
                                                    >
                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                    </a>

                                                    <button
                                                        type="button"
                                                        onClick={() => onDuplicate(place)}
                                                        title="Duplikat tempat"
                                                        className="inline-flex items-center justify-center rounded-lg border border-[#444748] p-1.5 text-[#C4C7C8] transition-colors hover:bg-[#2D2927] hover:text-[#E9E1DD] focus:outline-none focus:ring-2 focus:ring-[#FFB4A3]"
                                                    >
                                                        <Copy className="h-3.5 w-3.5" />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => onEdit(place)}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-[#444748] px-3 py-1.5 text-xs font-semibold text-[#E9E1DD] transition-colors hover:bg-[#2D2927] focus:outline-none focus:ring-2 focus:ring-[#FFB4A3]"
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                        <span>Edit</span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => onDelete(place)}
                                                        disabled={isDeleting}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-[#93000A] px-3 py-1.5 text-xs font-semibold text-[#FFB4AB] transition-colors hover:bg-[#93000A]/20 focus:outline-none focus:ring-2 focus:ring-[#FFB4AB] disabled:opacity-60"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                        <span>{isDeleting ? "..." : "Delete"}</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Table Footer / Pagination */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#444748] bg-[#221F1D] px-5 py-3.5">
                    <span className="text-xs text-[#C4C7C8]">
                        Menampilkan{" "}
                        <span className="font-medium text-[#E9E1DD]">
                            {startIndex}–{endIndex}
                        </span>{" "}
                        dari{" "}
                        <span className="font-medium text-[#E9E1DD]">
                            {filteredPlaces.length}
                        </span>{" "}
                        tempat
                    </span>

                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            disabled={safePage <= 1}
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            className="rounded-lg border border-[#444748] px-2.5 py-1 text-xs font-semibold text-[#C4C7C8] transition-colors hover:bg-[#2D2927] hover:text-[#E9E1DD] disabled:opacity-40"
                        >
                            Prev
                        </button>

                        {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                            (pageNum) => (
                                <button
                                    key={pageNum}
                                    type="button"
                                    onClick={() => setCurrentPage(pageNum)}
                                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                                        pageNum === safePage
                                            ? "bg-white text-[#2F3131]"
                                            : "border border-[#444748] text-[#C4C7C8] hover:bg-[#2D2927] hover:text-[#E9E1DD]"
                                    }`}
                                >
                                    {pageNum}
                                </button>
                            )
                        )}

                        <button
                            type="button"
                            disabled={safePage >= totalPages}
                            onClick={() =>
                                setCurrentPage((p) => Math.min(totalPages, p + 1))
                            }
                            className="rounded-lg border border-[#444748] px-2.5 py-1 text-xs font-semibold text-[#C4C7C8] transition-colors hover:bg-[#2D2927] hover:text-[#E9E1DD] disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
}
