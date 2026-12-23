"use client";

import { useT } from "next-i18next/client";
import { Sparkles } from "lucide-react";
import { newYearNumber } from "@/lib/season";

/** Hero ustidagi qishki "sovuq" tus — rasm ustiga yengil havorang qatlam. */
export function HeroFrost() {
    return (
        <div
            aria-hidden="true"
            className="absolute inset-0 z-2 pointer-events-none bg-linear-to-b from-sky-200/25 via-transparent to-sky-100/10 mix-blend-soft-light"
        />
    );
}

/** "Yangi yil 2027 muborak!" yorlig'i (hero sarlavhasi ustida). */
export function NewYearBadge() {
    const { t } = useT("home");
    return (
        <div className="new-year-badge mb-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-4 py-1.5 text-sm font-semibold text-white shadow-lg backdrop-blur-md">
            <Sparkles className="h-4 w-4 text-amber-300" />
            <span>{t("hero.new_year_badge", { year: newYearNumber() })}</span>
            <span aria-hidden="true">🎄</span>
        </div>
    );
}

/** Hero pastida yig'ilgan qor uyumi (to'lqinsimon oq qatlam). */
export function SnowDrift() {
    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-3 h-16 md:h-24">
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 120" preserveAspectRatio="none">
                <path
                    d="M0 70 C 120 40, 240 95, 380 64 S 640 30, 780 62 S 1040 100, 1180 58 S 1380 40, 1440 60 L1440 120 L0 120 Z"
                    fill="rgb(255 255 255 / 0.8)"
                />
                <path
                    d="M0 92 C 160 70, 300 112, 470 88 S 760 64, 920 90 S 1210 114, 1440 84 L1440 120 L0 120 Z"
                    fill="var(--background)"
                />
            </svg>
        </div>
    );
}
