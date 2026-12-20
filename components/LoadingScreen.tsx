"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Coffee } from "lucide-react";

const MIN_DISPLAY_MS = 650;
const MAX_DISPLAY_MS = 1800;
const EXIT_DURATION_MS = 350;

export function LoadingScreen() {
    const pathname = usePathname();
    const isAdminRoute = pathname?.startsWith("/admin") ?? false;

    const [shouldRender, setShouldRender] = useState(true);
    const [isExiting, setIsExiting] = useState(false);

    useEffect(() => {
        if (isAdminRoute) {
            return;
        }

        const prefersReducedMotion =
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const minDelay = prefersReducedMotion ? 150 : MIN_DISPLAY_MS;
        const maxDelay = prefersReducedMotion ? 400 : MAX_DISPLAY_MS;
        const exitDuration = prefersReducedMotion ? 120 : EXIT_DURATION_MS;

        const startTime = Date.now();
        let exitTimer: ReturnType<typeof setTimeout> | undefined;
        let unmountTimer: ReturnType<typeof setTimeout> | undefined;
        let dismissed = false;

        const startExit = () => {
            if (dismissed) return;
            dismissed = true;
            setIsExiting(true);
            unmountTimer = setTimeout(() => {
                setShouldRender(false);
            }, exitDuration);
        };

        const scheduleDismiss = () => {
            const elapsed = Date.now() - startTime;
            const remaining = Math.max(0, minDelay - elapsed);
            exitTimer = setTimeout(startExit, remaining);
        };

        // Guarantee the loading screen never gets stuck even if a slow external asset hangs
        const maxTimer = setTimeout(startExit, maxDelay);

        if (document.readyState === "complete") {
            scheduleDismiss();
        } else {
            window.addEventListener("load", scheduleDismiss, { once: true });
        }

        return () => {
            window.removeEventListener("load", scheduleDismiss);
            if (exitTimer) clearTimeout(exitTimer);
            if (unmountTimer) clearTimeout(unmountTimer);
            if (maxTimer) clearTimeout(maxTimer);
        };
    }, [isAdminRoute]);

    if (isAdminRoute || !shouldRender) {
        return null;
    }

    return (
        <div
            role="status"
            aria-live="polite"
            aria-label="Memuat Saranwak"
            className={`fixed inset-0 z-[9999] flex h-dvh w-full touch-none select-none overscroll-none flex-col items-center justify-center overflow-hidden bg-[#FAF7F2] px-6 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-[#19120D] transition-all duration-350 ease-out ${
                isExiting
                    ? "pointer-events-none opacity-0 scale-[1.02]"
                    : "opacity-100 scale-100"
            }`}
        >
            {/* Ambient warm radial glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        "radial-gradient(circle at 50% 42%, rgba(255, 92, 53, 0.09), transparent 45%), radial-gradient(circle at 20% 80%, rgba(253, 186, 116, 0.14), transparent 40%)",
                }}
            />

            <div className="relative flex flex-col items-center text-center">
                {/* Brand emblem */}
                <div className="relative mb-6 flex items-center justify-center">
                    <div
                        aria-hidden="true"
                        className="absolute -inset-3 rounded-[28px] bg-[#FF5C35]/12 blur-md animate-pulse"
                    />
                    <div className="relative h-16 w-16 sm:h-20 sm:w-20 overflow-hidden rounded-2xl border border-[#EBE5DC] bg-white shadow-[0_14px_34px_-8px_rgba(25,18,13,0.16)] animate-coffee-float">
                        <Image
                            src="/icon-192.png"
                            alt="Saranwak Logo"
                            fill
                            sizes="80px"
                            priority
                            className="object-cover"
                        />
                    </div>
                    <span
                        aria-hidden="true"
                        className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FAF7F2] bg-[#FF5C35] text-white shadow-sm"
                    >
                        <Coffee className="h-4 w-4 animate-steam" />
                    </span>
                </div>

                {/* Wordmark & Padang badge */}
                <div className="flex items-center gap-2">
                    <span className="font-serif text-3xl sm:text-4xl font-black tracking-tight text-[#19120D]">
                        Saranwak
                    </span>
                    <span className="rounded-full bg-[#FFECE5] px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase text-[#D8431F]">
                        Padang
                    </span>
                </div>

                <p className="mt-2 max-w-[280px] sm:max-w-sm text-balance font-sans text-sm sm:text-[15px] font-medium text-[#756A63]">
                    Menyeduh rekomendasi tempat ngopi terbaik...
                </p>

                {/* Brewing progress bar */}
                <div className="mt-6 h-1.5 w-44 max-w-[70vw] sm:w-56 overflow-hidden rounded-full bg-[#EBE5DC]">
                    <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#FF5C35] via-[#FDBA74] to-[#FF5C35] animate-loading-bar" />
                </div>
            </div>
        </div>
    );
}
