import type { Place } from "@/types/database";
import { getPlacePriceBounds, getStartingPriceLabel } from "@/lib/place-filters";
import { getFreshnessInfo } from "@/lib/freshness";

export function extractPlaceTagSlugs(place: Place): Set<string> {
    const tagSlugs = new Set<string>();
    (place.place_tags || []).forEach((pt) => {
        const t = pt.tags;
        if (Array.isArray(t)) {
            t.forEach((item) => {
                if (item?.slug) tagSlugs.add(item.slug.toLowerCase());
            });
        } else if (t && typeof t === "object" && "slug" in t && typeof t.slug === "string") {
            tagSlugs.add(t.slug.toLowerCase());
        }
    });

    const apiTags = (place as unknown as { tags?: Array<{ slug?: string }> }).tags;
    if (Array.isArray(apiTags)) {
        apiTags.forEach((t) => {
            if (t.slug) tagSlugs.add(t.slug.toLowerCase());
        });
    }

    return tagSlugs;
}

export interface CuratedCollection {
    slug: string;
    title: string;
    shortTitle: string;
    metaTitle: string;
    metaDescription: string;
    emoji: string;
    badge: string;
    lead: string;
    editorialParagraphs: string[];
    filterTags: string[];
    customFilter?: (place: Place) => boolean;
    scorePlace?: (place: Place) => number;
    getReason?: (place: Place) => string;
    tips: string[];
    faqs: { question: string; answer: string }[];
}

