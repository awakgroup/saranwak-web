export type FreshnessStatus = "verified" | "aging" | "stale";

export type FreshnessInfo = {
    status: FreshnessStatus;
    daysSinceCheck: number | null;
    formattedDate: string;
    label: string;
    shortLabel: string;
};

type FreshnessSource = {
    last_checked_at?: string | null;
    updated_at?: string | null;
    created_at?: string | null;
};

export function getPlaceLastCheckedDate(place: FreshnessSource): Date | null {
    const raw = place.last_checked_at || place.updated_at || place.created_at;
    if (!raw) return null;
    const parsed = new Date(raw);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatShortIndonesianDate(date: Date): string {
    return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(date);
}

export function getFreshnessInfo(
    place: FreshnessSource,
    referenceDate: Date = new Date()
): FreshnessInfo {
    const checkedDate = getPlaceLastCheckedDate(place);
    if (!checkedDate) {
        return {
            status: "stale",
            daysSinceCheck: null,
            formattedDate: "Belum tercatat",
            label: "Perlu dicek ulang · Tanggal cek belum tercatat",
            shortLabel: "Perlu dicek ulang",
        };
    }

    const diffMs = Math.max(0, referenceDate.getTime() - checkedDate.getTime());
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const formattedDate = formatShortIndonesianDate(checkedDate);

    if (days <= 90) {
        return {
            status: "verified",
            daysSinceCheck: days,
            formattedDate,
            label: `Terverifikasi · Dicek ${formattedDate}`,
            shortLabel: `Dicek ${formattedDate}`,
        };
    }

    if (days <= 180) {
        return {
            status: "aging",
            daysSinceCheck: days,
            formattedDate,
            label: `Terakhir dicek ${formattedDate}`,
            shortLabel: `Dicek ${formattedDate}`,
        };
    }

    return {
        status: "stale",
        daysSinceCheck: days,
        formattedDate,
        label: `Perlu dicek ulang · Terakhir dicek ${formattedDate}`,
        shortLabel: `Perlu dicek (${formattedDate})`,
    };
}
