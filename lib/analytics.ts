// Google Tag Manager dataLayer'iga event yuborish. GTM hali ulanmagan bo'lsa ham xavfsiz:
// eventlar navbatda turadi va GTM yuklanganda o'qiladi.
type DataLayerEvent = { event: string } & Record<string, unknown>;

declare global {
    interface Window {
        dataLayer?: DataLayerEvent[];
    }
}

export function trackEvent(event: string, params: Record<string, unknown> = {}) {
    if (typeof window === "undefined") return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...params });
}
