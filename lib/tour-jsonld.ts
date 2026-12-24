import type { Tour } from "@/types";
import { getMediaUrl } from "@/lib/media";
import { siteConfig } from "@/lib/site-config";
import { localePath } from "@/lib/utils";

/** Google uchun tur sahifasining tuzilgan ma'lumoti: Product + Offer (+ reyting, agar sharhlar bo'lsa). */
export function buildTourJsonLd(tour: Tour, opts: { lng: string; title: string; description?: string | null }) {
    const url = `${siteConfig.siteUrl}${localePath(opts.lng, `/tours/${tour.slug}`)}`;
    const images = [tour.cover_image, ...(tour.images ?? [])]
        .map((img) => getMediaUrl(img))
        .filter((img, i, all): img is string => !!img && all.indexOf(img) === i);
    if (images.length === 0) images.push(`${siteConfig.siteUrl}/images/tours_image.png`);

    const price = Number(tour.price);
    const ratings = (tour.reviews ?? []).map((r) => Number(r.rating)).filter((r) => r >= 1 && r <= 5);

    const description = (opts.description ?? "").replace(/\s+/g, " ").trim().slice(0, 5000);

    return {
        "@context": "https://schema.org",
        "@type": "Product",
        "@id": `${url}#product`,
        name: opts.title,
        ...(description ? { description } : {}),
        image: images,
        sku: tour.slug,
        category: "Tour",
        brand: { "@type": "Brand", name: "DiscoverStans" },
        url,
        ...(Number.isFinite(price) && price > 0
            ? {
                  offers: {
                      "@type": "Offer",
                      url,
                      price: price.toFixed(2),
                      priceCurrency: tour.currency || "USD",
                      availability: "https://schema.org/InStock",
                      seller: { "@type": "Organization", name: "DiscoverStans", url: siteConfig.siteUrl },
                  },
              }
            : {}),
        ...(ratings.length > 0
            ? {
                  aggregateRating: {
                      "@type": "AggregateRating",
                      ratingValue: (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1),
                      reviewCount: ratings.length,
                      bestRating: 5,
                      worstRating: 1,
                  },
              }
            : {}),
    };
}

/** JSON-LD'ni <script> ichiga xavfsiz qo'yish uchun ("</script>" ni yopib qo'ymasligi uchun). */
export function jsonLdString(data: unknown): string {
    return JSON.stringify(data).replace(/</g, "\\u003c");
}
