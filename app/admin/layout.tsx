import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
    title: "Saranwak CMS — Admin Panel",
    manifest: "/admin/manifest.webmanifest",
    appleWebApp: {
        capable: true,
        statusBarStyle: "black-translucent",
        title: "Saranwak CMS",
    },
    robots: {
        index: false,
        follow: false,
    },
};

export const viewport: Viewport = {
    themeColor: "#0a0a0a",
};

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return children;
}
