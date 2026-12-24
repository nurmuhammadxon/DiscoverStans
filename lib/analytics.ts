// Analitika event'lari: GA4 (gtag) ulangan bo'lsa unga, aks holda faqat dataLayer'ga
// (GTM keyin ulansa ham eventlar navbatda turadi).
type DataLayerEvent = Record<string, unknown>;

declare global {
    interface Window {
        dataLayer?: DataLayerEvent[];
        gtag?: (...args: unknown[]) => void;
    }
}

export function trackEvent(event: string, params: Record<string, unknown> = {}) {
    if (typeof window === "undefined") return;
    // undefined qiymatlarni yubormaymiz (GA4 ularni "(not set)" deb ko'rsatadi)
    const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null));
    if (typeof window.gtag === "function") {
        window.gtag("event", event, clean);
    } else {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event, ...clean });
    }
}

const PURCHASE_SENT_KEY = "ds_ga_purchase_sent";

function alreadySent(id: string): boolean {
    try {
        const sent: string[] = JSON.parse(localStorage.getItem(PURCHASE_SENT_KEY) || "[]");
        return Array.isArray(sent) && sent.includes(id);
    } catch {
        return false;
    }
}

function markSent(id: string) {
    try {
        const sent: string[] = JSON.parse(localStorage.getItem(PURCHASE_SENT_KEY) || "[]");
        const list = Array.isArray(sent) ? sent : [];
        localStorage.setItem(PURCHASE_SENT_KEY, JSON.stringify([...list, id].slice(-20)));
    } catch {
        // localStorage yopiq bo'lsa ham event bir marta yuboriladi (sahifa holati qayta tiklanmaydi)
    }
}

/**
 * Bron backend'da muvaffaqiyatli yaratildi -> GA4 "purchase" (konversiya).
 * Faqat createBooking() javobidan keyin chaqiriladi, tugma bosilganda emas.
 * Bitta bron raqami uchun bir marta yuboriladi (qayta yuklash/takroriy render'da emas).
 * Mijozning ismi, emaili va telefoni yuborilmaydi.
 */
export function trackBooking(params: {
    bookingNumber: string;
    tourId: string;
    tourName?: string;
    value: number;
    refCode?: string | null;
    promoCode?: string | null;
}) {
    if (typeof window === "undefined" || !params.bookingNumber) return;
    if (alreadySent(params.bookingNumber)) return;
    markSent(params.bookingNumber);
    const value = Number.isFinite(params.value) ? params.value : 0;
    trackEvent("purchase", {
        transaction_id: params.bookingNumber,
        value,
        currency: "USD",
        coupon: params.promoCode ?? undefined,
        ref_code: params.refCode ?? undefined,
        items: [
            {
                item_id: params.tourId,
                ...(params.tourName ? { item_name: params.tourName } : {}),
                price: value,
                quantity: 1,
            },
        ],
    });
}