export const CURATED_COLLECTIONS: CuratedCollection[] = [
    {
        slug: "outdoor",
        title: "Rekomendasi Cafe Outdoor Terbaik di Padang — Suasana Sejuk & Asri",
        shortTitle: "Cafe Outdoor",
        metaTitle: "Rekomendasi Cafe Outdoor Terbaik di Padang",
        metaDescription:
            "Daftar coffee shop outdoor terbaik di Padang dengan area terbuka yang luas, suasana asri, dan pemandangan senja yang cocok untuk nongkrong sore hingga malam.",
        emoji: "🌿",
        badge: "Open Air & Vibe Asik",
        lead: "Pilihan coffee shop dengan area outdoor luas di Padang untuk menikmati angin sore, senja, dan suasana santai bareng teman.",
        editorialParagraphs: [
            "Kota Padang memiliki iklim tropis pesisir yang paling nikmat dinikmati saat sore menjelang malam. Banyak cafe lokal di Padang kini merancang area terbuka (outdoor) dengan tata tanaman hijau, pepohonan rindang, hingga konsep industrial modern yang lega.",
            "Area outdoor sangat ideal untuk nongkrong santai bersama komunitas atau teman tanpa merasa pengap. Di daftar ini, Saranwak memilihkan tempat-tempat ngopi outdoor terbaik di Padang yang memiliki pencahayaan temaram hangat saat malam hari dan sirkulasi udara yang nyaman.",
        ],
        filterTags: ["outdoor"],
        customFilter: (place: Place) => {
            const tags = extractPlaceTagSlugs(place);
            return tags.has("outdoor");
        },
        scorePlace: (place: Place) => {
            const tags = extractPlaceTagSlugs(place);
            return (
                (place.is_featured ? 3 : 0) +
                (tags.has("healing") ? 2 : 0) +
                (tags.has("nongkrong") ? 2 : 0) +
                (tags.has("smoking-area") ? 1 : 0) +
                (tags.has("aesthetic") ? 1 : 0)
            );
        },
        getReason: (place: Place) => {
            const tags = extractPlaceTagSlugs(place);
            const highlights = [
                "Area outdoor terbuka",
                tags.has("aesthetic") ? "spot estetik" : null,
                tags.has("smoking-area") ? "smoking-friendly" : null,
                tags.has("healing") ? "suasana santai sore" : null,
            ].filter(Boolean);
            return highlights.join(" · ");
        },
        tips: [
            "Waktu terbaik berkunjung adalah pukul 16.30 - 18.30 WIB untuk menikmati pemandangan senja Padang tanpa terik panas.",
            "Pastikan memilih tempat yang memiliki kanopi atau area semi-outdoor cadangan jika tiba-tiba turun hujan sore khas Padang.",
        ],
        faqs: [
            {
                question: "Kapan waktu paling pas nongkrong di cafe outdoor Padang?",
                answer:
                    "Sore hari mulai pukul 16.30 WIB adalah waktu favorit karena cuaca mulai teduh dan angin pesisir Padang mulai sejuk menjelang matahari terbenam.",
            },
            {
                question: "Apakah cafe outdoor di Padang menyediakan colokan listrik?",
                answer:
                    "Sebagian besar cafe outdoor menyediakan colokan di meja yang menempel ke dinding atau pilar utama. Namun jika butuh colokan banyak untuk laptop, area semi-outdoor atau indoor tetap lebih disarankan.",
            },
        ],
    },
    {
        slug: "nugas-wfc",
        title: "Rekomendasi Cafe Nugas & WFC di Padang — WiFi Kencang & Colokan Banyak",
        shortTitle: "Cafe Nugas & WFC",
        metaTitle: "Rekomendasi Cafe Nugas & WFC di Padang (WiFi & Colokan)",
        metaDescription:
            "Kumpulan coffee shop ternyaman untuk nugas skripsi, kerja remote (WFC), dan laptopan di Padang dengan WiFi stabil, stopkontak memadai, dan ruangan AC tenang.",
        emoji: "💻",
        badge: "Fokus & Produktif",
        lead: "Cari tempat nugas laptopan atau kerja remote yang kondusif di Padang dengan WiFi kencang, banyak colokan, dan kursi nyaman.",
        editorialParagraphs: [
            "Bagi mahasiswa universitas di Padang (seperti UNAND, UNP, UIN IB) maupun profesional yang bekerja secara remote / WFC (Work from Cafe), mencari coffee shop yang tepat bukan cuma soal rasa kopi, tapi soal kestabilan koneksi internet dan ketersediaan stopkontak.",
            "Saranwak mengkurasi cafe nugas di Padang yang memenuhi kriteria meja ergonomis yang pas untuk laptop, jarak antar meja yang tidak terlalu sempit, serta suasana yang tidak terlalu bising di jam-jam siang hingga malam.",
        ],
        filterTags: ["nugas", "wfc", "colokan", "wifi"],
        customFilter: (place: Place) => {
            const tags = extractPlaceTagSlugs(place);
            // Syarat ketat: wajib siap kerja (WFC + WiFi + Colokan) dan bukan tempat live-musik
            return (
                tags.has("wfc") &&
                tags.has("wifi") &&
                tags.has("colokan") &&
                !tags.has("live-musik")
            );
        },
        scorePlace: (place: Place) => {
            const tags = extractPlaceTagSlugs(place);
            return (
                (place.is_featured ? 4 : 0) +
                (tags.has("tenang") ? 4 : 0) +
                (tags.has("ac") ? 2 : 0) +
                (tags.has("meeting") ? 2 : 0) +
                (tags.has("indoor") ? 1 : 0) +
                (tags.has("rame") ? -3 : 0)
            );
        },
        getReason: (place: Place) => {
            const tags = extractPlaceTagSlugs(place);
            const area = place.area ? `di ${place.area}` : null;
            const points = [
                tags.has("tenang") ? "Suasana tenang" : "Spot WFC",
                area,
                tags.has("musholla") ? "ada musholla" : null,
                tags.has("meeting") ? "ramah meeting" : null,
                tags.has("ac") && !tags.has("musholla") ? "indoor AC" : null,
                tags.has("outdoor") ? "opsi outdoor" : null,
            ].filter(Boolean);
            return points.slice(0, 3).join(" · ");
        },
        tips: [
            "Datang di siang hari antara pukul 11.00 - 15.00 WIB untuk mendapatkan spot dekat colokan dan suasana yang lebih tenang sebelum ramai di sore hari.",
            "Pilih tempat yang menyediakan area indoor ber-AC dan stopkontak di setiap barisan meja.",
        ],
        faqs: [
            {
                question: "Fasilitas apa saja yang penting untuk nugas di cafe Padang?",
                answer:
                    "Prioritas utama adalah koneksi WiFi stabil, stopkontak listrik mudah dijangkau, meja dengan tinggi standar, dan pencahayaan yang cukup.",
            },
            {
                question: "Apakah ada cafe di Padang yang buka hingga larut malam untuk nugas?",
                answer:
                    "Ya, ada beberapa spot ngopi di Padang yang buka 24 jam atau hingga pukul 00.00 WIB seperti Kopi Kita Fabriek dan sejumlah coffee shop di area Koto Tangah dan Padang Barat.",
            },
        ],
    },
    {
        slug: "nongkrong",
        title: "Tempat Nongkrong Santai di Padang — Cafe Asik & Seru Bareng Teman",
        shortTitle: "Tempat Nongkrong",
        metaTitle: "Tempat Nongkrong Santai & Asik di Padang",
        metaDescription:
            "Temukan tempat nongkrong terfavorit di Padang untuk kumpul santai bareng teman, obrolan seru, hingga hangout akhir pekan dengan suasana nyaman.",
        emoji: "💬",
        badge: "Hangout & Seru",
        lead: "Pilihan spot ngopi dan nongkrong paling hits di Padang untuk kumpul teman, obrolan santai, hingga suasana hidup di akhir pekan.",
        editorialParagraphs: [
            "Nongkrong di coffee shop sudah menjadi bagian tak terpisahkan dari gaya hidup anak muda dan komunitas di Padang. Mulai dari obrolan santai sore hari, diskusi proyek kreatif, hingga reuni kecil bersama sahabat.",
            "Kategori nongkrong ini memuat cafe-cafe di Padang yang memiliki tempat duduk komunal yang lapang, menu cemilan sharing yang beragam, serta atmosfer hangat yang bikin betah duduk berjam-jam tanpa canggung.",
        ],
        filterTags: ["nongkrong", "rame"],
        customFilter: (place: Place) => {
            const tags = extractPlaceTagSlugs(place);
            return (
                tags.has("nongkrong") &&
                (tags.has("rame") || tags.has("outdoor") || tags.has("live-musik") || tags.has("board-game"))
            );
        },
        scorePlace: (place: Place) => {
            const tags = extractPlaceTagSlugs(place);
            return (
                (place.is_featured ? 3 : 0) +
                (tags.has("rame") ? 3 : 0) +
                (tags.has("live-musik") ? 2 : 0) +
                (tags.has("outdoor") ? 2 : 0) +
                (tags.has("board-game") ? 2 : 0) +
                (tags.has("photobox") ? 1 : 0)
            );
        },
        getReason: (place: Place) => {
            const tags = extractPlaceTagSlugs(place);
            const points = [
                tags.has("rame") ? "Atmosfer seru & hidup" : "Spot kumpul santai",
                tags.has("live-musik") ? "ada live musik" : null,
                tags.has("outdoor") ? "area outdoor lega" : null,
                tags.has("board-game") ? "tersedia board game" : null,
            ].filter(Boolean);
            return points.join(" · ");
        },
        tips: [
            "Untuk kumpul rombongan di atas 5 orang, pilih cafe dengan kapasitas seating area komunal atau meja panjang di area outdoor.",
            "Cek apakah cafe memiliki variasi menu non-kopi dan makanan ringan sharing seperti kentang goreng, tahu cabe garam, atau roti bakar.",
        ],
        faqs: [
            {
                question: "Berapa rata-rata budget nongkrong di cafe Padang?",
                answer:
                    "Rata-rata pengeluaran berkisar antara Rp20.000 hingga Rp45.000 per orang untuk satu minuman dan cemilan ringan.",
            },
        ],
    },
    {
        slug: "first-date",
        title: "Rekomendasi Cafe First Date di Padang — Suasana Hangat, Tenang & Aesthetic",
        shortTitle: "Cafe First Date",
        metaTitle: "Rekomendasi Cafe First Date & Romantis di Padang",
        metaDescription:
            "Spot cafe pilihan di Padang yang paling cocok untuk first date atau ngobrol berdua dengan vibes hangat, pencahayaan estetik, dan musik yang tidak bising.",
        emoji: "💕",
        badge: "Warm & Intimate",
        lead: "Pilihan coffee shop aesthetic dengan suasana tenang dan intim di Padang untuk kencan pertama yang nyaman tanpa canggung.",
        editorialParagraphs: [
            "First date butuh tempat yang mendukung percakapan mengalir lancar. Tempat yang terlalu bising atau musik yang terlalu keras seringkali membuat obrolan terasa melelahkan, sementara tempat yang terlalu kaku bisa membuat suasana canggung.",
            "Kurasi ini memilihkan coffee shop di Padang yang memiliki tata ruang nyaman, pencahayaan warm aesthetic, serta alunan playlist musik yang lembut sehingga kamu dan teman kencan bisa saling bercerita dengan nyaman.",
        ],
        filterTags: ["nge-date", "tenang", "aesthetic"],
        customFilter: (place: Place) => {
            const tags = extractPlaceTagSlugs(place);
            return (
                tags.has("nge-date") &&
                (tags.has("tenang") || tags.has("aesthetic") || tags.has("cozy")) &&
                !tags.has("live-musik")
            );
        },
        scorePlace: (place: Place) => {
            const tags = extractPlaceTagSlugs(place);
            return (
                (place.is_featured ? 3 : 0) +
                (tags.has("tenang") ? 4 : 0) +
                (tags.has("aesthetic") ? 3 : 0) +
                (tags.has("cozy") ? 2 : 0) +
                (tags.has("rame") ? -3 : 0)
            );
        },
        getReason: (place: Place) => {
            const tags = extractPlaceTagSlugs(place);
            const points = [
                tags.has("tenang") ? "Suasana tenang & intim" : "Vibes hangat",
                tags.has("aesthetic") ? "interior estetik" : null,
                tags.has("cozy") ? "seating cozy" : null,
            ].filter(Boolean);
            return points.join(" · ");
        },
        tips: [
            "Pilih jam temu sekitar pukul 16.30 atau 19.30 WIB untuk suasana pencahayaan lampu temaram yang paling estetik.",
            "Pilih tempat duduk pojok semi-private agar percakapan lebih fokus dan tidak terganggu lalu-lalang pengunjung lain.",
        ],
        faqs: [
            {
                question: "Ciri cafe yang cocok untuk first date di Padang?",
                answer:
                    "Volume musik latar tidak terlalu keras, jarak antar meja memiliki privasi yang cukup, tempat bersih, dan memiliki variasi menu mocktail atau dessert yang menarik.",
            },
        ],
    },
    {
        slug: "murah",
        title: "Rekomendasi Cafe Murah di Padang — Hemat & Ramah Kantong Mahasiswa",
        shortTitle: "Cafe Murah & Hemat",
        metaTitle: "Rekomendasi Cafe Murah & Hemat di Padang (<25k)",
        metaDescription:
            "Daftar coffee shop terjangkau di Padang dengan harga menu di bawah Rp25.000, cocok untuk mahasiswa yang ingin ngopi dan nugas tanpa bikin kantong jebol.",
        emoji: "🏷️",
        badge: "Ramah Kantong",
        lead: "Koleksi coffee shop enak dan nyaman di Padang dengan harga bersahabat di bawah Rp25rb, pas untuk kantong pelajar dan mahasiswa.",
        editorialParagraphs: [
            "Ngopi enak dan nugas nyaman tidak harus mahal. Di berbagai sudut kota Padang—mulai dari sekitaran kampus hingga pusat kota—terdapat banyak coffee shop berkualitas dengan harga menu yang sangat ramah kantong mahasiswa.",
            "Saranwak menyeleksi tempat-tempat dengan harga kopi susu atau minuman mulai belasan ribu rupiah, namun tetap menyediakan fasilitas tempat duduk yang layak, colokan, dan WiFi gratis.",
        ],
        filterTags: ["nugas", "nongkrong"],
        customFilter: (place: Place) => {
            const { min } = getPlacePriceBounds(place);
            return min > 0 && min < 25000;
        },
        scorePlace: (place: Place) => {
            const { min } = getPlacePriceBounds(place);
            const tags = extractPlaceTagSlugs(place);
            return (
                Math.max(0, Math.round((25000 - min) / 1000)) +
                (tags.has("wifi") && tags.has("colokan") ? 3 : 0) +
                (place.is_featured ? 2 : 0)
            );
        },
        getReason: (place: Place) => {
            const tags = extractPlaceTagSlugs(place);
            const price = getStartingPriceLabel(place);
            const extras = [
                `Mulai ${price}`,
                tags.has("wifi") && tags.has("colokan") ? "WiFi + Colokan" : null,
                tags.has("ac") ? "ber-AC" : null,
            ].filter(Boolean);
            return extras.join(" · ");
        },
        tips: [
            "Cek promo 'happy hour' atau paket bundling kopi + toast yang sering ditawarkan cafe di hari kerja (weekdays).",
        ],
        faqs: [
            {
                question: "Berapa kisaran harga menu di cafe murah Padang?",
                answer:
                    "Harga minuman kopi susu signature biasanya dibanderol mulai Rp15.000 - Rp22.000, dan cemilan berkisar antara Rp12.000 - Rp20.000.",
            },
        ],
    },
    {
        slug: "board-game",
        title: "Rekomendasi Cafe Board Game di Padang — Seru Main Bareng Teman",
        shortTitle: "Cafe Board Game",
        metaTitle: "Cafe Board Game di Padang — Tempat Seru Main Bareng",
        metaDescription:
            "Pilihan coffee shop di Padang yang menyediakan berbagai permainan board game seru seperti Uno, Catan, Werewolf, dan kartu untuk nongkrong rame-rame.",
        emoji: "🎲",
        badge: "Game & Komunal",
        lead: "Tempat nongkrong di Padang yang menyediakan aneka board game seru untuk dimainkan bareng teman sambil ngopi santai.",
        editorialParagraphs: [
            "Bosan nongkrong yang cuma masing-masing sibuk melihat layar smartphone? Cafe dengan fasilitas board game adalah solusi terbaik untuk mencairkan suasana dan membangun interaksi seru bersama teman-teman.",
            "Di Padang, spot ngopi dengan koleksi permainan meja seperti Uno Stacko, kartu, catur, hingga aneka game strategi menjadi magnet tersendiri untuk hangout akhir pekan yang penuh tawa.",
        ],
        filterTags: ["board-game"],
        tips: [
            "Ajak minimal 3-6 orang teman agar permainan board game seperti Uno Stacko atau Werewolf menjadi jauh lebih meriah.",
        ],
        faqs: [
            {
                question: "Apakah bermain board game di cafe Padang dikenakan biaya tambahan?",
                answer:
                    "Umumnya board game disediakan gratis bagi pengunjung yang memesan makanan atau minuman di cafe tersebut.",
            },
        ],
    },
];

