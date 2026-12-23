// Qishki / Yangi yil bezagi qachon yoqilishi.
// Avtomatik: 1-dekabrdan 15-yanvargacha. Majburan yoqish/o'chirish uchun
// Vercel'da NEXT_PUBLIC_WINTER_THEME = "on" yoki "off" qo'yiladi.
const OVERRIDE = process.env.NEXT_PUBLIC_WINTER_THEME;

export function isWinterSeason(date: Date = new Date()): boolean {
    if (OVERRIDE === "on") return true;
    if (OVERRIDE === "off") return false;
    const month = date.getMonth(); // 0 = yanvar, 11 = dekabr
    const day = date.getDate();
    return month === 11 || (month === 0 && day <= 15);
}

/** Kutib olinayotgan (yoki endigina kelgan) yil: dekabrda keyingi yil, yanvarda joriy yil. */
export function newYearNumber(date: Date = new Date()): number {
    return date.getMonth() === 11 ? date.getFullYear() + 1 : date.getFullYear();
}

export const SNOW_PREF_KEY = "ds_snow_off";
