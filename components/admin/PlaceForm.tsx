"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
    ArrowDown,
    ArrowUp,
    Check,
    ChevronDown,
    ExternalLink,
    FileEdit,
    ImagePlus,
    Info,
    Loader2,
    MapPin,
    SlidersHorizontal,
    Sparkles,
    Star,
    Store,
    Upload,
} from "lucide-react";
import { getSafePlaceImageUrl } from "@/lib/image-url";
import { uploadAdminPhoto } from "@/lib/image-upload";
import { AdminField } from "@/components/admin/AdminField";
import { AdminPanel } from "@/components/admin/AdminPanel";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import type { Category, Characteristic, FormState, Tag } from "@/types/admin";
import {
    formatOpeningHours,
    formatPriceRange,
    getPreviewUrls,
    getTagTypeLabel,
    sortTagGroups,
} from "@/lib/admin-utils";

type UpdateField = <K extends keyof FormState>(
    key: K,
    value: FormState[K]
) => void;

type PlaceFormProps = {
    form: FormState;
    categories: Category[];
    groupedTags: Record<string, Tag[]>;
    isEditMode: boolean;
    loadingSubmit: boolean;
    message: string;
    errorMessage: string;
    cleanCharacteristics: Characteristic[];
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
    onQuickSave?: (publishState: boolean) => void;
    onResetForm: () => void;
    updateField: UpdateField;
    updateCharacteristic: (
        index: number,
        key: keyof Characteristic,
        value: string
    ) => void;
    addCharacteristicField: () => void;
    removeCharacteristicField: (index: number) => void;
    updatePhotoUrl: (index: number, value: string) => void;
    addPhotoUrlField: () => void;
    removePhotoUrlField: (index: number) => void;
    toggleTag: (tagId: string) => void;
};

