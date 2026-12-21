export type PlaceTagFilter = {
    label: string;
    tag: string;
};

export type PlaceFilterGroupType =
    | "activity"
    | "facility"
    | "vibe";

export type PlaceFilterGroup = {
    title: string;
    type: PlaceFilterGroupType;
    options: PlaceTagFilter[];
};

export const placeFilterGroups: PlaceFilterGroup[] = [
    {
        title: "Aktivitas",
        type: "activity",
        options: [
            { label: "WFC", tag: "wfc" },
            { label: "Nugas", tag: "nugas" },
            { label: "Nongkrong", tag: "nongkrong" },
            { label: "Nge-date", tag: "nge-date" },
            { label: "Me-time", tag: "me-time" },
            { label: "Meeting", tag: "meeting" },
            { label: "Live Musik", tag: "live-musik" },
        ],
    },
    {
        title: "Fasilitas",
        type: "facility",
        options: [
            { label: "WiFi", tag: "wifi" },
            { label: "Colokan", tag: "colokan" },
            { label: "AC", tag: "ac" },
            { label: "Outdoor", tag: "outdoor" },
            { label: "Indoor", tag: "indoor" },
            { label: "Musholla", tag: "musholla" },
            { label: "Smoking Area", tag: "smoking-area" },
            { label: "Indoor Smoking", tag: "indoor-smoking" },
            { label: "Toilet", tag: "toilet" },
            { label: "Photobox", tag: "photobox" },
            { label: "Board Game", tag: "board-game" },
        ],
    },
    {
        title: "Vibes & Suasana",
        type: "vibe",
        options: [
            { label: "Tenang", tag: "tenang" },
            { label: "Rame", tag: "rame" },
        ],
    },
];

export const placeFilterOptions = placeFilterGroups.flatMap(
    (group) => group.options
);

export type PriceFilterValue = "all" | "under-20k" | "20k-25k" | "above-25k";

export type PriceFilterOption = {
    label: string;
    value: PriceFilterValue;
};

export const priceFilterOptions: PriceFilterOption[] = [
    {
        label: "Semua Harga",
        value: "all",
    },
    {
        label: "Mulai < Rp 20rb",
        value: "under-20k",
    },
    {
        label: "Mulai Rp 20–24rb",
        value: "20k-25k",
    },
    {
        label: "Mulai ≥ Rp 25rb / Premium",
        value: "above-25k",
    },
];

type PriceSource = {
    price_start?: number | null;
    price_min?: number | null;
    price_max?: number | null;
    price_range?: string | null;
};

function parsePriceRangeNumbers(priceRange?: string | null): number[] {
    if (!priceRange) return [];
    const matches = priceRange.match(/\d+(?:[.,]\d+)?\s*k?/gi) ?? [];
    return matches
        .map((token) => {
            const lower = token.toLowerCase().trim();
            const isK = lower.endsWith("k");
            const digits = Number(lower.replace(/[^\d]/g, ""));
            if (!digits || Number.isNaN(digits)) return 0;
            if (isK && digits < 1000) return digits * 1000;
            return digits < 1000 ? digits * 1000 : digits;
        })
        .filter((n) => n > 0);
}

export function getPlacePriceBounds(place: PriceSource): {
    min: number;
    max: number;
} {
    const parsed = parsePriceRangeNumbers(place.price_range);
    const rawMin = Number(place.price_start ?? place.price_min ?? 0);
    const rawMax = Number(place.price_max ?? 0);

    const min = rawMin > 0 ? rawMin : (parsed[0] ?? 0);
    const max = rawMax > 0 ? rawMax : (parsed[1] ?? parsed[0] ?? min);

    return {
        min,
        max: max >= min ? max : min,
    };
}

export function matchStartingPrice(
    place: PriceSource,
    selectedPrice: PriceFilterValue
): boolean {
    if (selectedPrice === "all") return true;

    const { min, max } = getPlacePriceBounds(place);
    if (!min || min <= 0) return false;

    if (selectedPrice === "under-20k") {
        return min < 20000;
    }

    if (selectedPrice === "20k-25k") {
        return min >= 20000 && min < 25000;
    }

    if (selectedPrice === "above-25k") {
        return min >= 25000 || max >= 50000;
    }

    return false;
}

export function getAvailablePriceFilterOptions(
    places: PriceSource[]
): Array<PriceFilterOption & { count: number }> {
    return priceFilterOptions
        .map((option) => ({
            ...option,
            count:
                option.value === "all"
                    ? places.length
                    : places.filter((p) => matchStartingPrice(p, option.value)).length,
        }))
        .filter((option) => option.value === "all" || option.count > 0);
}

export function getStartingPriceLabel(place: PriceSource): string {
    const { min, max } = getPlacePriceBounds(place);
    if (min > 0) {
        return `Rp ${Math.round(min / 1000)}k`;
    }
    if (place.price_range) {
        return place.price_range.split("-")[0].trim();
    }
    return "Rp 20k";
}