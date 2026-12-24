import { getMediaUrl } from "@/lib/media";

export function formatBlogDate(date: string | null | undefined, lng: string) {
    if (!date) return undefined;
    try {
        return new Intl.DateTimeFormat(lng, { year: "numeric", month: "long", day: "numeric" }).format(new Date(date));
    } catch {
        return undefined;
    }
}

/** JSON-LD'ni <script> ichiga xavfsiz qo'yish uchun ("</script>" ni yopib qo'ymasligi uchun). */
export function blogJsonLdString(data: unknown): string {
    return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Repodagi maqola rasmlari (public/images/...) sayt o'zidan, qolganlari backend'dan */
export function blogImageUrl(path?: string | null): string | null {
    if (path && path.startsWith("/images/")) return path;
    return getMediaUrl(path);
}
