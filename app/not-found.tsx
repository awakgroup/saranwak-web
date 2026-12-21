import type { Metadata } from "next";
import { DynamicPlaceDetailFallback } from "@/components/DynamicPlaceDetailFallback";

export const metadata: Metadata = {
    title: "Halaman Tidak Ditemukan",
    description: "Halaman yang kamu cari tidak ditemukan di Saranwak.",
    robots: {
        index: false,
        follow: true,
    },
};

export default function NotFoundPage() {
    return <DynamicPlaceDetailFallback />;
}