export function getCuratedCollection(slug: string): CuratedCollection | undefined {
    return CURATED_COLLECTIONS.find((c) => c.slug === slug);
}

export function getBrandKey(name?: string | null): string {
    const clean = (name || "")
        .toLowerCase()
        .replace(/\(.*?\)/g, "")
        .replace(/\b(coffee|kopi|roastery|eatery|cafe|bistro|space|house|lab|id|padang)\b/gi, "")
        .replace(/\s+/g, " ")
        .trim();
    const firstWord = clean.split(" ").filter(Boolean)[0];
    return firstWord || (name || "").toLowerCase().trim();
}

function buildTradeOffCandidates(
    place: Place,
    collection: CuratedCollection
): string[] {
    const tags = extractPlaceTagSlugs(place);
    const { min, max } = getPlacePriceBounds(place);
    const freshness = getFreshnessInfo(place);
    const hours = (place.opening_hours || "").toLowerCase();
    const area = place.area || "Padang";
    const candidates: string[] = [];

    if (/0[1-4]\.00|0[1-4]:00|24\s*jam/.test(hours)) {
        candidates.push(
            `Jam malam (${place.opening_hours}) di ${place.name} biasanya lebih ramai untuk nongkrong.`
        );
    } else if (/1[4-7]\.00|1[4-7]:00/.test(hours.split("-")[0] || "")) {
        candidates.push(
            `Baru buka siang/sore (${place.opening_hours}); kurang pas buat ngopi pagi.`
        );
    }

    if (collection.slug === "nugas-wfc" && tags.has("rame")) {
        candidates.push(
            `Sore–malam di ${place.name} cenderung hidup dan agak ramai; datang pagi lebih tenang.`
        );
    }
    if (collection.slug === "outdoor" && !tags.has("ac")) {
        candidates.push(
            `Dominan area terbuka di ${area}; siapkan opsi pindah ke bagian beratap kalau hujan.`
        );
    }
    if (!tags.has("musholla")) {
        candidates.push(
            `Belum ada musholla di dalam area ${place.name}.`
        );
    }
    if (!tags.has("parkir-mobil")) {
        candidates.push(
            `Parkir mobil di sekitar ${area} agak terbatas saat jam sibuk.`
        );
    }
    if (max >= 50000 || (min > 0 && min >= 23000 && collection.slug !== "murah")) {
        candidates.push(
            `Kisaran ${place.price_range || `mulai ${getStartingPriceLabel(place)}`}; siapkan budget sedikit ekstra.`
        );
    }
    if (!tags.has("colokan") && collection.slug !== "outdoor") {
        candidates.push(
            `Colokan di ${area} tidak selalu dekat tiap meja; bawa baterai penuh biar aman.`
        );
    }
    if (!tags.has("wifi") && collection.slug !== "outdoor") {
        candidates.push(
            `Info Wi-Fi belum terkonfirmasi stabil; siapkan tethering HP sebagai cadangan.`
        );
    }
    if (freshness.status === "aging" || freshness.status === "stale") {
        candidates.push(
            `Data terakhir dicek ${freshness.formattedDate}; cek IG resminya sebelum datang mepet tutup.`
        );
    }

    candidates.push(
        `Kawasan ${area} cukup padat saat jam pulang kerja dan akhir pekan.`
    );
    candidates.push(
        `Meja favorit di ${place.name} cepat terisi saat sore menjelang malam.`
    );

    return candidates;
}

