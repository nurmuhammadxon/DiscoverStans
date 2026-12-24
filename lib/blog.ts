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

/** Markdown'ni oddiy matnga (JSON-LD uchun): havola matni qoladi, belgilar olib tashlanadi */
function plainText(markdown: string): string {
    return markdown
        .replace(/!\[[^\]]*]\([^)]*\)/g, "")
        .replace(/\[([^\]]*)]\([^)]*\)/g, "$1")
        .replace(/(\*\*|__|\*|_|`)/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

/**
 * Maqola oxiridagi "## FAQ" / "## Frequently asked questions" bo'limidan savol-javoblar.
 * Format: **Savol?** qatori, keyingi qator(lar)da javob.
 */
export function extractFaq(markdown: string): { question: string; answer: string }[] {
    const lines = markdown.split(/\r?\n/);
    const start = lines.findIndex((l) => /^##\s+(FAQ|Frequently asked questions)\b/i.test(l.trim()));
    if (start === -1) return [];
    const faq: { question: string; answer: string }[] = [];
    let current: { question: string; answer: string[] } | null = null;
    const flush = () => {
        if (current && current.answer.length) {
            faq.push({ question: plainText(current.question), answer: plainText(current.answer.join(" ")) });
        }
    };
    for (const raw of lines.slice(start + 1)) {
        const line = raw.trim();
        if (/^#{1,2}\s/.test(line)) break;
        const q = /^\*\*(.+?)\*\*$/.exec(line) ?? /^###\s+(.+)$/.exec(line);
        if (q) {
            flush();
            current = { question: q[1], answer: [] };
        } else if (line && current) {
            current.answer.push(line);
        }
    }
    flush();
    return faq;
}
