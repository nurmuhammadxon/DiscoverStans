import Script from "next/script";

// tawk.to jonli chat oynasi.
// ID'lar tawk.to panelidan olinadi: Administration → Chat Widget → Direct Chat Link
// (https://tawk.to/chat/PROPERTY_ID/WIDGET_ID).
// Vercel'da NEXT_PUBLIC_TAWK_PROPERTY_ID va NEXT_PUBLIC_TAWK_WIDGET_ID qo'shilmaguncha
// komponent hech narsa chiqarmaydi.
const PROPERTY_ID = process.env.NEXT_PUBLIC_TAWK_PROPERTY_ID;
const WIDGET_ID = process.env.NEXT_PUBLIC_TAWK_WIDGET_ID || "default";

export function TawkChat() {
  if (!PROPERTY_ID) return null;

  return (
    <Script id="tawk-to" strategy="lazyOnload">
      {`
        var Tawk_API = Tawk_API || {}, Tawk_LoadStart = new Date();
        (function () {
          var s1 = document.createElement("script");
          s1.async = true;
          s1.src = "https://embed.tawk.to/${PROPERTY_ID}/${WIDGET_ID}";
          s1.charset = "UTF-8";
          s1.setAttribute("crossorigin", "*");
          document.body.appendChild(s1);
        })();
      `}
    </Script>
  );
}