export function getCollectionTradeOff(
    place: Place,
    collection: CuratedCollection
): string {
    const candidates = buildTradeOffCandidates(place, collection);
    const hash = Array.from(place.slug || place.name).reduce(
        (acc, ch) => acc + ch.charCodeAt(0),
        0
    );
    return candidates[hash % candidates.length];
}

export function assignCollectionTradeOffs(
    places: Place[],
    collection: CuratedCollection
): Map<string | number, string> {
    const used = new Set<string>();
    const result = new Map<string | number, string>();

    for (const place of places) {
        const candidates = buildTradeOffCandidates(place, collection);
        const picked =
            candidates.find((c) => !used.has(c)) ??
            `${place.name} di ${place.area || "Padang"} paling nyaman dikunjungi di luar jam padat akhir pekan.`;
        used.add(picked);
        result.set(place.id, picked);
    }

    return result;
}

export function getCollectionExploreHref(collection: CuratedCollection): string {
    const params = new URLSearchParams();
    params.set("category", "coffee-shop");
    if (collection.slug === "murah") {
        params.set("price", "under-20k");
    } else if (collection.filterTags.length > 0) {
        params.set("tags", collection.filterTags.join(","));
    }
    return `/places/?${params.toString()}`;
}

export function selectCollectionPlaces(
    collection: CuratedCollection,
    matchedPlaces: Place[]
): {
    top5: Place[];
    alternatives: Place[];
    totalMatched: number;
} {
    const brandCountsTotal = new Map<string, number>();
    const top5: Place[] = [];
    const selectedIds = new Set<string | number>();

    // Pass 1: prioritaskan tempat dengan data lebih baru (non-stale), maksimal 2 cabang/brand
    const orderedCandidates = [
        ...matchedPlaces.filter((p) => getFreshnessInfo(p).status !== "stale"),
        ...matchedPlaces.filter((p) => getFreshnessInfo(p).status === "stale"),
    ];

    for (const place of orderedCandidates) {
        if (top5.length >= 5) break;
        const brand = getBrandKey(place.name);
        const count = brandCountsTotal.get(brand) ?? 0;
        if (count >= 2) continue;

        top5.push(place);
        selectedIds.add(place.id);
        brandCountsTotal.set(brand, count + 1);
    }

    // Alternatif: maksimal 7 tempat, dan maksimal 3 cabang per brand di seluruh daftar terlihat
    const alternatives: Place[] = [];
    for (const place of matchedPlaces) {
        if (alternatives.length >= 7) break;
        if (selectedIds.has(place.id)) continue;

        const brand = getBrandKey(place.name);
        const count = brandCountsTotal.get(brand) ?? 0;
        if (count >= 3) continue;

        alternatives.push(place);
        selectedIds.add(place.id);
        brandCountsTotal.set(brand, count + 1);
    }

    return {
        top5,
        alternatives,
        totalMatched: matchedPlaces.length,
    };
}
