import { promises as fs } from "node:fs";
import path from "node:path";

const SITE_URL = "https://saranwak.com";
const PLACES_JSON_PATH = path.join(process.cwd(), "public", "data", "places.json");
const LLMS_TXT_PATH = path.join(process.cwd(), "public", "llms.txt");
const LLMS_FULL_TXT_PATH = path.join(process.cwd(), "public", "llms-full.txt");

const COLLECTIONS = [
    {
        slug: "nugas-wfc",
        title: "Rekomendasi Cafe Nugas & WFC Terbaik di Padang",
        summary: "Spot dengan Wi-Fi, colokan listrik, dan meja nyaman untuk kerja atau kuliah.",
    },
    {
        slug: "outdoor",
        title: "Rekomendasi Cafe Outdoor Terbaik di Padang",
        summary: "Area terbuka sejuk dan asri untuk nongkrong sore hingga malam.",
    },
    {
        slug: "nongkrong",
        title: "Tempat Nongkrong & Ngobrol Santai di Padang",
        summary: "Suasana akrab dan hidup untuk kumpul bareng teman atau komunitas.",
    },
    {
        slug: "first-date",
        title: "Rekomendasi Cafe First Date & Intimate di Padang",
        summary: "Pencahayaan hangat, musik tenang, dan suasana nyaman untuk mengobrol.",
    },
    {
        slug: "murah",
        title: "Rekomendasi Cafe Murah & Hemat di Padang",
        summary: "Pilihan kopi dan camilan ramah kantong mahasiswa di bawah Rp25.000.",
    },
    {
        slug: "board-game",
        title: "Rekomendasi Cafe Board Game & Komunitas di Padang",
        summary: "Kafe dengan fasilitas board game untuk main bareng teman.",
    },
];

function extractTagNames(place) {
    const names = [];
    if (Array.isArray(place.place_tags)) {
        for (const pt of place.place_tags) {
            const t = pt?.tags;
            if (Array.isArray(t)) {
                for (const item of t) {
                    if (item?.name) names.push(item.name);
                }
            } else if (t?.name) {
                names.push(t.name);
            }
        }
    }
    return [...new Set(names)];
}

function cleanInline(text) {
    if (!text) return "";
    return String(text).replace(/\s+/g, " ").trim();
}

async function main() {
    const raw = await fs.readFile(PLACES_JSON_PATH, "utf8");
    const parsed = JSON.parse(raw);
    const places = (Array.isArray(parsed) ? parsed : [])
        .filter((p) => p && p.is_published !== false && p.slug && p.name)
        .sort((a, b) => a.name.localeCompare(b.name, "id"));

    const updatedDate = new Date().toISOString().slice(0, 10);

    const llmsLines = [
        "# Saranwak",
        "",
        "> Direktori kurasi lokal independen untuk mencari rekomendasi coffee shop, cafe, dan ruang kerja (WFC/nugas) di Kota Padang, Sumatera Barat. Bukan layanan konseling atau curhat pribadi.",
        "",
        `Terakhir diperbarui: ${updatedDate} | Total spot terkurasi: ${places.length}`,
        "",
        "## Halaman Utama",
        "",
        `- [Beranda Saranwak](${SITE_URL}/): Pencarian cepat spot ngopi di Padang, filter kebutuhan, dan tempat unggulan.`,
        `- [Explore Semua Tempat](${SITE_URL}/places/): Daftar lengkap ${places.length} coffee shop dan cafe di Padang dengan filter area, budget, jam buka, dan fasilitas.`,
        `- [Koleksi Rekomendasi](${SITE_URL}/rekomendasi/): Panduan pilihan kafe berdasarkan aktivitas dan budget.`,
        `- [Peta Coffee Shop Padang](${SITE_URL}/map/): Peta interaktif persebaran kafe di Kota Padang.`,
        `- [Tentang Saranwak](${SITE_URL}/about/): Metodologi kurasi lokal, tim founder, dan FAQ.`,
        `- [Data Lengkap untuk AI (llms-full.txt)](${SITE_URL}/llms-full.txt): Ringkasan detail seluruh ${places.length} tempat dalam format Markdown.`,
        "",
        "## Koleksi Kurasi",
        "",
        ...COLLECTIONS.map(
            (c) => `- [${c.title}](${SITE_URL}/rekomendasi/${c.slug}/): ${c.summary}`
        ),
        "",
        "## Daftar Coffee Shop Terkurasi di Padang",
        "",
        ...places.map((p) => {
            const area = cleanInline(p.area) || "Padang";
            const price = cleanInline(p.price_range) || "Harga bervariasi";
            const hours = cleanInline(p.opening_hours) || "Jam buka lihat detail";
            const desc = cleanInline(p.short_description || p.description).slice(0, 180);
            return `- [${cleanInline(p.name)}](${SITE_URL}/places/${p.slug}/): ${area} | ${price} | ${hours}${desc ? ` — ${desc}` : ""}`;
        }),
        "",
    ];

    const llmsFullLines = [
        "# Saranwak — Direktori Lengkap Coffee Shop Kota Padang",
        "",
        "> Panduan kurasi lokal independen untuk coffee shop, cafe, dan ruang kerja di Kota Padang, Sumatera Barat.",
        "",
        `Terakhir diperbarui: ${updatedDate} | Total spot: ${places.length}`,
        "",
        "## Halaman & Koleksi",
        "",
        `- Beranda: ${SITE_URL}/`,
        `- Explore: ${SITE_URL}/places/`,
        `- Rekomendasi: ${SITE_URL}/rekomendasi/`,
        `- Peta: ${SITE_URL}/map/`,
        `- Tentang: ${SITE_URL}/about/`,
        ...COLLECTIONS.map((c) => `- ${c.title}: ${SITE_URL}/rekomendasi/${c.slug}/`),
        "",
        "## Detail Semua Spot",
        "",
    ];

    for (const p of places) {
        const tags = extractTagNames(p);
        llmsFullLines.push(`### ${cleanInline(p.name)}`);
        llmsFullLines.push(`- URL: ${SITE_URL}/places/${p.slug}/`);
        llmsFullLines.push(`- Area: ${cleanInline(p.area) || "Padang"}, ${cleanInline(p.city) || "Padang"}`);
        if (p.address) llmsFullLines.push(`- Alamat: ${cleanInline(p.address)}`);
        if (p.price_range) llmsFullLines.push(`- Kisaran Harga: ${cleanInline(p.price_range)}`);
        if (p.opening_hours) llmsFullLines.push(`- Jam Buka: ${cleanInline(p.opening_hours)}`);
        if (tags.length > 0) llmsFullLines.push(`- Fasilitas & Cocok Untuk: ${tags.join(", ")}`);
        if (p.short_description || p.description) {
            llmsFullLines.push(`- Ringkasan: ${cleanInline(p.short_description || p.description)}`);
        }
        if (p.google_maps_url) llmsFullLines.push(`- Google Maps: ${cleanInline(p.google_maps_url)}`);
        if (p.instagram_url) llmsFullLines.push(`- Instagram: ${cleanInline(p.instagram_url)}`);
        llmsFullLines.push("");
    }

    await fs.writeFile(LLMS_TXT_PATH, llmsLines.join("\n"), "utf8");
    await fs.writeFile(LLMS_FULL_TXT_PATH, llmsFullLines.join("\n"), "utf8");
    console.log(`Generated llms.txt (${places.length} places) and llms-full.txt`);
}

main().catch((err) => {
    console.error("Failed to generate llms.txt:", err);
    process.exit(1);
});
