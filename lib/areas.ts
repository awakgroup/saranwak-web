export const PADANG_AREAS = [
    { value: "Padang Barat", label: "Padang Barat" },
    { value: "Padang Timur", label: "Padang Timur" },
    { value: "Padang Utara", label: "Padang Utara" },
    { value: "Padang Selatan", label: "Padang Selatan" },
    { value: "Koto Tangah", label: "Koto Tangah" },
    { value: "Nanggalo", label: "Nanggalo" },
    { value: "Lubuk Begalung", label: "Lubuk Begalung" },
] as const;

export const PADANG_AREA_VALUES = PADANG_AREAS.map((area) => area.value);
