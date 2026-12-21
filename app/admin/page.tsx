"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Toaster, toast } from "sonner";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
    ArrowLeft,
    Coffee,
    ExternalLink,
    List,
    LogOut,
    Mail,
    PlusCircle,
    Search,
    Server,
    ShieldCheck,
    Store,
    User,
} from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import {
    PlaceListPanel,
    type PlaceSortOption,
    type PlaceStatusFilter,
} from "@/components/admin/PlaceListPanel";

const DesktopPlaceTable = dynamic(
    () => import("@/components/admin/DesktopPlaceTable").then((mod) => mod.DesktopPlaceTable),
    {
        ssr: false,
        loading: () => (
            <div className="rounded-2xl border border-[#444748]/40 bg-[#1E1B19] p-6 text-sm text-[#9C948E]">
                Memuat tabel tempat...
            </div>
        ),
    }
);

const PlaceForm = dynamic(
    () => import("@/components/admin/PlaceForm").then((mod) => mod.PlaceForm),
    {
        ssr: false,
        loading: () => (
            <div className="rounded-2xl border border-[#444748]/40 bg-[#1E1B19] p-6 text-sm text-[#9C948E]">
                Memuat form editor...
            </div>
        ),
    }
);

const ADMIN_DRAFT_STORAGE_KEY = "saranwak_admin_new_draft_v1";
import type {
    AdminPlace,
    AdminTab,
    Category,
    Characteristic,
    FormState,
    Tag,
} from "@/types/admin";

import {
    formatOpeningHours,
    formatPriceRange,
    generateSlug,
    getCategoryName,
    getCleanCharacteristics,
    getInvalidGalleryImageUrls,
    initialAdminForm,
    isValidGoogleMapsUrl,
    isValidImageUrl,
    isValidInstagramUrl,
    validatePlaceP0,
    normalizeCharacteristics,
    parseOpeningHours,
    parsePriceRange,
} from "@/lib/admin-utils";

type AdminPlacesResponse = {
    success?: boolean;
    message?: string;
    categories?: Category[];
    tags?: Tag[];
    places?: AdminPlace[];
};

type AdminMutationResponse = {
    success?: boolean;
    message?: string;
};

async function parseAdminPlacesResponse(
    response: Response
): Promise<AdminPlacesResponse> {
    try {
        return (await response.json()) as AdminPlacesResponse;
    } catch {
        return {
            success: false,
            message: "Response CMS tidak valid.",
        };
    }
}

async function parseAdminMutationResponse(
    response: Response
): Promise<AdminMutationResponse> {
    try {
        return (await response.json()) as AdminMutationResponse;
    } catch {
        return {
            success: false,
            message: "Response CMS tidak valid.",
        };
    }
}

