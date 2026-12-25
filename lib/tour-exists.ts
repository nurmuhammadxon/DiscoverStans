/**
 * Proxy uchun: /tours/<slug> mavjudmi? Yo'q tur uchun sahifa oqimi boshlanmasdan
 * haqiqiy 404 qaytarish kerak (loading.tsx tufayli sahifa ichidagi notFound() 200 beradi).
 * Barcha slug'lar ro'yxati 10 daqiqa xotirada turadi; ro'yxatda bo'lmasa bitta tekshiruv.
 * Backend javob bermasa - sahifa ochilaveradi (xavfsiz tomoni).
 */
const API_URL = process.env.NEXT_PUBLIC_API_URL;
const LIST_TTL_MS = 10 * 60 * 1000;
const SINGLE_TTL_MS = 5 * 60 * 1000;
const TIMEOUT_MS = 2500;

let slugList: { slugs: Set<string>; expires: number } | null = null;
let listPromise: Promise<Set<string> | null> | null = null;
const singleCache = new Map<string, { exists: boolean; expires: number }>();

async function fetchJson(url: string): Promise<{ status: number; body: unknown }> {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), headers: { Accept: "application/json" } });
    return { status: res.status, body: res.ok ? await res.json() : null };
}

async function loadSlugs(): Promise<Set<string> | null> {
    if (slugList && slugList.expires > Date.now()) return slugList.slugs;
    if (!listPromise) {
        listPromise = (async () => {
            try {
                const slugs = new Set<string>();
                for (let page = 1; page <= 20; page++) {
                    const { status, body } = await fetchJson(`${API_URL}/tours?page=${page}&page_size=50&lang=en`);
                    if (status !== 200) return null;
                    const data = body as { items?: { slug: string }[]; total?: number };
                    (data.items ?? []).forEach((t) => slugs.add(t.slug));
                    if (!data.items?.length || slugs.size >= (data.total ?? 0)) break;
                }
                slugList = { slugs, expires: Date.now() + LIST_TTL_MS };
                return slugs;
            } catch {
                return null;
            } finally {
                listPromise = null;
            }
        })();
    }
    return listPromise;
}

export async function tourExists(slug: string): Promise<boolean> {
    if (!API_URL) return true;
    const slugs = await loadSlugs();
    if (slugs?.has(slug)) return true;

    const cached = singleCache.get(slug);
    if (cached && cached.expires > Date.now()) return cached.exists;
    try {
        const { status } = await fetchJson(`${API_URL}/tours/${encodeURIComponent(slug)}?lang=en`);
        if (status !== 404 && status !== 200) return true;
        const exists = status === 200;
        if (singleCache.size > 500) singleCache.clear();
        singleCache.set(slug, { exists, expires: Date.now() + SINGLE_TTL_MS });
        return exists;
    } catch {
        return true;
    }
}
