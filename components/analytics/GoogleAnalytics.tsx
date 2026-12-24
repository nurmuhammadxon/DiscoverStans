import Script from "next/script";

// Google Analytics 4 (sayt: www.discover-stans.uz). ID ochiq ma'lumot, shuning uchun kodda turadi;
// Vercel'da NEXT_PUBLIC_GA_ID berilsa, o'sha ishlatiladi. Teg faqat app/[lng]/layout.tsx da,
// ya'ni har sahifada bir marta. Sahifa almashinuvlarini GA4'ning "Enhanced measurement →
// Page changes based on browser history events" o'zi sanaydi.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-SD82C8MFG6";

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
