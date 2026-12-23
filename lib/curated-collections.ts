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
        title: "Rekomendasi Coffee Shop Outdoor Terbaik di Padang — Sejuk & Asri",
        shortTitle: "Coffee Shop Outdoor",
        metaTitle: "Coffee Shop Outdoor Terbaik di Padang",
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
        title: "Rekomendasi Coffee Shop Nugas & WFC di Padang — WiFi & Colokan",
        shortTitle: "Coffee Shop WFC",
        metaTitle: "Coffee Shop Nugas & WFC di Padang (WiFi & Colokan)",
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
        title: "Coffee Shop Tempat Nongkrong Santai di Padang — Asik Bareng Teman",
        shortTitle: "Coffee Shop Nongkrong",
        metaTitle: "Coffee Shop Nongkrong Santai & Asik di Padang",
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
        title: "Rekomendasi Coffee Shop First Date di Padang — Hangat & Tenang",
        shortTitle: "Coffee Shop First Date",
        metaTitle: "Coffee Shop First Date & Romantis di Padang",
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
        title: "Rekomendasi Coffee Shop Murah di Padang — Hemat & Ramah Kantong",
        shortTitle: "Coffee Shop Murah",
        metaTitle: "Coffee Shop Murah & Hemat di Padang (<25k)",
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
        title: "Rekomendasi Coffee Shop Board Game di Padang — Seru Main Bareng",
        shortTitle: "Coffee Shop Board Game",
        metaTitle: "Coffee Shop Board Game di Padang — Main Bareng",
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
    {
        slug: "ada-musholla",
        title: "Rekomendasi Coffee Shop yang Ada Mushola di Padang — Nyaman Ibadah",
        shortTitle: "Coffee Shop Mushola",
        metaTitle: "Coffee Shop & Cafe Ada Mushola di Padang",
        metaDescription:
            "Daftar coffee shop dan cafe di Padang yang menyediakan fasilitas mushola (musholla) dan tempat wudhu layak agar kamu tetap nyaman sholat tanpa perlu pindah tempat.",
        emoji: "🕌",
        badge: "Fasilitas Ibadah",
        lead: "Pilihan coffee shop di Padang yang punya musholla atau ruang sholat memadai, jadi kamu bisa nugas dan nongkrong berjam-jam tanpa khawatir ketinggalan waktu sholat.",
        editorialParagraphs: [
            "Buat kamu yang sering kerja seharian di kafe atau nongkrong dari sore sampai malam di Padang, ketersediaan musholla di lokasi adalah nilai tambah yang krusial.",
            "Saranwak merangkum kedai kopi di Padang yang menyediakan ruang sholat terpisah beserta tempat wudhu yang bersih, sehingga aktivitas kerja, diskusi, atau kumpul keluarga tetap tenang.",
        ],
        filterTags: ["musholla"],
        tips: [
            "Jika datang saat jam sholat Maghrib atau Isya di akhir pekan, siapkan perlengkapan sholat pribadi karena beberapa musholla kafe berukuran ringkas.",
        ],
        faqs: [
            {
                question: "Apakah semua cafe di Padang menyediakan musholla?",
                answer:
                    "Belum semua kedai kecil memiliki ruang sholat sendiri, tetapi sebagian besar coffee shop berukuran sedang hingga besar di Padang Barat, Padang Timur, dan Padang Utara sudah menyediakan musholla.",
            },
            {
                question: "Apakah tempat wudhu di musholla kafe terpisah dari toilet?",
                answer:
                    "Sebagian tempat menyediakan keran wudhu terpisah di dekat musholla, sementara beberapa tempat lain menggabungkannya di area kamar mandi.",
            },
        ],
    },
    {
        slug: "meeting",
        title: "Rekomendasi Coffee Shop untuk Meeting & Diskusi di Padang",
        shortTitle: "Coffee Shop Meeting",
        metaTitle: "Coffee Shop untuk Meeting & Diskusi di Padang",
        metaDescription:
            "Pilihan coffee shop di Padang dengan meja luas, ruangan tenang, dan fasilitas pendukung untuk meeting tim, ketemu klien, atau diskusi komunitas.",
        emoji: "🤝",
        badge: "Meeting & Diskusi",
        lead: "Kumpulan coffee shop di Padang dengan meja lega, pencahayaan rapi, dan area duduk yang pas buat ketemu klien atau rapat tim santai.",
        editorialParagraphs: [
            "Tidak semua pertemuan kerja butuh ruang rapat formal. Di Padang, banyak coffee shop menyediakan meja panjang komunal atau sudut indoor ber-AC yang cukup tenang untuk diskusi 3 sampai 8 orang.",
            "Koleksi ini memprioritaskan kafe dengan tata letak kursi nyaman, ketersediaan stopkontak untuk presentasi laptop, serta akses parkir dan musholla yang memudahkan tamu.",
        ],
        filterTags: ["meeting"],
        tips: [
            "Pilih jam pagi hingga sore hari kerja (09.00–16.00) untuk suasana paling kondusif sebelum jam ramai nongkrong malam.",
        ],
        faqs: [
            {
                question: "Apakah perlu reservasi meja sebelum meeting di kafe Padang?",
                answer:
                    "Untuk rombongan di atas 5 orang atau kebutuhan meja panjang, sebaiknya hubungi Instagram atau kontak kafe terlebih dahulu sebelum datang.",
            },
        ],
    },
    {
        slug: "24-jam",
        title: "Rekomendasi Coffee Shop 24 Jam & Buka Sampai Malam di Padang",
        shortTitle: "Coffee Shop 24 Jam",
        metaTitle: "Coffee Shop 24 Jam & Buka Malam di Padang",
        metaDescription:
            "Daftar coffee shop 24 jam dan kafe yang buka hingga dini hari di Padang untuk begadang nugas, kerja lembur, atau nongkrong larut malam.",
        emoji: "🌙",
        badge: "Buka 24 Jam & Larut",
        lead: "Daftar coffee shop 24 jam dan kedai kopi yang tetap buka lewat tengah malam di Padang buat kamu yang produktif atau nongkrong hingga larut.",
        editorialParagraphs: [
            "Kebutuhan tempat ngopi yang tetap buka di atas jam 12 malam di Padang biasanya datang dari mahasiswa yang mengejar deadline, pekerja remote lintas zona waktu, hingga rombongan yang baru sempat berkumpul malam.",
            "Di halaman ini terkumpul kedai kopi di Padang yang beroperasi 24 jam nonstop maupun buka hingga pukul 01.00–03.00 WIB.",
        ],
        filterTags: [],
        customFilter: (place) => {
            const hours = (place.opening_hours || "").toLowerCase();
            return /24\s*jam|01[:.]|02[:.]|03[:.]|04[:.]/.test(hours);
        },
        tips: [
            "Untuk sesi nugas dini hari di kafe 24 jam, bawa jaket karena suhu AC atau angin malam di Padang cukup terasa.",
        ],
        faqs: [
            {
                question: "Kafe mana saja di Padang yang buka 24 jam penuh?",
                answer:
                    "Beberapa cabang Kopi Kita di Padang beroperasi 24 jam nonstop, sementara spot lain seperti Canteen, Parewa Coffee, Menes, dan HQ buka hingga pukul 01.00–03.00 WIB.",
            },
        ],
    },
    {
        slug: "photobox",
        title: "Rekomendasi Coffee Shop Ada Photobox di Padang — Ngopi & Foto",
        shortTitle: "Coffee Shop Photobox",
        metaTitle: "Coffee Shop Ada Photobox di Padang",
        metaDescription:
            "Daftar coffee shop di Padang yang dilengkapi fasilitas photobox booth untuk mengabadikan momen bareng teman, pasangan, atau komunitas.",
        emoji: "📸",
        badge: "Photobox Booth",
        lead: "Kumpulan coffee shop di Padang yang menyediakan photobox di dalam area kafe, praktis buat seru-seruan habis ngopi bareng teman atau pasangan.",
        editorialParagraphs: [
            "Ngopi sekarang tidak cuma soal minuman, tapi juga momen yang bisa dibawa pulang. Kehadiran photobox booth di dalam coffee shop jadi daya tarik tersendiri buat anak muda di Padang.",
            "Kamu bisa langsung foto bareng teman atau pasangan tanpa perlu pindah lokasi ke mal terlebih dahulu.",
        ],
        filterTags: ["photobox"],
        tips: [
            "Siapkan pembayaran non-tunai (QRIS) karena sebagian besar mesin photobox di kafe memakai sistem tap atau scan QR.",
        ],
        faqs: [
            {
                question: "Apakah photobox di cafe Padang bisa langsung cetak foto?",
                answer:
                    "Umumnya mesin photobox di kafe menyediakan hasil cetak strip fisik sekaligus softcopy digital yang bisa diunduh lewat kode QR.",
            },
        ],
    },
    {
        slug: "indoor-smoking",
        title: "Rekomendasi Coffee Shop Indoor Smoking & Area Merokok di Padang",
        shortTitle: "Coffee Shop Smoking",
        metaTitle: "Coffee Shop Indoor Smoking di Padang",
        metaDescription:
            "Pilihan coffee shop di Padang yang menyediakan ruangan indoor smoking ber-AC maupun area merokok terpisah yang nyaman tanpa mengganggu area non-smoking.",
        emoji: "💨",
        badge: "Smoking Area",
        lead: "Daftar coffee shop di Padang dengan fasilitas indoor smoking room atau area merokok terpisah yang tertata rapi.",
        editorialParagraphs: [
            "Banyak pengunjung di Padang mencari kafe yang memisahkan area merokok dan non-smoking dengan jelas—baik berupa ruangan indoor smoking ber-AC tersendiri maupun area semi-outdoor yang teduh.",
            "Daftar ini membantu kamu menemukan kedai kopi yang menyediakan ruang merokok nyaman sambil tetap menjaga kenyamanan pengunjung lain.",
        ],
        filterTags: ["indoor-smoking", "smoking-area"],
        tips: [
            "Cek detail masing-masing tempat untuk membedakan antara ruangan indoor smoking ber-AC dan smoking area semi-outdoor.",
        ],
        faqs: [
            {
                question: "Apakah semua kafe dengan indoor smoking tetap punya area non-smoking?",
                answer:
                    "Ya, kafe yang memiliki ruangan indoor smoking memisahkan ruang tersebut dari area indoor bebas asap rokok.",
            },
        ],
    },
    {
        slug: "live-musik",
        title: "Rekomendasi Coffee Shop Live Music di Padang — Nongkrong Malam",
        shortTitle: "Coffee Shop Live Music",
        metaTitle: "Coffee Shop Live Music di Padang",
        metaDescription:
            "Pilihan coffee shop dan tempat nongkrong dengan hiburan live music atau akustik di Padang untuk suasana malam yang lebih hidup.",
        emoji: "🎸",
        badge: "Live Music & Akustik",
        lead: "Spot ngopi di Padang yang menghadirkan penampilan live music atau akustik untuk menemani nongkrong malam bareng teman.",
        editorialParagraphs: [
            "Kalau kamu mencari suasana malam akhir pekan yang lebih hidup di Padang, kafe dengan jadwal live music akustik selalu jadi pilihan aman untuk melepas penat.",
            "Saranwak mengumpulkan tempat ngopi yang rutin atau berkala menggelar sesi musik langsung dengan area duduk yang lega untuk rombongan.",
        ],
        filterTags: ["live-musik"],
        tips: [
            "Jadwal live music biasanya berlangsung pada malam hari atau akhir pekan; cek Instagram masing-masing kafe sebelum berangkat.",
        ],
        faqs: [
            {
                question: "Kapan biasanya jadwal live music di cafe Padang dimulai?",
                answer:
                    "Penampilan akustik atau live music umumnya dimulai sekitar pukul 20.00 WIB terutama pada hari Jumat, Sabtu, dan Minggu.",
            },
        ],
    },
    {
        slug: "padang-barat",
        title: "Rekomendasi Coffee Shop di Padang Barat — Pusat Kota & Pondok",
        shortTitle: "Area Padang Barat",
        metaTitle: "Rekomendasi Coffee Shop di Padang Barat",
        metaDescription:
            "Daftar lengkap coffee shop dan cafe terbaik di kawasan Padang Barat, termasuk area Pondok, Purus, Olo, dan pusat Kota Padang.",
        emoji: "📍",
        badge: "Kec. Padang Barat",
        lead: "Kumpulan coffee shop pilihan di kawasan Padang Barat — pusat keramaian Kota Padang yang punya paling banyak opsi dari tempat nugas tenang sampai kafe 24 jam.",
        editorialParagraphs: [
            "Padang Barat adalah episentrum skena kopi Kota Padang, mencakup koridor Pondok, Belakang Tangsi, Kampung Jao, Purus, hingga Jalan Ahmad Yani.",
            "Karena pilihannya sangat beragam dalam jarak tempuh berdekatan, kamu bisa dengan mudah berpindah dari spot kerja pagi ke tempat nongkrong malam di area yang sama.",
        ],
        filterTags: [],
        customFilter: (place) =>
            (place.area || "").toLowerCase().includes("padang barat"),
        tips: [
            "Area Pondok dan Belakang Tangsi cukup padat saat malam minggu; pertimbangkan parkir di tepi jalan yang tidak menghalangi akses.",
        ],
        faqs: [
            {
                question: "Kenapa banyak coffee shop berkumpul di Padang Barat?",
                answer:
                    "Padang Barat berada di pusat kota dengan akses mudah dari kawasan perkantoran, pantai, dan pusat kuliner Pondok sehingga ramai dari pagi hingga dini hari.",
            },
        ],
    },
    {
        slug: "padang-timur",
        title: "Rekomendasi Coffee Shop di Padang Timur — Jati & Sawahan",
        shortTitle: "Area Padang Timur",
        metaTitle: "Rekomendasi Coffee Shop di Padang Timur",
        metaDescription:
            "Pilihan coffee shop dan tempat nongkrong nyaman di kawasan Padang Timur, sekitar Jati, Sawahan, dan Andalas.",
        emoji: "📍",
        badge: "Kec. Padang Timur",
        lead: "Daftar coffee shop terkurasi di wilayah Padang Timur yang strategis dari arah Jati, Sawahan, dan akses kampus.",
        editorialParagraphs: [
            "Kawasan Padang Timur menawarkan banyak kedai kopi yang tenang untuk bekerja maupun berkumpul bersama teman tanpa harus masuk ke kemacetan pusat kota.",
            "Mulai dari kafe bergaya rumahan yang teduh hingga kedai yang buka 24 jam di sekitar Jati tersedia di halaman ini.",
        ],
        filterTags: [],
        customFilter: (place) =>
            (place.area || "").toLowerCase().includes("padang timur"),
        tips: [
            "Banyak kafe di kawasan Jati dan Sawahan berada di jalan lingkungan yang relatif lebih tenang untuk kerja fokus.",
        ],
        faqs: [
            {
                question: "Apakah ada coffee shop untuk WFC di Padang Timur?",
                answer:
                    "Ada, beberapa spot di kawasan Jati dan Padang Timur menyediakan area indoor ber-AC, Wi-Fi, serta colokan yang memadai.",
            },
        ],
    },
    {
        slug: "padang-utara",
        title: "Rekomendasi Coffee Shop di Padang Utara — Ulak Karang & Khatib Sulaiman",
        shortTitle: "Area Padang Utara",
        metaTitle: "Rekomendasi Coffee Shop di Padang Utara",
        metaDescription:
            "Daftar coffee shop dan tempat nugas populer di Padang Utara sekitar Ulak Karang, Khatib Sulaiman, dan Lolong.",
        emoji: "📍",
        badge: "Kec. Padang Utara",
        lead: "Pilihan coffee shop di Padang Utara sekitar koridor Khatib Sulaiman, Ulak Karang, dan Air Tawar yang dekat dengan area kampus dan perkantoran.",
        editorialParagraphs: [
            "Padang Utara menjadi salah satu titik favorit mahasiswa dan pekerja karena posisinya yang dekat dengan kampus UNP, perkantoran Khatib Sulaiman, serta akses menuju bypass.",
            "Mayoritas kedai kopi di kawasan ini sudah terbiasa melayani pengunjung yang datang untuk nugas dengan laptop hingga malam hari.",
        ],
        filterTags: [],
        customFilter: (place) =>
            (place.area || "").toLowerCase().includes("padang utara"),
        tips: [
            "Koridor Khatib Sulaiman dan Ulak Karang mudah diakses dari arah utara maupun pusat kota dengan pilihan parkir yang umumnya lebih lega.",
        ],
        faqs: [
            {
                question: "Apakah coffee shop di Padang Utara cocok untuk mahasiswa nugas?",
                answer:
                    "Sangat cocok, karena banyak kedai di sekitar Ulak Karang dan Khatib Sulaiman buka dari pagi hingga dini hari dengan fasilitas Wi-Fi dan colokan.",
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
    } else if (collection.slug === "padang-barat") {
        params.set("area", "Padang Barat");
    } else if (collection.slug === "padang-timur") {
        params.set("area", "Padang Timur");
    } else if (collection.slug === "padang-utara") {
        params.set("area", "Padang Utara");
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
