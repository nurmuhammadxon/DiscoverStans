// Hamkor (mehmonxona) havolalari: https://www.discover-stans.uz/?ref=oldradio
export const REF_COOKIE = "ds_ref";
export const REF_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 kun

const REF_PATTERN = /^[a-z0-9_-]{1,64}$/;

/** Faqat harf, raqam, "-" va "_" (64 belgigacha), kichik harflarda. Yaroqsiz bo'lsa null. */
export function normalizeRefCode(value: string | null | undefined): string | null {
    const ref = value?.trim().toLowerCase();
    return ref && REF_PATTERN.test(ref) ? ref : null;
}

/** Brauzerda saqlangan ref qiymati (bron yuborilganda backend'ga qo'shiladi). */
export function getRefCode(): string | null {
    if (typeof document === "undefined") return null;
    const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${REF_COOKIE}=([^;]*)`));
    return match ? normalizeRefCode(decodeURIComponent(match[1])) : null;
}
