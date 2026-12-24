import Script from "next/script";

// Google Analytics 4. ID Vercel'da NEXT_PUBLIC_GA_ID (G-XXXXXXXXXX) sifatida beriladi;
// bo'sh bo'lsa hech narsa yuklanmaydi. Sahifa almashinuvlarini GA4'ning
// "Enhanced measurement → Page changes based on browser history events" o'zi sanaydi.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export function GoogleAnalytics() {
    if (!GA_ID || !/^G-[A-Z0-9]+$/.test(GA_ID)) return null;
    return (
        <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga4-init" strategy="afterInteractive">
                {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
            </Script>
        </>
    );
}