export function PlaceForm({
    form,
    categories,
    groupedTags,
    isEditMode,
    loadingSubmit,
    message,
    errorMessage,
    cleanCharacteristics,
    onSubmit,
    onQuickSave,
    onResetForm,
    updateField,
    updateCharacteristic,
    addCharacteristicField,
    removeCharacteristicField,
    updatePhotoUrl,
    addPhotoUrlField,
    removePhotoUrlField,
    toggleTag,
}: PlaceFormProps) {
    const [uploadingMain, setUploadingMain] = useState(false);
    const [uploadingGallery, setUploadingGallery] = useState(false);
    const [galleryProgress, setGalleryProgress] = useState("");
    const [uploadError, setUploadError] = useState("");
    const [isCharacteristicsOpen, setIsCharacteristicsOpen] = useState(false);
    const mainFileInputRef = useRef<HTMLInputElement | null>(null);
    const galleryFileInputRef = useRef<HTMLInputElement | null>(null);

    const previewPhotoUrls = getPreviewUrls(form.photo_urls);

    const mainImagePreviewUrl = form.image_url.trim()
        ? getSafePlaceImageUrl(form.image_url, { width: 480 })
        : "";

    const galleryPreviewUrls = previewPhotoUrls.map((url) =>
        getSafePlaceImageUrl(url, { width: 320 })
    );

    function handleMoveGalleryPhoto(index: number, direction: -1 | 1) {
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= previewPhotoUrls.length) return;
        const reordered = [...previewPhotoUrls];
        const [moved] = reordered.splice(index, 1);
        reordered.splice(targetIndex, 0, moved);
        updateField("photo_urls", reordered.length > 0 ? reordered : [""]);
    }

    function handleSetAsCover(url: string) {
        if (!url.trim()) return;
        updateField("image_url", url.trim());
    }

    async function handleMainFileChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;

        setUploadError("");
        try {
            setUploadingMain(true);
            const url = await uploadAdminPhoto(file, form.slug || form.name);
            updateField("image_url", url);
        } catch (err) {
            setUploadError(
                err instanceof Error ? err.message : "Gagal mengunggah foto utama."
            );
        } finally {
            setUploadingMain(false);
        }
    }

    async function handleGalleryFilesChange(event: ChangeEvent<HTMLInputElement>) {
        const files = Array.from(event.target.files ?? []);
        event.target.value = "";
        if (files.length === 0) return;

        setUploadError("");
        try {
            setUploadingGallery(true);
            const currentUrls = form.photo_urls.map((u) => u.trim()).filter(Boolean);
            const availableSlots = Math.max(0, 6 - currentUrls.length);

            if (availableSlots === 0) {
                setUploadError("Maksimal 6 foto galeri sudah terisi.");
                return;
            }

            const targetFiles = files.slice(0, availableSlots);
            let runningUrls = [...currentUrls];

            for (let i = 0; i < targetFiles.length; i += 1) {
                setGalleryProgress(`${i + 1}/${targetFiles.length}`);
                // Yield a frame so browser UI stays responsive between heavy files
                await new Promise((resolve) => setTimeout(resolve, 0));
                const url = await uploadAdminPhoto(targetFiles[i], form.slug || form.name);
                runningUrls = [...runningUrls, url].slice(0, 6);
                updateField("photo_urls", runningUrls.length > 0 ? runningUrls : [""]);
            }
        } catch (err) {
            setUploadError(
                err instanceof Error ? err.message : "Gagal mengunggah foto galeri."
            );
        } finally {
            setUploadingGallery(false);
            setGalleryProgress("");
        }
    }

    return (
        <form id="edit-venue-form" onSubmit={onSubmit} className="space-y-4 sm:space-y-6">
            {/* Desktop Page Header matching Stitch HTML (Input mode; Update mode uses TopNavBar) */}
            {!isEditMode ? (
                <div className="hidden flex-wrap items-center justify-between gap-4 xl:flex">
                    <div className="space-y-1">
                        <div className="flex items-center gap-3">
                            <h1 className="text-4xl font-bold tracking-tight text-[#E9E1DD]">
                                Input Data Tempat
                            </h1>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#444748]/60 bg-[#2D2927] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#C4C7C8]">
                                <span
                                    className={`h-1.5 w-1.5 rounded-full ${
                                        form.is_published ? "bg-[#45DFA4]" : "bg-[#FFB4A3]"
                                    }`}
                                />
                                <span>Status: {form.is_published ? "Live" : "Draft"}</span>
                            </span>
                        </div>
                        <p className="text-sm text-[#C4C7C8]">
                            Lengkapi detail kurasi kedai kopi spesialti sebelum dipublikasikan ke direktori Saranwak.
                        </p>
                    </div>
                </div>
            ) : null}

            {isEditMode ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FFB4A3]/30 bg-[#B52701]/20 px-3.5 py-2.5 text-xs font-semibold text-[#FFB4A3]">
                    <div className="flex min-w-0 items-center gap-2">
                        <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#FFB4A3]" />
                        <span className="truncate">Mode edit: {form.name}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                        {form.slug.trim() ? (
                            <a
                                href={`/places/${form.slug.trim()}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-full border border-[#FFB4A3]/40 bg-[#161311]/70 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-white hover:text-[#161311]"
                            >
                                <span>Lihat di Web</span>
                                <ExternalLink className="h-3 w-3" />
                            </a>
                        ) : null}
                        <FileEdit className="h-4 w-4 shrink-0 text-[#FFB4A3] xl:hidden" />
                    </div>
                </div>
            ) : (
                <div className="flex items-center xl:hidden">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#444748]/60 bg-[#221F1D] px-2.5 py-0.5 text-[10px] font-bold text-[#C4C7C8]">
                        <span
                            className={`h-1.5 w-1.5 rounded-full ${
                                form.is_published ? "bg-[#45DFA4]" : "bg-[#FFB4A3]"
                            }`}
                        />
                        {form.is_published ? "Live" : "Draft"}
                    </span>
                </div>
            )}

            <div className="grid grid-cols-1 items-start gap-4 sm:gap-6 xl:grid-cols-12">
                <div className="space-y-4 sm:space-y-6 xl:col-span-7">

            <AdminPanel
                title="Data Utama"
                icon={<Store className="h-[18px] w-[18px]" />}
                badge="WAJIB"
            >
                <div className="grid gap-4 md:grid-cols-2 md:gap-5">
                    <AdminField label="Nama Tempat">
                        <input
                            value={form.name}
                            onChange={(event) => updateField("name", event.target.value)}
                            placeholder="Contoh: Boto Brew Coffee"
                            className="input-cms"
                        />
                    </AdminField>

                    <AdminField label="Slug URL">
                        <div className="flex items-center overflow-hidden rounded-xl border border-[#444748]/60 bg-[#100E0C] transition-colors focus-within:border-[#FFB4A3] focus-within:ring-1 focus-within:ring-[#FFB4A3]/40 sm:rounded-2xl">
                            <span className="select-none pl-3.5 pr-1 text-xs text-[#8E9192]">
                                /places/
                            </span>
                            <input
                                value={form.slug}
                                onChange={(event) => updateField("slug", event.target.value)}
                                placeholder="boto-brew-coffee"
                                className="w-full border-0 bg-transparent py-2.5 pr-3.5 text-[16px] text-[#E9E1DD] placeholder:text-[#C4C7C8]/40 focus:outline-none focus:ring-0 sm:py-3 sm:text-[15px]"
                            />
                        </div>
                    </AdminField>
                </div>

                <AdminField label="Kategori">
                    <Select
                        value={form.category_id}
                        onValueChange={(value) => updateField("category_id", value)}
                    >
                        <SelectTrigger className="h-[46px] sm:h-[50px] sm:rounded-2xl">
                            <SelectValue placeholder="Pilih kategori..." />
                        </SelectTrigger>
                        <SelectContent>
                            {categories.map((category) => (
                                <SelectItem key={category.id} value={category.id}>
                                    {category.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </AdminField>

                <AdminField label="Deskripsi">
                    <textarea
                        value={form.description}
                        onChange={(event) => updateField("description", event.target.value)}
                        placeholder="Deskripsi singkat tempat..."
                        rows={5}
                        className="input-cms resize-none"
                    />
                </AdminField>

                <div className="overflow-hidden rounded-xl border border-[#444748]/40 bg-[#221F1D]">
                    <button
                        type="button"
                        onClick={() => setIsCharacteristicsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between px-3.5 py-3 text-left transition-colors hover:bg-[#2D2927]"
                    >
                        <div className="flex items-center gap-2">
                            <Sparkles className="h-[18px] w-[18px] text-[#FFB4A3]" />
                            <span className="text-sm font-semibold text-[#E9E1DD]">
                                Karakteristik &amp; Keunggulan
                            </span>
                            <span className="rounded-full border border-[#444748]/50 px-2 py-0.5 text-[10px] font-bold text-[#C4C7C8]">
                                {cleanCharacteristics.length}
                            </span>
                        </div>
                        <ChevronDown
                            className={`h-[18px] w-[18px] text-[#C4C7C8] transition-transform duration-200 ${
                                isCharacteristicsOpen ? "rotate-180" : ""
                            }`}
                        />
                    </button>

                    {isCharacteristicsOpen ? (
                        <div className="space-y-3 border-t border-[#444748]/30 px-3.5 pb-3.5 pt-3">
                            <p className="text-xs leading-5 text-[#C4C7C8]">
                                Setiap item punya judul dan subjudul. Judul akan tampil bold di
                                halaman detail, subjudul tampil normal. Kalau kosong, section
                                ini tidak akan tampil.
                            </p>

                            <div className="space-y-3">
                                {form.characteristics.map((item, index) => (
                                    <div
                                        key={index}
                                        className="rounded-xl border border-[#444748]/40 bg-[#1E1B19] p-3"
                                    >
                                        <div className="mb-2.5 flex items-center justify-between gap-3">
                                            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#C4C7C8]">
                                                Item {index + 1}
                                            </p>

                                            {form.characteristics.length > 1 ? (
                                                <button
                                                    type="button"
                                                    onClick={() => removeCharacteristicField(index)}
                                                    className="rounded-full border border-[#FFB4AB]/30 px-2.5 py-0.5 text-[11px] font-bold text-[#FFB4AB] transition hover:bg-[#93000A]/30"
                                                >
                                                    Hapus
                                                </button>
                                            ) : null}
                                        </div>

                                        <div className="grid gap-2.5">
                                            <input
                                                value={item.title}
                                                onChange={(event) =>
                                                    updateCharacteristic(index, "title", event.target.value)
                                                }
                                                placeholder="Judul. Contoh: Pengalaman Slow Bar yang Intim"
                                                className="input-cms"
                                            />

                                            <textarea
                                                value={item.description}
                                                onChange={(event) =>
                                                    updateCharacteristic(
                                                        index,
                                                        "description",
                                                        event.target.value
                                                    )
                                                }
                                                placeholder="Subjudul/deskripsi..."
                                                rows={2}
                                                className="input-cms resize-none"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <button
                                type="button"
                                onClick={addCharacteristicField}
                                disabled={form.characteristics.length >= 20}
                                className="w-full rounded-xl border border-[#444748]/60 px-4 py-2.5 text-xs font-black text-[#E9E1DD] transition hover:bg-white hover:text-[#161311] disabled:cursor-not-allowed disabled:opacity-40 sm:w-fit"
                            >
                                + Tambah Karakteristik
                            </button>

                            {cleanCharacteristics.length > 0 ? (
                                <div className="rounded-xl border border-[#444748]/40 bg-[#100E0C]/60 p-3">
                                    <p className="text-xs font-black text-[#E9E1DD]">
                                        Preview Karakteristik
                                    </p>

                                    <div className="mt-2.5 space-y-2">
                                        {cleanCharacteristics.map((characteristic, index) => (
                                            <div
                                                key={`${characteristic.title}-${index}`}
                                                className="flex gap-2.5 rounded-lg border border-[#444748]/30 bg-[#1E1B19] p-2.5"
                                            >
                                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-black text-[#161311]">
                                                    {index + 1}
                                                </span>

                                                <div>
                                                    {characteristic.title ? (
                                                        <p className="text-xs font-bold text-[#E9E1DD]">
                                                            {characteristic.title}
                                                        </p>
                                                    ) : null}

                                                    {characteristic.description ? (
                                                        <p className="mt-0.5 text-xs text-[#C4C7C8]">
                                                            {characteristic.description}
                                                        </p>
                                                    ) : null}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    ) : null}
                </div>
            </AdminPanel>

                </div>

                <div className="space-y-4 sm:space-y-6 xl:col-span-5">
            <AdminPanel
                title="Lokasi, Harga & Jam"
                icon={<MapPin className="h-[18px] w-[18px]" />}
            >
                <AdminField label="Alamat">
                    <textarea
                        value={form.address}
                        onChange={(event) => updateField("address", event.target.value)}
                        placeholder="Alamat lengkap"
                        rows={3}
                        className="input-cms resize-none"
                    />
                </AdminField>

                <div className="grid grid-cols-2 gap-3 sm:gap-4 md:gap-5">
                    <AdminField label="Area">
                        <input
                            value={form.area}
                            onChange={(event) => updateField("area", event.target.value)}
                            placeholder="Contoh: Padang Barat"
                            className="input-cms"
                        />
                    </AdminField>

                    <AdminField label="Kota">
                        <input
                            value={form.city}
                            onChange={(event) => updateField("city", event.target.value)}
                            placeholder="Padang"
                            className="input-cms"
                        />
                    </AdminField>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                    <div>
                        <p className="mb-2 block text-sm font-bold text-neutral-300">
                            Range Harga
                        </p>

                        <div className="grid grid-cols-2 gap-3">
                            <input
                                type="number"
                                inputMode="numeric"
                                min="0"
                                value={form.price_min_input}
                                onChange={(event) =>
                                    updateField("price_min_input", event.target.value)
                                }
                                placeholder="Min. 0"
                                className="input-cms"
                            />

                            <input
                                type="number"
                                inputMode="numeric"
                                min="0"
                                value={form.price_max_input}
                                onChange={(event) =>
                                    updateField("price_max_input", event.target.value)
                                }
                                placeholder="Max. 99999"
                                className="input-cms"
                            />
                        </div>

                        <p className="mt-2 text-xs font-bold text-neutral-500">
                            Isi angka saja. Contoh: 15000, bukan 15k.
                        </p>

                        <p className="mt-1 text-xs font-bold text-neutral-500">
                            Preview:{" "}
                            {formatPriceRange(form.price_min_input, form.price_max_input) ||
                                "Belum ada info"}
                        </p>
                    </div>

                    <div>
                        <p className="mb-2 block text-sm font-bold text-neutral-300">
                            Jam Buka
                        </p>

                        <div className="mb-3 flex items-center justify-between rounded-xl border border-[#444748]/40 bg-[#221F1D] px-3.5 py-3">
                            <div>
                                <p className="text-sm font-semibold text-[#E9E1DD]">Buka 24 Jam</p>
                                <p className="text-xs text-[#C4C7C8]">
                                    Nonaktifkan jika memiliki jam tutup
                                </p>
                            </div>

                            <button
                                type="button"
                                role="switch"
                                aria-checked={form.is_24_hours}
                                onClick={() => updateField("is_24_hours", !form.is_24_hours)}
                                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                                    form.is_24_hours ? "bg-[#B52701]" : "bg-[#383432]"
                                }`}
                            >
                                <span
                                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full shadow transition duration-200 ${
                                        form.is_24_hours
                                            ? "translate-x-5 bg-white"
                                            : "translate-x-0 bg-[#C4C7C8]"
                                    }`}
                                />
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <input
                                type="time"
                                value={form.open_time}
                                disabled={form.is_24_hours}
                                onChange={(event) =>
                                    updateField("open_time", event.target.value)
                                }
                                className="input-cms disabled:cursor-not-allowed disabled:opacity-40"
                            />

                            <input
                                type="time"
                                value={form.close_time}
                                disabled={form.is_24_hours}
                                onChange={(event) =>
                                    updateField("close_time", event.target.value)
                                }
                                className="input-cms disabled:cursor-not-allowed disabled:opacity-40"
                            />
                        </div>

                        <p className="mt-2 text-xs font-bold text-neutral-500">
                            Preview:{" "}
                            {formatOpeningHours(
                                form.open_time,
                                form.close_time,
                                form.is_24_hours
                            ) || "Belum ada info"}
                        </p>
                    </div>
                </div>
            </AdminPanel>

            <AdminPanel
                title="Media & Link"
                icon={<ImagePlus className="h-[18px] w-[18px]" />}
            >
                {uploadError ? (
                    <div className="rounded-2xl border border-red-400/20 bg-red-400/10 p-3.5 text-xs font-bold text-red-300 sm:text-sm">
                        {uploadError}
                    </div>
                ) : null}

                <AdminField label="Foto Utama (Upload atau URL)">
                    <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
                        <input
                            value={form.image_url}
                            onChange={(event) => updateField("image_url", event.target.value)}
                            placeholder="https://... atau klik Upload Foto"
                            className="input-cms"
                        />

                        <input
                            ref={mainFileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleMainFileChange}
                            className="hidden"
                        />

                        <button
                            type="button"
                            disabled={uploadingMain}
                            onClick={() => mainFileInputRef.current?.click()}
                            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-xs font-black text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
                        >
                            {uploadingMain ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    <span>Mengunggah...</span>
                                </>
                            ) : (
                                <>
                                    <Upload className="h-4 w-4" />
                                    <span>Upload Foto</span>
                                </>
                            )}
                        </button>
                    </div>

                    <div className="mt-3 overflow-hidden rounded-[22px] border border-white/10 bg-white/[0.03]">
                        {form.image_url.trim() ? (
                            <img
                                src={mainImagePreviewUrl}
                                alt="Preview image utama"
                                loading="lazy"
                                decoding="async"
                                className="h-48 w-full object-cover"
                                referrerPolicy="no-referrer"
                            />
                        ) : (
                            <div className="flex h-48 items-center justify-center px-5 text-center text-sm font-bold text-neutral-500">
                                Preview foto utama akan muncul di sini
                            </div>
                        )}
                    </div>

                    <p className="mt-2 text-xs font-bold text-neutral-500">
                        Foto otomatis dikompres ke WebP sebelum diunggah ke Cloudflare R2. Tetap
                        mendukung link Google Drive, Unsplash, Cloudinary, atau ImageKit.
                    </p>
                </AdminField>

                <div>
                    <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <p className="text-sm font-bold text-neutral-300">
                                Galeri Foto (Maks. 6 Foto)
                            </p>

                            <p className="mt-1 text-xs font-bold leading-5 text-neutral-500">
                                Bisa pilih hingga 6 foto sekaligus dari galeri HP/komputer atau isi
                                URL manual.
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <input
                                ref={galleryFileInputRef}
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleGalleryFilesChange}
                                className="hidden"
                            />

                            <button
                                type="button"
                                disabled={
                                    uploadingGallery ||
                                    form.photo_urls.filter((u) => u.trim()).length >= 6
                                }
                                onClick={() => galleryFileInputRef.current?.click()}
                                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-black text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {uploadingGallery ? (
                                    <>
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                        <span>Mengunggah{galleryProgress ? ` ${galleryProgress}` : "..."}</span>
                                    </>
                                ) : (
                                    <>
                                        <ImagePlus className="h-3.5 w-3.5" />
                                        <span>Upload Galeri</span>
                                    </>
                                )}
                            </button>

                            <span className="w-fit shrink-0 rounded-full border border-white/10 px-3 py-1.5 text-xs font-black text-neutral-400">
                                {form.photo_urls.filter((u) => u.trim()).length}/6
                            </span>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {form.photo_urls.map((url, index) => (
                            <div key={index} className="grid gap-2 sm:grid-cols-[1fr_auto]">
                                <input
                                    value={url}
                                    onChange={(event) => updatePhotoUrl(index, event.target.value)}
                                    placeholder={`URL Foto ${index + 1} (atau upload via tombol Upload Galeri)`}
                                    className="input-cms"
                                />

                                {form.photo_urls.length > 1 ? (
                                    <button
                                        type="button"
                                        onClick={() => removePhotoUrlField(index)}
                                        className="rounded-2xl border border-red-400/20 px-4 py-3 text-sm font-black text-red-300 transition hover:bg-red-400/10 sm:py-0"
                                    >
                                        Hapus
                                    </button>
                                ) : null}
                            </div>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={addPhotoUrlField}
                        disabled={form.photo_urls.length >= 6}
                        className="mt-4 w-full rounded-2xl border border-white/10 px-5 py-3 text-sm font-black text-white transition hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-40 sm:w-fit"
                    >
                        + Tambah Slot URL
                    </button>

                    <div className="mt-5 rounded-[22px] border border-white/10 bg-white/[0.03] p-4">
                        <div className="mb-3 flex items-center justify-between gap-3">
                            <div>
                                <p className="text-sm font-black text-white">Preview Gallery</p>

                                <p className="mt-1 text-xs font-bold text-neutral-500">
                                    Foto yang terisi akan muncul di bawah ini.
                                </p>
                            </div>

                            <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-black text-black">
                                {previewPhotoUrls.length} foto
                            </span>
                        </div>

                        {galleryPreviewUrls.length > 0 ? (
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {galleryPreviewUrls.map((url, index) => {
                                    const rawUrl = previewPhotoUrls[index];
                                    const isCurrentCover = form.image_url.trim() === rawUrl;

                                    return (
                                        <div
                                            key={`${rawUrl}-${index}`}
                                            className="overflow-hidden rounded-2xl border border-white/10 bg-neutral-900"
                                        >
                                            <img
                                                src={url}
                                                alt={`Preview gallery ${index + 1}`}
                                                loading="lazy"
                                                decoding="async"
                                                className="h-32 w-full object-cover"
                                                referrerPolicy="no-referrer"
                                            />

                                            <div className="flex items-center justify-between gap-2 px-3 py-2">
                                                <p className="truncate text-xs font-bold text-neutral-400">
                                                    Foto {index + 1}
                                                </p>

                                                <div className="flex items-center gap-1 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleMoveGalleryPhoto(index, -1)}
                                                        disabled={index === 0}
                                                        aria-label={`Geser Foto ${index + 1} ke atas`}
                                                        className="flex h-6 w-6 items-center justify-center rounded-md border border-white/10 bg-white/5 text-neutral-300 transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-30"
                                                    >
                                                        <ArrowUp className="h-3 w-3" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleMoveGalleryPhoto(index, 1)}
                                                        disabled={index === previewPhotoUrls.length - 1}
                                                        aria-label={`Geser Foto ${index + 1} ke bawah`}
                                                        className="flex h-6 w-6 items-center justify-center rounded-md border border-white/10 bg-white/5 text-neutral-300 transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-30"
                                                    >
                                                        <ArrowDown className="h-3 w-3" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleSetAsCover(rawUrl)}
                                                        disabled={isCurrentCover}
                                                        title={isCurrentCover ? "Sudah jadi cover utama" : "Jadikan foto cover utama"}
                                                        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold transition ${
                                                            isCurrentCover
                                                                ? "bg-emerald-500/20 text-emerald-300 cursor-default"
                                                                : "border border-white/15 bg-white/10 text-white hover:bg-white hover:text-black cursor-pointer"
                                                        }`}
                                                    >
                                                        <Star className={`h-2.5 w-2.5 ${isCurrentCover ? "fill-current" : ""}`} />
                                                        <span>{isCurrentCover ? "Cover" : "Jadikan Cover"}</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="flex h-32 items-center justify-center rounded-2xl border border-dashed border-white/10 px-5 text-center text-sm font-bold text-neutral-500">
                                Gallery preview akan muncul setelah URL foto diisi
                            </div>
                        )}
                    </div>
                </div>

                <AdminField label="Google Maps URL">
                    <input
                        value={form.google_maps_url}
                        onChange={(event) =>
                            updateField("google_maps_url", event.target.value)
                        }
                        placeholder="https://maps.google.com/..."
                        className="input-cms"
                    />
                </AdminField>

                <AdminField label="Instagram URL">
                    <input
                        value={form.instagram_url}
                        onChange={(event) =>
                            updateField("instagram_url", event.target.value)
                        }
                        placeholder="https://instagram.com/..."
                        className="input-cms"
                    />
                </AdminField>
            </AdminPanel>

            <AdminPanel
                title="Publish & Tags"
                icon={<SlidersHorizontal className="h-[18px] w-[18px]" />}
            >
                <div className="grid gap-3 md:grid-cols-2">
                    <div className="flex items-center justify-between rounded-xl border border-[#444748]/40 bg-[#221F1D] px-3.5 py-3">
                        <div className="pr-3">
                            <div className="flex items-center gap-2">
                                <p className="text-sm font-semibold text-[#E9E1DD]">Published</p>
                                {form.is_published ? (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-[#45DFA4]/30 bg-[#68FCBF]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#45DFA4]">
                                        <span className="h-1.5 w-1.5 rounded-full bg-[#45DFA4]" />
                                        LIVE
                                    </span>
                                ) : null}
                            </div>
                            <p className="mt-0.5 text-xs text-[#C4C7C8]">Tampilkan di website</p>
                        </div>

                        <button
                            type="button"
                            role="switch"
                            aria-checked={form.is_published}
                            onClick={() => updateField("is_published", !form.is_published)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                                form.is_published ? "bg-[#B52701]" : "bg-[#383432]"
                            }`}
                        >
                            <span
                                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full shadow transition duration-200 ${
                                    form.is_published
                                        ? "translate-x-5 bg-white"
                                        : "translate-x-0 bg-[#C4C7C8]"
                                }`}
                            />
                        </button>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-[#444748]/40 bg-[#221F1D] px-3.5 py-3">
                        <div className="pr-3">
                            <p className="text-sm font-semibold text-[#E9E1DD]">Featured</p>
                            <p className="mt-0.5 text-xs text-[#C4C7C8]">
                                Tampilkan di homepage
                            </p>
                        </div>

                        <button
                            type="button"
                            role="switch"
                            aria-checked={form.is_featured}
                            onClick={() => updateField("is_featured", !form.is_featured)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                                form.is_featured ? "bg-[#B52701]" : "bg-[#383432]"
                            }`}
                        >
                            <span
                                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full shadow transition duration-200 ${
                                    form.is_featured
                                        ? "translate-x-5 bg-white"
                                        : "translate-x-0 bg-[#C4C7C8]"
                                }`}
                            />
                        </button>
                    </div>
                </div>

                <div className="mt-6">
                    <h3 className="mb-4 font-black">Tags</h3>

                    {Object.keys(groupedTags).length === 0 ? (
                        <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-neutral-400">
                            Belum ada tags.
                        </p>
                    ) : (
                        <div className="space-y-5">
                            {sortTagGroups(Object.entries(groupedTags)).map(
                                ([type, tagList]) => (
                                    <div key={type}>
                                        <p className="mb-3 text-xs font-black uppercase tracking-[0.25em] text-neutral-500">
                                            {getTagTypeLabel(type)}
                                        </p>

                                        <div className="flex flex-wrap gap-2">
                                            {tagList.map((tag) => {
                                                const active = form.tag_ids.includes(tag.id);

                                                return (
                                                    <button
                                                        key={tag.id}
                                                        type="button"
                                                        onClick={() => toggleTag(tag.id)}
                                                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${active
                                                                ? "border-[#FFB4A3] bg-[#B52701]/30 text-[#FFB4A3]"
                                                                : "border-[#444748] bg-[#100E0C] text-[#C4C7C8] hover:bg-[#2D2927] hover:text-[#E9E1DD]"
                                                            }`}
                                                    >
                                                        {active ? <Check className="h-3.5 w-3.5" /> : null}
                                                        <span>{tag.name}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )
                            )}
                        </div>
                    )}
                </div>

                {message ? (
                    <div className="mt-6 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm font-bold text-emerald-300">
                        {message}
                    </div>
                ) : null}

                {errorMessage ? (
                    <div className="mt-6 rounded-2xl border border-red-400/20 bg-red-400/10 p-4 text-sm font-bold text-red-300">
                        {errorMessage}
                    </div>
                ) : null}

                <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto] xl:hidden">
                    <button
                        type="submit"
                        disabled={loadingSubmit}
                        className="rounded-2xl bg-white px-5 py-4 text-sm font-black text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loadingSubmit
                            ? "Menyimpan..."
                            : isEditMode
                                ? "Update Tempat"
                                : "Simpan Tempat"}
                    </button>

                    {isEditMode ? (
                        <button
                            type="button"
                            onClick={onResetForm}
                            className="rounded-2xl border border-white/10 px-5 py-4 text-sm font-black text-white transition hover:bg-white/10"
                        >
                            Batal Edit
                        </button>
                    ) : null}
                </div>
            </AdminPanel>
                </div>
            </div>

            {/* Desktop Sticky Bottom Action Bar matching Stitch HTML */}
            <div className="sticky bottom-0 z-20 -mx-8 mt-6 hidden border-t border-[#444748]/40 bg-[#1E1B19]/95 px-8 py-4 backdrop-blur-md xl:block">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-xs text-[#C4C7C8]">
                        <Info className="h-4 w-4 text-[#FFB4A3]" />
                        <span>
                            {isEditMode
                                ? `Sedang mengedit "${form.name.trim() || "Tempat"}".`
                                : "Perubahan belum disimpan ke direktori."}
                        </span>
                    </div>

                    {isEditMode ? (
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={onResetForm}
                                className="rounded-lg border border-[#444748]/60 bg-transparent px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2D2927] focus:outline-none focus:ring-2 focus:ring-[#FFB4A3]"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                form="edit-venue-form"
                                disabled={loadingSubmit}
                                className="rounded-lg bg-white px-5 py-2.5 text-xs font-semibold text-[#2F3131] transition-colors hover:bg-white/90 focus:outline-none focus:ring-2 focus:ring-[#FFB4A3] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loadingSubmit ? "Menyimpan..." : "Simpan Perubahan"}
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                disabled={loadingSubmit}
                                onClick={() => onQuickSave?.(false)}
                                className="rounded-lg border border-[#444748]/60 bg-transparent px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2D2927] focus:outline-none focus:ring-2 focus:ring-[#FFB4A3] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loadingSubmit ? "Menyimpan..." : "Simpan Draft"}
                            </button>
                            <button
                                type="button"
                                disabled={loadingSubmit}
                                onClick={() => onQuickSave?.(true)}
                                className="rounded-lg bg-white px-5 py-2.5 text-xs font-semibold text-[#2F3131] transition-colors hover:bg-white/90 focus:outline-none focus:ring-2 focus:ring-[#FFB4A3] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loadingSubmit ? "Menyimpan..." : "Publish"}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Mobile Sticky Save Bar */}
            <footer className="fixed inset-x-0 bottom-0 z-50 border-t border-[#444748]/40 bg-[#221F1D]/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] backdrop-blur-md xl:hidden">
                <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
                    <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#FFB4A3]">
                            {isEditMode ? "MODE EDIT" : "INPUT BARU"}
                        </p>
                        <p className="truncate text-sm font-semibold text-[#E9E1DD]">
                            {isEditMode
                                ? form.name.trim() || "Belum ada nama"
                                : `Status: ${form.is_published ? "Live" : "Draft"}`}
                        </p>
                    </div>

                    {isEditMode ? (
                        <div className="flex shrink-0 items-center gap-2">
                            <button
                                type="button"
                                onClick={onResetForm}
                                className="rounded-lg border border-[#444748]/60 px-4 py-2.5 text-xs font-semibold text-[#E9E1DD] transition-all hover:bg-[#2D2927] active:scale-95"
                            >
                                Batal
                            </button>

                            <button
                                type="submit"
                                form="edit-venue-form"
                                disabled={loadingSubmit}
                                className="rounded-lg bg-white px-5 py-2.5 text-xs font-semibold text-[#2F3131] transition-all hover:bg-white/90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loadingSubmit ? "Menyimpan..." : "Simpan"}
                            </button>
                        </div>
                    ) : (
                        <div className="flex shrink-0 items-center gap-2">
                            <button
                                type="button"
                                disabled={loadingSubmit}
                                onClick={() => onQuickSave?.(false)}
                                className="rounded-lg border border-[#444748] bg-transparent px-3.5 py-2 text-xs font-semibold text-[#E9E1DD] transition-all hover:bg-[#2D2927] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loadingSubmit ? "..." : "Simpan Draft"}
                            </button>

                            <button
                                type="button"
                                disabled={loadingSubmit}
                                onClick={() => onQuickSave?.(true)}
                                className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#2F3131] transition-all hover:bg-white/90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loadingSubmit ? "..." : "Publish"}
                            </button>
                        </div>
                    )}
                </div>
            </footer>
        </form>
    );
}