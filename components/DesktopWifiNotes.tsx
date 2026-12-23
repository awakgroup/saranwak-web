"use client";

import { useLivePlaceDetail } from "@/lib/use-live-place-detail";

type WifiSource = {
    slug: string;
    wifi_download_mbps?: number | null;
    wifi_upload_mbps?: number | null;
    wifi_suitability?: string | null;
    wifi_tested_at?: string | null;
};

export function DesktopWifiNotes({ place }: { place: WifiSource }) {
    const livePlace = useLivePlaceDetail(place.slug);

    const download =
        typeof (livePlace?.wifi_download_mbps ?? place.wifi_download_mbps) === "number" &&
        !Number.isNaN(livePlace?.wifi_download_mbps ?? place.wifi_download_mbps)
            ? (livePlace?.wifi_download_mbps ?? place.wifi_download_mbps ?? null)
            : null;
    const upload =
        typeof (livePlace?.wifi_upload_mbps ?? place.wifi_upload_mbps) === "number" &&
        !Number.isNaN(livePlace?.wifi_upload_mbps ?? place.wifi_upload_mbps)
            ? (livePlace?.wifi_upload_mbps ?? place.wifi_upload_mbps ?? null)
            : null;
    const suitability =
        (livePlace?.wifi_suitability ?? place.wifi_suitability)?.trim() || null;
    const testedAt =
        (livePlace?.wifi_tested_at ?? place.wifi_tested_at)?.trim() || null;

    const parts: string[] = [];

    if (download !== null && upload !== null) {
        parts.push(
            `WiFi di sini memiliki kecepatan download ${download} Mbps dan upload ${upload} Mbps`
        );
    } else if (download !== null) {
        parts.push(`WiFi di sini memiliki kecepatan download ${download} Mbps`);
    } else if (upload !== null) {
        parts.push(`WiFi di sini memiliki kecepatan upload ${upload} Mbps`);
    }

    if (suitability) {
        parts.push(`cocok untuk ${suitability}`);
    }

    if (testedAt) {
        parts.push(`tes dilakukan pada pukul ${testedAt} WIB`);
    }

    if (parts.length === 0) return null;

    return (
        <div className="rounded-xl border border-[#EBE5DC] bg-[#FAF6F0] p-3.5 sm:p-4.5">
            <p className="text-xs leading-relaxed text-[#4E4540] sm:text-[13px]">
                <span className="font-bold text-[#19120D]">Notes: </span>
                {parts.join(", ")}.
            </p>
        </div>
    );
}

export function DesktopWifiVerificationCard({
    place,
    hasWifiTag,
}: {
    place: WifiSource;
    hasWifiTag: boolean;
}) {
    const livePlace = useLivePlaceDetail(place.slug);

    const download = livePlace?.wifi_download_mbps ?? place.wifi_download_mbps ?? null;
    const upload = livePlace?.wifi_upload_mbps ?? place.wifi_upload_mbps ?? null;
    const suitability =
        (livePlace?.wifi_suitability ?? place.wifi_suitability)?.trim() || null;
    const testedAt =
        (livePlace?.wifi_tested_at ?? place.wifi_tested_at)?.trim() || null;
    const hasLiveWifiTag = livePlace?.tags?.some(
        (t) => t.slug.toLowerCase() === "wifi"
    );

    const available =
        hasWifiTag ||
        Boolean(hasLiveWifiTag) ||
        download != null ||
        upload != null ||
        Boolean(suitability) ||
        Boolean(testedAt);

    return (
        <div className="rounded-xl border border-[#EBE5DC] bg-[#FAF6F0] p-3">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#756A63]">
                Akses Wi-Fi
            </span>
            <span className="mt-0.5 block text-xs font-bold text-[#19120D]">
                {available ? "Tersedia untuk pengunjung" : "Konfirmasi di lokasi"}
            </span>
            {download != null || upload != null || suitability || testedAt ? (
                <div className="mt-1.5 space-y-0.5 text-[11px] text-[#4E4540]">
                    {download != null || upload != null ? (
                        <p className="font-semibold text-[#19120D]">
                            {download != null ? `↓ ${download} Mbps` : ""}
                            {download != null && upload != null ? " · " : ""}
                            {upload != null ? `↑ ${upload} Mbps` : ""}
                        </p>
                    ) : null}
                    {suitability ? <p>Cocok: {suitability}</p> : null}
                    {testedAt ? (
                        <p className="text-[10px] text-[#756A63]">
                            Dites pukul {testedAt} WIB
                        </p>
                    ) : null}
                </div>
            ) : null}
        </div>
    );
}