export default function AdminPage() {
    const router = useRouter();

    const [form, setForm] = useState<FormState>(initialAdminForm);
    const [categories, setCategories] = useState<Category[]>([]);
    const [tags, setTags] = useState<Tag[]>([]);
    const [places, setPlaces] = useState<AdminPlace[]>([]);

    const [loadingMeta, setLoadingMeta] = useState(true);
    const [loadingSubmit, setLoadingSubmit] = useState(false);
    const [loadingDeleteId, setLoadingDeleteId] = useState("");
    const [loadingToggleId, setLoadingToggleId] = useState("");
    const [deleteTarget, setDeleteTarget] = useState<AdminPlace | null>(null);

    const [message, setMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);

    const [activeTab, setActiveTab] = useState<AdminTab>("places");
    const [mobileSection, setMobileSection] = useState<"list" | "form" | "profile">("list");

    const [placeSearch, setPlaceSearch] = useState("");
    const [placeStatusFilter, setPlaceStatusFilter] =
        useState<PlaceStatusFilter>("all");
    const [placeSort, setPlaceSort] = useState<PlaceSortOption>("newest");

    const isEditMode = Boolean(form.id);
    const cleanCharacteristics = getCleanCharacteristics(form.characteristics);
    const draftRestoredRef = useRef(false);

    // Restore unsaved new-place draft from localStorage on mount
    useEffect(() => {
        if (draftRestoredRef.current || typeof window === "undefined") return;
        draftRestoredRef.current = true;
        try {
            const raw = localStorage.getItem(ADMIN_DRAFT_STORAGE_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw) as Partial<FormState> | null;
            if (
                parsed &&
                !parsed.id &&
                (parsed.name?.trim() || parsed.description?.trim() || parsed.image_url?.trim())
            ) {
                setForm((prev) => ({ ...prev, ...parsed }));
                toast.info("Draft form terakhir dipulihkan.");
            }
        } catch {
            // Ignore malformed draft
        }
    }, []);

    // Autosave new-place draft to localStorage
    useEffect(() => {
        if (typeof window === "undefined" || isEditMode) return;
        const hasContent = Boolean(
            form.name.trim() ||
                form.description.trim() ||
                form.image_url.trim() ||
                form.address.trim()
        );
        if (!hasContent) return;

        const timer = setTimeout(() => {
            try {
                localStorage.setItem(ADMIN_DRAFT_STORAGE_KEY, JSON.stringify(form));
            } catch {
                // Ignore storage quota errors
            }
        }, 400);

        return () => clearTimeout(timer);
    }, [form, isEditMode]);

    // Warn before accidental page reload/close while form has unsaved content
    useEffect(() => {
        if (typeof window === "undefined" || mobileSection !== "form") return;
        const hasUnsaved =
            isEditMode ||
            Boolean(
                form.name.trim() ||
                    form.description.trim() ||
                    form.image_url.trim() ||
                    form.address.trim()
            );
        if (!hasUnsaved) return;

        const handleBeforeUnload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = "";
        };

        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [mobileSection, isEditMode, form.name, form.description, form.image_url, form.address]);

    const groupedTags = useMemo(() => {
        return tags.reduce<Record<string, Tag[]>>((result, tag) => {
            const type = tag.type || "general";

            if (!result[type]) {
                result[type] = [];
            }

            result[type].push(tag);

            return result;
        }, {});
    }, [tags]);

    const placeSummary = useMemo(() => {
        const live = places.filter((place) => place.is_published).length;
        const draft = places.filter((place) => !place.is_published).length;
        const featured = places.filter((place) => place.is_featured).length;

        return {
            total: places.length,
            live,
            draft,
            featured,
        };
    }, [places]);

    const filteredPlaces = useMemo(() => {
        const keyword = placeSearch.toLowerCase().trim();

        return places
            .filter((place) => {
                if (!keyword) return true;

                const searchableText = [
                    place.name,
                    place.slug,
                    place.area,
                    place.city,
                    place.price_range,
                    getCategoryName(place.categories),
                ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();

                return searchableText.includes(keyword);
            })
            .filter((place) => {
                if (placeStatusFilter === "all") return true;
                if (placeStatusFilter === "live") return place.is_published;
                if (placeStatusFilter === "draft") return !place.is_published;
                if (placeStatusFilter === "featured") return place.is_featured;

                return true;
            })
            .slice()
            .sort((a, b) => {
                if (placeSort === "name_asc") {
                    return a.name.localeCompare(b.name);
                }

                if (placeSort === "featured_first") {
                    return Number(b.is_featured) - Number(a.is_featured);
                }

                if (placeSort === "draft_first") {
                    return Number(a.is_published) - Number(b.is_published);
                }

                return (
                    new Date(b.created_at ?? 0).getTime() -
                    new Date(a.created_at ?? 0).getTime()
                );
            });
    }, [places, placeSearch, placeStatusFilter, placeSort]);

    async function loadMeta() {
        try {
            setLoadingMeta(true);

            const response = await fetch("/api/admin/places", {
                cache: "no-store",
            });

            const result = await parseAdminPlacesResponse(response);

            if (!response.ok) {
                if (response.status === 401) {
                    router.push("/admin/login");
                    return;
                }
                throw new Error(result.message || "Gagal mengambil data CMS.");
            }

            const loadedCategories = result.categories ?? [];
            const loadedTags = result.tags ?? [];
            const loadedPlaces = result.places ?? [];

            setCategories(loadedCategories);
            setTags(loadedTags);
            setPlaces(loadedPlaces);

            if (!form.category_id && loadedCategories.length > 0) {
                setForm((prev) => ({
                    ...prev,
                    category_id: loadedCategories[0].id,
                }));
            }
        } catch (error) {
            setErrorMessage(
                error instanceof Error ? error.message : "Gagal mengambil data CMS."
            );
        } finally {
            setLoadingMeta(false);
        }
    }

    useEffect(() => {
        loadMeta();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
        setForm((prev) => {
            const nextForm = {
                ...prev,
                [key]: value,
            };

            if (key === "slug") {
                setIsSlugManuallyEdited(true);

                return {
                    ...nextForm,
                    slug: generateSlug(String(value)),
                };
            }

            if (key === "name" && !isSlugManuallyEdited) {
                return {
                    ...nextForm,
                    slug: generateSlug(String(value)),
                };
            }

            return nextForm;
        });
    }

    function toggleTag(tagId: string) {
        const clickedTag = tags.find((t) => t.id === tagId);
        const oppositeSlug =
            clickedTag?.slug === "tenang"
                ? "rame"
                : clickedTag?.slug === "rame"
                    ? "tenang"
                    : null;
        const oppositeTag = oppositeSlug
            ? tags.find((t) => t.slug === oppositeSlug)
            : null;

        setForm((prev) => {
            const isSelected = prev.tag_ids.includes(tagId);

            if (isSelected) {
                return {
                    ...prev,
                    tag_ids: prev.tag_ids.filter((id) => id !== tagId),
                };
            }

            const nextIds = oppositeTag
                ? prev.tag_ids.filter((id) => id !== oppositeTag.id)
                : prev.tag_ids;

            return {
                ...prev,
                tag_ids: [...nextIds, tagId],
            };
        });

        if (oppositeTag && !form.tag_ids.includes(tagId) && form.tag_ids.includes(oppositeTag.id)) {
            toast.info(`Tag "${clickedTag?.name}" dan "${oppositeTag.name}" saling eksklusif — "${oppositeTag.name}" otomatis dilepas.`);
        }
    }

    function updatePhotoUrl(index: number, value: string) {
        setForm((prev) => ({
            ...prev,
            photo_urls: prev.photo_urls.map((url, urlIndex) =>
                urlIndex === index ? value : url
            ),
        }));
    }

    function addPhotoUrlField() {
        setForm((prev) => {
            if (prev.photo_urls.length >= 6) return prev;

            return {
                ...prev,
                photo_urls: [...prev.photo_urls, ""],
            };
        });
    }

    function removePhotoUrlField(index: number) {
        setForm((prev) => {
            const nextPhotoUrls = prev.photo_urls.filter(
                (_, urlIndex) => urlIndex !== index
            );

            return {
                ...prev,
                photo_urls: nextPhotoUrls.length > 0 ? nextPhotoUrls : [""],
            };
        });
    }

    function updateCharacteristic(
        index: number,
        key: keyof Characteristic,
        value: string
    ) {
        setForm((prev) => ({
            ...prev,
            characteristics: prev.characteristics.map((item, itemIndex) =>
                itemIndex === index
                    ? {
                        ...item,
                        [key]: value,
                    }
                    : item
            ),
        }));
    }

    function addCharacteristicField() {
        setForm((prev) => {
            if (prev.characteristics.length >= 20) return prev;

            return {
                ...prev,
                characteristics: [
                    ...prev.characteristics,
                    {
                        title: "",
                        description: "",
                    },
                ],
            };
        });
    }

    function removeCharacteristicField(index: number) {
        setForm((prev) => {
            const nextCharacteristics = prev.characteristics.filter(
                (_, itemIndex) => itemIndex !== index
            );

            return {
                ...prev,
                characteristics:
                    nextCharacteristics.length > 0
                        ? nextCharacteristics
                        : [
                            {
                                title: "",
                                description: "",
                            },
                        ],
            };
        });
    }

    function populateFormFromPlace(place: AdminPlace, duplicate = false) {
        setMessage("");
        setErrorMessage("");
        setActiveTab("places");
        setIsSlugManuallyEdited(!duplicate);

        const tagIds =
            place.place_tags
                ?.map((item) => item.tag_id)
                .filter((value): value is string => Boolean(value)) ?? [];

        const parsedPriceFromRange = parsePriceRange(place.price_range);

        const parsedPrice = {
            min:
                typeof place.price_min === "number"
                    ? String(place.price_min)
                    : parsedPriceFromRange.min,
            max:
                typeof place.price_max === "number"
                    ? String(place.price_max)
                    : parsedPriceFromRange.max,
        };

        const parsedHours = parseOpeningHours(place.opening_hours);

        const photoUrls =
            place.place_photos
                ?.slice()
                .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
                .map((photo) => photo.image_url)
                .filter(Boolean) ?? [];

        const normalizedPhotoUrls =
            photoUrls.length > 0 ? photoUrls.slice(0, 6) : [""];

        const baseName = place.name ?? "";
        const baseSlug = place.slug ?? "";

        setForm({
            id: duplicate ? "" : place.id,
            name: duplicate ? `${baseName} (Copy)` : baseName,
            slug: duplicate ? `${baseSlug}-copy` : baseSlug,
            category_id: place.category_id ?? categories[0]?.id ?? "",
            description: place.description ?? "",
            characteristics: normalizeCharacteristics(place.characteristics),
            address: place.address ?? "",
            area: place.area ?? "",
            city: place.city ?? "Padang",
            image_url: place.image_url ?? "",
            google_maps_url: place.google_maps_url ?? "",
            instagram_url: place.instagram_url ?? "",
            price_range: place.price_range ?? "",
            price_min_input: parsedPrice.min,
            price_max_input: parsedPrice.max,
            opening_hours: place.opening_hours ?? "",
            open_time: parsedHours.open,
            close_time: parsedHours.close,
            is_24_hours: parsedHours.is24Hours,
            photo_urls: normalizedPhotoUrls,
            is_featured: duplicate ? false : Boolean(place.is_featured),
            is_published: duplicate ? false : Boolean(place.is_published),
            tag_ids: tagIds,
        });

        setMobileSection("form");

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    }

    function handleEdit(place: AdminPlace) {
        populateFormFromPlace(place, false);
    }

    function handleDuplicate(place: AdminPlace) {
        populateFormFromPlace(place, true);
        toast.info(`"${place.name}" diduplikasi sebagai draft baru.`);
    }

    async function handleQuickToggle(
        place: AdminPlace,
        field: "is_published" | "is_featured"
    ) {
        if (loadingToggleId) return;

        const nextValue = !place[field];

        try {
            setLoadingToggleId(place.id);

            const response = await fetch("/api/admin/places", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    id: place.id,
                    quick_toggle: true,
                    [field]: nextValue,
                }),
            });

            const result = await parseAdminMutationResponse(response);

            if (!response.ok) {
                throw new Error(result.message || "Gagal mengubah status tempat.");
            }

            const label =
                field === "is_published"
                    ? nextValue
                        ? "LIVE"
                        : "DRAFT"
                    : nextValue
                        ? "Featured"
                        : "Unfeatured";

            toast.success(`${place.name} sekarang ${label}.`);
            await loadMeta();
            router.refresh();
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Gagal mengubah status tempat."
            );
        } finally {
            setLoadingToggleId("");
        }
    }

    function handleCreateNewMobile() {
        resetForm();
        setMobileSection("form");
        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    }

    function resetForm() {
        setForm({
            ...initialAdminForm,
            category_id: categories[0]?.id ?? "",
        });

        if (typeof window !== "undefined") {
            localStorage.removeItem(ADMIN_DRAFT_STORAGE_KEY);
        }

        setIsSlugManuallyEdited(false);
        setMessage("");
        setErrorMessage("");
    }

    async function handleLogout() {
        await fetch("/api/admin/logout", {
            method: "POST",
        });

        router.push("/admin/login");
        router.refresh();
    }

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        await savePlace();
    }

    async function savePlace(publishOverride?: boolean) {

        setMessage("");
        setErrorMessage("");

        if (!form.name.trim()) {
            setErrorMessage("Nama tempat wajib diisi.");
            return;
        }

        if (!form.category_id) {
            setErrorMessage("Kategori wajib dipilih.");
            return;
        }

        const priceMin = form.price_min_input ? Number(form.price_min_input) : null;
        const priceMax = form.price_max_input ? Number(form.price_max_input) : null;

        if (priceMin !== null && Number.isNaN(priceMin)) {
            setErrorMessage("Harga minimum harus berupa angka.");
            return;
        }

        if (priceMax !== null && Number.isNaN(priceMax)) {
            setErrorMessage("Harga maksimum harus berupa angka.");
            return;
        }

        if (priceMin !== null && priceMax !== null && priceMin > priceMax) {
            setErrorMessage("Harga minimum tidak boleh lebih besar dari harga maksimum.");
            return;
        }

        if (!isValidImageUrl(form.image_url)) {
            setErrorMessage(
                "Image URL tidak valid. Gunakan link gambar langsung, Unsplash, Google Drive public, Cloudinary, ImageKit, atau Supabase Storage."
            );
            return;
        }

        if (!isValidGoogleMapsUrl(form.google_maps_url)) {
            setErrorMessage(
                "Google Maps URL tidak valid. Gunakan link dari Google Maps, maps.google.com, atau maps.app.goo.gl."
            );
            return;
        }

        if (!isValidInstagramUrl(form.instagram_url)) {
            setErrorMessage("Instagram URL tidak valid. Gunakan link dari instagram.com.");
            return;
        }

        const effectivePublished =
            typeof publishOverride === "boolean" ? publishOverride : form.is_published;
        const p0Error = validatePlaceP0(form, tags, effectivePublished);
        if (p0Error) {
            setErrorMessage(p0Error);
            return;
        }

        const invalidGalleryUrls = getInvalidGalleryImageUrls(form.photo_urls);

        if (invalidGalleryUrls.length > 0) {
            setErrorMessage(`Ada URL gallery yang tidak valid: ${invalidGalleryUrls[0]}`);
            return;
        }

        const formattedPriceRange = formatPriceRange(
            form.price_min_input,
            form.price_max_input
        );

        const formattedOpeningHours = formatOpeningHours(
            form.open_time,
            form.close_time,
            form.is_24_hours
        );

        const photoUrls = form.photo_urls
            .map((url) => url.trim())
            .filter(Boolean)
            .slice(0, 6);

        try {
            setLoadingSubmit(true);

            const response = await fetch("/api/admin/places", {
                method: isEditMode ? "PATCH" : "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    id: form.id,
                    name: form.name,
                    slug: form.slug || generateSlug(form.name),
                    category_id: form.category_id,
                    description: form.description,
                    characteristics: cleanCharacteristics,
                    address: form.address,
                    area: form.area,
                    city: form.city,
                    image_url: form.image_url.trim(),
                    google_maps_url: form.google_maps_url.trim(),
                    instagram_url: form.instagram_url.trim(),
                    price_range: formattedPriceRange,
                    price_min: priceMin,
                    price_max: priceMax,
                    opening_hours: formattedOpeningHours,
                    is_featured: form.is_featured,
                    is_published:
                        typeof publishOverride === "boolean"
                            ? publishOverride
                            : form.is_published,
                    tag_ids: form.tag_ids,
                    photo_urls: photoUrls,
                }),
            });

            const result = await parseAdminMutationResponse(response);

            if (!response.ok) {
                throw new Error(result.message || "Gagal menyimpan tempat.");
            }

            const savedSlug = (form.slug || generateSlug(form.name)).trim();
            const successMsg = result.message || "Data berhasil disimpan.";
            setMessage(successMsg);
            toast.success(
                successMsg,
                savedSlug
                    ? {
                          action: {
                              label: "Lihat di Web",
                              onClick: () =>
                                  window.open(`/places/${savedSlug}`, "_blank", "noopener,noreferrer"),
                          },
                      }
                    : undefined
            );

            if (typeof window !== "undefined") {
                localStorage.removeItem(ADMIN_DRAFT_STORAGE_KEY);
            }

            setForm((prev) => ({
                ...initialAdminForm,
                category_id: prev.category_id || categories[0]?.id || "",
            }));

            setIsSlugManuallyEdited(false);
            setMobileSection("list");
            if (typeof window !== "undefined") {
                window.scrollTo({ top: 0, behavior: "smooth" });
            }

            await loadMeta();
            router.refresh();
        } catch (error) {
            const errMsg =
                error instanceof Error ? error.message : "Gagal menyimpan tempat.";
            setErrorMessage(errMsg);
            toast.error(errMsg);
        } finally {
            setLoadingSubmit(false);
        }
    }

    function handleDelete(place: AdminPlace) {
        setMessage("");
        setErrorMessage("");
        setDeleteTarget(place);
    }

    async function confirmDelete() {
        const place = deleteTarget;
        if (!place) return;

        try {
            setLoadingDeleteId(place.id);

            const response = await fetch(`/api/admin/places?id=${place.id}`, {
                method: "DELETE",
            });

            const result = await parseAdminMutationResponse(response);

            if (!response.ok) {
                throw new Error(result.message || "Gagal menghapus tempat.");
            }

            const successMsg = result.message || `"${place.name}" berhasil dihapus.`;
            setMessage(successMsg);
            toast.success(successMsg);

            if (form.id === place.id) {
                resetForm();
            }

            setDeleteTarget(null);
            await loadMeta();
            router.refresh();
        } catch (error) {
            const errMsg =
                error instanceof Error ? error.message : "Gagal menghapus tempat.";
            setErrorMessage(errMsg);
            toast.error(errMsg);
        } finally {
            setLoadingDeleteId("");
        }
    }

    return (
        <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#161311] text-[#E9E1DD] xl:flex">
            {/* Desktop Persistent Left Rail (SideNavBar) matching Stitch Desktop HTML */}
            <aside className="fixed top-0 left-0 z-40 hidden h-screen w-60 flex-col justify-between border-r border-[#444748] bg-[#1E1B19] p-4 xl:flex">
                <div className="flex flex-col gap-6">
                    {/* Brand Header */}
                    <div className="flex items-center gap-3 px-2 py-2">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#444748] bg-[#2D2927]">
                            <Coffee className="h-4 w-4 text-[#FFB4A3]" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-base font-bold leading-tight text-[#E9E1DD]">
                                Saranwak CMS
                            </span>
                            <span className="text-xs text-[#C4C7C8]">Curator Admin</span>
                        </div>
                    </div>

                    {/* Navigation Tabs */}
                    <nav aria-label="Primary Navigation" className="flex flex-col gap-1">
                        <button
                            type="button"
                            onClick={() => {
                                setMobileSection("list");
                                window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className={`flex items-center gap-3 rounded-lg py-2.5 pl-3 pr-3 text-left text-xs font-semibold transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#FFB4A3] ${
                                mobileSection === "list"
                                    ? "border-l-2 border-[#FFB4A3] bg-[#221F1D] text-white"
                                    : "text-[#C4C7C8] hover:bg-[#2D2927] hover:text-[#E9E1DD]"
                            }`}
                        >
                            <Coffee className="h-4 w-4" />
                            <span>Daftar</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleCreateNewMobile}
                            className={`flex items-center gap-3 rounded-lg py-2.5 pl-3 pr-3 text-left text-xs font-semibold transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#FFB4A3] ${
                                mobileSection === "form"
                                    ? "border-l-2 border-[#FFB4A3] bg-[#221F1D] text-white"
                                    : "text-[#C4C7C8] hover:bg-[#2D2927] hover:text-[#E9E1DD]"
                            }`}
                        >
                            <PlusCircle className="h-4 w-4" />
                            <span>Tambah</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setMobileSection("profile");
                                window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className={`flex items-center gap-3 rounded-lg py-2.5 pl-3 pr-3 text-left text-xs font-semibold transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#FFB4A3] ${
                                mobileSection === "profile"
                                    ? "border-l-2 border-[#FFB4A3] bg-[#221F1D] text-white"
                                    : "text-[#C4C7C8] hover:bg-[#2D2927] hover:text-[#E9E1DD]"
                            }`}
                        >
                            <User className="h-4 w-4" />
                            <span>Profil</span>
                        </button>
                    </nav>
                </div>

                {/* Footer Logout */}
                <div className="border-t border-[#444748] pt-4">
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-lg py-2.5 pl-3 pr-3 text-left text-xs font-semibold text-[#C4C7C8] transition-colors duration-150 hover:bg-[#2D2927] hover:text-[#FFB4AB] focus:outline-none focus:ring-2 focus:ring-[#FFB4AB]"
                    >
                        <LogOut className="h-4 w-4" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Workspace Wrapper */}
            <div className="flex min-h-screen w-full min-w-0 flex-1 flex-col bg-[#161311] xl:ml-60">
                {/* Desktop TopNavBar */}
                {mobileSection === "form" && isEditMode ? (
                    <header className="sticky top-0 z-30 hidden w-full items-center justify-between border-b border-[#444748]/50 bg-[#161311]/95 px-8 py-4 backdrop-blur-md xl:flex">
                        <div className="flex items-center gap-4">
                            <button
                                type="button"
                                onClick={() => setMobileSection("list")}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#444748] bg-[#1E1B19] px-3 py-1.5 text-xs font-semibold text-[#E9E1DD] transition-colors duration-150 hover:bg-[#2D2927] focus:outline-none focus:ring-2 focus:ring-[#FFB4A3]"
                            >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                <span>Kembali</span>
                            </button>
                            <h1 className="text-2xl font-semibold tracking-tight text-[#E9E1DD]">
                                Update Data Tempat
                            </h1>
                        </div>

                        <div className="flex items-center gap-3">
                            {form.slug ? (
                                <a
                                    href={`/places/${form.slug}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#444748] bg-[#1E1B19] px-3 py-1.5 text-xs font-semibold text-[#FFB4A3] transition-colors hover:bg-[#2D2927]"
                                >
                                    <span>Lihat Halaman</span>
                                    <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                            ) : null}

                            <div className="inline-flex items-center gap-2 rounded-full border border-[#444748] bg-[#221F1D] px-3 py-1.5 text-xs font-semibold text-[#C4C7C8]">
                                <span className="h-2 w-2 rounded-full bg-[#FFB4A3]" />
                                <span>
                                    Mode edit:{" "}
                                    <strong className="font-semibold text-[#E9E1DD]">
                                        {form.name.trim() || "Tempat"}
                                    </strong>
                                </span>
                            </div>
                        </div>
                    </header>
                ) : (
                    <header className="sticky top-0 z-30 hidden w-full items-center justify-between border-b border-[#444748] bg-[#161311] px-8 py-4 xl:flex">
                        <div className="flex items-center gap-3">
                            <span className="text-xl font-semibold text-[#E9E1DD]">
                                Saranwak CMS
                            </span>
                            <span className="text-xs text-[#C4C7C8]">/</span>
                            <span className="text-xs font-semibold text-[#C4C7C8]">
                                {mobileSection === "list"
                                    ? "Directory"
                                    : mobileSection === "form"
                                        ? "Input Data Tempat"
                                        : "Profil Admin"}
                            </span>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="relative w-64">
                                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#C4C7C8]" />
                                <input
                                    type="text"
                                    value={placeSearch}
                                    onChange={(event) => {
                                        setPlaceSearch(event.target.value);
                                        if (mobileSection !== "list") {
                                            setMobileSection("list");
                                        }
                                    }}
                                    placeholder="Quick jump..."
                                    className="w-full rounded-lg border border-[#444748] bg-[#100E0C] py-1.5 pl-9 pr-3 text-xs text-[#E9E1DD] placeholder:text-[#C4C7C8] transition-colors focus:border-[#FFB4A3] focus:outline-none focus:ring-1 focus:ring-[#FFB4A3]"
                                />
                            </div>

                            <button
                                type="button"
                                onClick={handleCreateNewMobile}
                                className="inline-flex items-center gap-1 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#2F3131] transition-colors duration-150 hover:bg-[#E2E2E2] focus:outline-none focus:ring-2 focus:ring-[#FFB4A3]"
                            >
                                <span>+ Add Venue</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setMobileSection("profile")}
                                title="Profil Admin"
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#444748] bg-[#B52701] text-sm font-bold text-[#FFCDC2] transition-transform hover:scale-105"
                            >
                                A
                            </button>
                        </div>
                    </header>
                )}

                {/* Mobile TopAppBar */}
                <AdminHeader
                    activeTab={activeTab}
                    isEditMode={isEditMode}
                    showMobileBack={mobileSection === "form"}
                    customMobileTitle={mobileSection === "profile" ? "Profil" : undefined}
                    onMobileBack={() => setMobileSection("list")}
                    onLogout={handleLogout}
                />

                <main className="mx-auto w-full min-w-0 max-w-md flex-1 px-4 pt-4 pb-28 sm:px-5 xl:max-w-7xl xl:px-8 xl:py-8">
                    {loadingMeta ? (
                        <div className="rounded-2xl border border-[#444748]/40 bg-[#1E1B19] p-6 text-sm text-[#C4C7C8] sm:rounded-[28px] sm:p-8">
                            Loading CMS...
                        </div>
                    ) : (
                        <>
                            {/* LIST VIEW: Mobile Card List (< xl) + Desktop Data Table (xl+) */}
                            {mobileSection === "list" ? (
                                <div className="w-full min-w-0">
                                    <div className="xl:hidden">
                                        <PlaceListPanel
                                            places={places}
                                            filteredPlaces={filteredPlaces}
                                            selectedPlaceId={form.id}
                                            placeSummary={placeSummary}
                                            placeSearch={placeSearch}
                                            placeStatusFilter={placeStatusFilter}
                                            placeSort={placeSort}
                                            loadingDeleteId={loadingDeleteId}
                                            onRefresh={loadMeta}
                                            onEdit={handleEdit}
                                            onDelete={handleDelete}
                                            onCreateNew={handleCreateNewMobile}
                                            onSearchChange={setPlaceSearch}
                                            onStatusFilterChange={setPlaceStatusFilter}
                                            onSortChange={setPlaceSort}
                                            onResetFilter={() => {
                                                setPlaceSearch("");
                                                setPlaceStatusFilter("all");
                                                setPlaceSort("newest");
                                            }}
                                        />
                                    </div>

                                    <div className="hidden xl:block">
                                        <DesktopPlaceTable
                                            places={places}
                                            filteredPlaces={filteredPlaces}
                                            selectedPlaceId={form.id}
                                            placeSummary={placeSummary}
                                            placeSearch={placeSearch}
                                            placeStatusFilter={placeStatusFilter}
                                            placeSort={placeSort}
                                            loadingDeleteId={loadingDeleteId}
                                            loadingToggleId={loadingToggleId}
                                            onRefresh={loadMeta}
                                            onEdit={handleEdit}
                                            onDuplicate={handleDuplicate}
                                            onToggleStatus={handleQuickToggle}
                                            onDelete={handleDelete}
                                            onSearchChange={setPlaceSearch}
                                            onStatusFilterChange={setPlaceStatusFilter}
                                            onSortChange={setPlaceSort}
                                            onResetFilter={() => {
                                                setPlaceSearch("");
                                                setPlaceStatusFilter("all");
                                                setPlaceSort("newest");
                                            }}
                                        />
                                    </div>
                                </div>
                            ) : null}

                            {/* FORM VIEW (Add / Edit) */}
                            {mobileSection === "form" ? (
                                <div className="w-full min-w-0 space-y-5 sm:space-y-6">
                                    {!isEditMode ? (
                                        <div className="hidden items-center justify-between xl:flex">
                                            <button
                                                type="button"
                                                onClick={() => setMobileSection("list")}
                                                className="inline-flex items-center gap-2 rounded-lg border border-[#444748] bg-[#1E1B19] px-3.5 py-2 text-xs font-semibold text-[#E9E1DD] transition-colors hover:bg-[#2D2927]"
                                            >
                                                <ArrowLeft className="h-4 w-4" />
                                                <span>Kembali ke Daftar</span>
                                            </button>
                                        </div>
                                    ) : null}

                                    <PlaceForm
                                        form={form}
                                        categories={categories}
                                        groupedTags={groupedTags}
                                        isEditMode={isEditMode}
                                        loadingSubmit={loadingSubmit}
                                        message={message}
                                        errorMessage={errorMessage}
                                        cleanCharacteristics={cleanCharacteristics}
                                        onSubmit={handleSubmit}
                                        onQuickSave={(publishState) => savePlace(publishState)}
                                        onResetForm={() => {
                                            resetForm();
                                            setMobileSection("list");
                                        }}
                                        updateField={updateField}
                                        updateCharacteristic={updateCharacteristic}
                                        addCharacteristicField={addCharacteristicField}
                                        removeCharacteristicField={removeCharacteristicField}
                                        updatePhotoUrl={updatePhotoUrl}
                                        addPhotoUrlField={addPhotoUrlField}
                                        removePhotoUrlField={removePhotoUrlField}
                                        toggleTag={toggleTag}
                                    />
                                </div>
                            ) : null}

                            {/* PROFILE VIEW (Mobile & Desktop) */}
                            {mobileSection === "profile" ? (
                                <>
                                    {/* Mobile Profil View */}
                                    <div className="mx-auto max-w-lg space-y-5 pt-2 xl:hidden">
                                        {/* Admin Data Card */}
                                        <section className="space-y-5 rounded-xl border border-[#444748]/40 bg-[#221F1D] p-5">
                                            <div className="flex items-center gap-4">
                                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#FFB4A3]/20 bg-[#B52701] text-[#FFCDC2]">
                                                    <span className="text-2xl font-bold">A</span>
                                                </div>

                                                <div className="min-w-0 flex-1 space-y-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h2 className="truncate text-base font-semibold text-[#E9E1DD]">
                                                            Admin Saranwak
                                                        </h2>
                                                        <span className="inline-flex items-center gap-1 rounded-full border border-[#444748]/60 bg-[#2D2927] px-2.5 py-0.5 text-[10px] font-bold text-[#E9E1DD]">
                                                            <ShieldCheck className="h-3 w-3 text-[#FFB4A3]" />
                                                            Administrator
                                                        </span>
                                                    </div>
                                                    <p className="truncate text-xs text-[#C4C7C8]">@admin</p>
                                                </div>
                                            </div>

                                            <div className="h-px bg-[#444748]/30" />

                                            <div className="flex items-center justify-between gap-3">
                                                <div className="flex items-center gap-2.5 text-[#C4C7C8]">
                                                    <Mail className="h-[18px] w-[18px]" />
                                                    <span className="text-xs">Email</span>
                                                </div>
                                                <span className="text-sm font-medium text-[#E9E1DD]">
                                                    admin@saranwak.com
                                                </span>
                                            </div>
                                        </section>

                                        {/* Account & App Info Section */}
                                        <section className="divide-y divide-[#444748]/30 rounded-xl border border-[#444748]/40 bg-[#221F1D]">
                                            <div className="flex items-center justify-between px-5 py-3.5">
                                                <span className="text-xs text-[#C4C7C8]">Status</span>
                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#45DFA4]/30 bg-[#68FCBF]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#45DFA4]">
                                                    <span className="h-1.5 w-1.5 rounded-full bg-[#45DFA4]" />
                                                    Aktif
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-between px-5 py-3.5">
                                                <span className="text-xs text-[#C4C7C8]">Versi</span>
                                                <span className="text-xs font-medium text-[#E9E1DD]">
                                                    Saranwak CMS · PWA Ready
                                                </span>
                                            </div>

                                            <a
                                                href="/"
                                                className="flex items-center justify-between px-5 py-3.5 transition-colors hover:bg-[#2D2927]"
                                            >
                                                <span className="text-xs text-[#C4C7C8]">Website Publik</span>
                                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FFB4A3]">
                                                    <span>saranwak.com</span>
                                                    <ExternalLink className="h-3.5 w-3.5" />
                                                </span>
                                            </a>
                                        </section>

                                        {/* Logout Action */}
                                        <section className="pt-1">
                                            <button
                                                type="button"
                                                onClick={handleLogout}
                                                className="flex w-full items-center justify-between rounded-xl border border-[#FFB4AB]/40 bg-[#221F1D] px-5 py-3.5 text-[#FFB4AB] transition-all duration-150 hover:bg-[#93000A]/25 active:scale-95"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <LogOut className="h-5 w-5" />
                                                    <span className="text-sm font-semibold">Keluar dari CMS</span>
                                                </div>
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#FFB4AB]/80">
                                                    Logout
                                                </span>
                                            </button>
                                        </section>
                                    </div>

                                    {/* Desktop Profil View matching Stitch HTML */}
                                    <div className="mx-auto hidden max-w-5xl xl:block">
                                        <div className="mb-8 flex items-end justify-between">
                                            <div>
                                                <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-[#FFB4A3]">
                                                    Curator Workspace
                                                </p>
                                                <h1 className="text-4xl font-bold tracking-tight text-[#E9E1DD]">
                                                    Profil
                                                </h1>
                                            </div>
                                            <div className="text-xs text-[#C4C7C8]">
                                                Session active · Encrypted
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                                            {/* Left Card: Admin Identity */}
                                            <section className="flex flex-col justify-between gap-6 rounded-xl border border-[#444748] bg-[#1E1B19] p-6 lg:col-span-7">
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className="flex items-center gap-4">
                                                        <div className="relative">
                                                            <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-[#444748] bg-[#B52701] text-2xl font-bold text-[#FFCDC2]">
                                                                A
                                                            </div>
                                                            <div className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-lg border border-[#444748] bg-[#2D2927] text-[#FFB4A3]">
                                                                <Coffee className="h-4 w-4" />
                                                            </div>
                                                        </div>

                                                        <div>
                                                            <h2 className="text-xl font-semibold text-[#E9E1DD]">
                                                                Admin Saranwak
                                                            </h2>
                                                            <p className="mt-0.5 text-sm text-[#FFB4A3]">
                                                                Curator Admin
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#45DFA4]/30 bg-[#68FCBF]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#45DFA4]">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-[#45DFA4]" />
                                                        Verified
                                                    </span>
                                                </div>

                                                <div className="grid grid-cols-1 gap-4 border-t border-[#444748]/60 pt-5 sm:grid-cols-2">
                                                    <div className="rounded-lg border border-[#444748]/60 bg-[#100E0C] p-3.5">
                                                        <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#C4C7C8]">
                                                            Email Address
                                                        </div>
                                                        <div className="text-sm font-medium text-[#E9E1DD]">
                                                            admin@saranwak.com
                                                        </div>
                                                    </div>

                                                    <a
                                                        href="/"
                                                        className="rounded-lg border border-[#444748]/60 bg-[#100E0C] p-3.5 transition-colors hover:bg-[#221F1D]"
                                                    >
                                                        <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#C4C7C8]">
                                                            Website Publik
                                                        </div>
                                                        <div className="inline-flex items-center gap-1.5 text-sm font-medium text-[#FFB4A3]">
                                                            <span>saranwak.com</span>
                                                            <ExternalLink className="h-3.5 w-3.5" />
                                                        </div>
                                                    </a>
                                                </div>

                                                <div className="flex items-center justify-between pt-2">
                                                    <span className="text-xs text-[#C4C7C8]">
                                                        Full editorial &amp; publishing permissions
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={handleLogout}
                                                        className="inline-flex items-center gap-2 rounded-lg border border-[#FFB4AB]/40 px-4 py-2 text-xs font-semibold text-[#FFB4AB] transition-colors duration-150 hover:bg-[#93000A]/20 focus:outline-none focus:ring-2 focus:ring-[#FFB4A3]"
                                                    >
                                                        <LogOut className="h-4 w-4" />
                                                        <span>Logout</span>
                                                    </button>
                                                </div>
                                            </section>

                                            {/* Right Card: System Info */}
                                            <section className="flex flex-col gap-5 rounded-xl border border-[#444748] bg-[#1E1B19] p-6 lg:col-span-5">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#444748] bg-[#2D2927] text-[#E9E1DD]">
                                                            <Server className="h-4 w-4" />
                                                        </div>
                                                        <h2 className="text-base font-semibold text-[#E9E1DD]">
                                                            System Info
                                                        </h2>
                                                    </div>

                                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#45DFA4]/30 bg-[#68FCBF]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#45DFA4]">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-[#45DFA4]" />
                                                        Online
                                                    </span>
                                                </div>

                                                <div className="rounded-lg border border-[#444748]/60 bg-[#100E0C] p-4">
                                                    <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#C4C7C8]">
                                                        Platform
                                                    </div>
                                                    <div className="text-sm font-semibold text-[#E9E1DD]">
                                                        Saranwak CMS · PWA Ready
                                                    </div>
                                                    <p className="mt-1 text-xs text-[#C4C7C8]">
                                                        Offline-capable editorial shell synced with directory edge cache.
                                                    </p>
                                                </div>

                                                <div className="flex items-center justify-between rounded-lg border border-[#444748]/60 bg-[#100E0C] p-4">
                                                    <div>
                                                        <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#C4C7C8]">
                                                            Database Status
                                                        </div>
                                                        <div className="text-base font-semibold text-[#E9E1DD]">
                                                            {placeSummary.total} Tempat Terdaftar
                                                        </div>
                                                    </div>

                                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#444748] bg-[#2D2927] text-[#FFB4A3]">
                                                        <Store className="h-5 w-5" />
                                                    </div>
                                                </div>
                                            </section>
                                        </div>
                                    </div>
                                </>
                            ) : null}
                        </>
                    )}
                </main>
            </div>

            {/* Mobile Fixed 3-Tab Bottom Navigation matching Stitch HTML */}
            {!loadingMeta && (mobileSection === "list" || mobileSection === "profile") ? (
                <nav
                    aria-label="Admin Mobile Navigation"
                    className="fixed bottom-0 left-0 right-0 z-40 mx-auto max-w-md border-t border-[#444748]/30 bg-[#1E1B19] px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] xl:hidden"
                >
                    <div className="grid grid-cols-3 gap-1">
                        <button
                            type="button"
                            onClick={() => {
                                setMobileSection("list");
                                window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold tracking-wider transition-colors active:scale-95 ${
                                mobileSection === "list"
                                    ? "bg-[#2D2927] text-white"
                                    : "text-[#C4C7C8] hover:text-[#E9E1DD]"
                            }`}
                        >
                            <List className="h-5 w-5" />
                            <span>Daftar</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleCreateNewMobile}
                            className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold tracking-wider text-[#C4C7C8] transition-colors hover:text-[#E9E1DD] active:scale-95"
                        >
                            <PlusCircle className="h-5 w-5" />
                            <span>Tambah</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setMobileSection("profile");
                                window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold tracking-wider transition-colors active:scale-95 ${
                                mobileSection === "profile"
                                    ? "bg-[#2D2927] text-white"
                                    : "text-[#C4C7C8] hover:text-[#FFB4AB]"
                            }`}
                        >
                            <User className="h-5 w-5" />
                            <span>Profil</span>
                        </button>
                    </div>
                </nav>
            ) : null}

            <style jsx global>{`
        .input-cms {
          width: 100%;
          border-radius: 12px;
          border: 1px solid rgba(68, 71, 72, 0.5);
          background: #100e0c;
          padding: 11px 14px;
          color: #e9e1dd;
          outline: none;
          transition: 0.2s ease;
          font-size: 16px;
        }

        @media (min-width: 640px) {
          .input-cms {
            border-radius: 16px;
            padding: 13px 16px;
            font-size: 15px;
          }
        }

        .input-cms::placeholder {
          color: rgba(196, 199, 200, 0.4);
        }

        .input-cms:focus {
          border-color: #ffb4a3;
          box-shadow: 0 0 0 1px rgba(255, 180, 163, 0.4);
        }
      `}</style>

            <AlertDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => {
                    if (!open && !loadingDeleteId) {
                        setDeleteTarget(null);
                    }
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Tempat?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Apakah Anda yakin ingin menghapus{" "}
                            <strong className="text-[#E9E1DD]">
                                {deleteTarget?.name}
                            </strong>
                            ? Data ini akan dinonaktifkan dari CMS dan website publik.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={Boolean(loadingDeleteId)}>
                            Batal
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={(event) => {
                                event.preventDefault();
                                void confirmDelete();
                            }}
                            disabled={Boolean(loadingDeleteId)}
                        >
                            {loadingDeleteId ? "Menghapus..." : "Ya, Hapus"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <Toaster theme="dark" position="top-right" richColors />
        </div>
    );
}