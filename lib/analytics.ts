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

/**
 * Bron muvaffaqiyatli yuborildi. GA4'da "generate_lead" tavsiya etilgan event -
 * Admin → Events (Key events) bo'limida uni konversiya (key event) deb belgilash kifoya.
 */
export function trackBooking(params: {
    bookingNumber: string;
    tourId: string;
    tourName?: string;
    value: number;
    currency: string;
    refCode?: string | null;
    promoCode?: string | null;
}) {
    const common = {
        currency: params.currency,
        value: params.value,
        booking_number: params.bookingNumber,
        tour_id: params.tourId,
        tour_name: params.tourName,
        ref_code: params.refCode ?? undefined,
        promo_code: params.promoCode ?? undefined,
    };
    trackEvent("generate_lead", common);
    trackEvent("booking_submitted", common);
}
