import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Caveat, Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PwaRegister } from "@/components/PwaRegister";

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const siteUrl = "https://saranwak.com";

const siteTitle =
  "Saranwak — Cari Coffee Shop di Padang Sesuai Mood dan Kebutuhan";

const siteDescription =
  "Temukan coffee shop di Padang berdasarkan budget, aktivitas, fasilitas, dan vibes. Cocok untuk nugas, nongkrong, first date, meeting, dan me time.";

const ogImage = `${siteUrl}/og-saranwak-banner.png`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: siteTitle,
    template: "%s | Saranwak",
  },

  description: siteDescription,

  keywords: [
    "Saranwak",
    "coffee shop Padang",
    "cafe Padang",
    "rekomendasi coffee shop Padang",
    "rekomendasi cafe Padang",
    "tempat nongkrong Padang",
    "tempat nugas Padang",
    "tempat first date Padang",
    "coffee shop wifi Padang",
    "coffee shop colokan Padang",
    "coffee shop aesthetic Padang",
    "coffee shop murah Padang",
    "local guide Padang",
    "tempat ngopi Padang",
    "WFC Padang",
  ],

  authors: [
    {
      name: "Saranwak",
      url: siteUrl,
    },
  ],

  creator: "Saranwak",
  publisher: "Saranwak",
  applicationName: "Saranwak",
  category: "Local Guide",
  manifest: "/manifest.webmanifest",

  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Saranwak",
  },

  alternates: {
    canonical: siteUrl,
  },

  icons: {
    icon: [
      {
        url: "/favicon.ico",
        sizes: "any",
      },
      {
        url: "/favicon.png",
        type: "image/png",
      },
      {
        url: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    shortcut: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },

  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: siteUrl,
    siteName: "Saranwak",
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: "Saranwak - Cari coffee shop di Padang sesuai mood dan kebutuhan",
      },
    ],
    locale: "id_ID",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [ogImage],
  },

  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  formatDetection: {
    telephone: false,
    date: false,
    address: false,
    email: false,
    url: false,
  },

  other: {
    "geo.region": "ID-SB",
    "geo.placename": "Padang, Sumatera Barat",
    "geo.position": "-0.9471;100.4172",
    "ICBM": "-0.9471, 100.4172",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#F4F1EA",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${plusJakartaSans.variable} ${caveat.variable}`}
    >
      <head>
        <link
          rel="preconnect"
          href="https://lh3.googleusercontent.com"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://lh3.googleusercontent.com" />
        <link
          rel="preconnect"
          href="https://images.unsplash.com"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
      </head>
      <body className="font-sans antialiased text-[#141414]">
        <Navbar />
        {children}
        <Footer />
        <PwaRegister />
        {process.env.NEXT_PUBLIC_CF_BEACON_TOKEN && (
          <Script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({
              token: process.env.NEXT_PUBLIC_CF_BEACON_TOKEN,
            })}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}