import type { TourPricingOption } from "@/types";

/** Narx turiga to'g'ri keladigan odam soni: kattalar + bolalar (har biri joy egallaydi). */
export function partySize(adults: number, children: number): number {
    return Math.max(0, adults) + Math.max(0, children);
}

export function optionFits(option: TourPricingOption, people: number): boolean {
    const min = option.min_people ?? null;
    const max = option.max_people ?? null;
    return (min === null || people >= min) && (max === null || people <= max);
}

/** "2", "5+", "2–6" */
export function peopleRange(option: TourPricingOption): string | null {
    const min = option.min_people ?? null;
    const max = option.max_people ?? null;
    if (min === null && max === null) return null;
    if (min !== null && max !== null) return min === max ? String(min) : `${min}–${max}`;
    if (min !== null) return `${min}+`;
    return `1–${max}`;
}

/**
 * Odam soniga mos narx turini tanlaydi.
 * Tanlangan tur mos kelsa - o'zgarmaydi (mijoz qo'lda tanlagan bo'lishi mumkin).
 * Aks holda: avval o'sha turdagi (group/private), keyin istalgan mos tur; eng arzoni.
 * Hech biri mos kelmasa - null.
 */
export function pickOption(
    options: TourPricingOption[],
    people: number,
    current: TourPricingOption | null,
): TourPricingOption | null {
    if (current && optionFits(current, people)) return current;
    const fitting = options.filter((o) => optionFits(o, people));
    if (fitting.length === 0) return null;
    const cheapest = (list: TourPricingOption[]) =>
        list.reduce((a, b) => (Number(b.price) < Number(a.price) ? b : a));
    const sameType = current ? fitting.filter((o) => o.type === current.type) : [];
    return cheapest(sameType.length ? sameType : fitting);
}

/** Bronlash mumkin bo'lgan eng kichik va eng katta odam soni (xabar uchun). */
export function partyLimits(options: TourPricingOption[]): { min: number; max: number | null } {
    const mins = options.map((o) => o.min_people ?? 1);
    const maxes = options.map((o) => o.max_people ?? null);
    return {
        min: Math.min(...mins),
        max: maxes.some((m) => m === null) ? null : Math.max(...(maxes as number[])),
    };
}
