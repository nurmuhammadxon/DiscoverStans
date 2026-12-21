import { getT } from "next-i18next/server";
import { LegalDocument } from "@/components/legal/LegalDocument";
import { offerContent } from "@/lib/legal/offer";
import type { Metadata } from "next";
import { localeAlternates, localePath } from "@/lib/utils";

interface Props {
    params: Promise<{ lng: string }>;
}

function resolveOfferLocale(lng: string): "uz" | "en" {
    return lng === "uz" ? "uz" : "en";
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { lng } = await params;
    const { t } = await getT("legal", { lng });

    const title = t("offer_title");
    const description = t("offer_meta_description");

    return {
        title,
        description,
        alternates: localeAlternates(lng, "/oferta"),
        openGraph: { title, description, url: localePath(lng, "/oferta") },
    };
}

export default async function OfferPage({ params }: Props) {
    const { lng } = await params;
    const { t } = await getT("legal", { lng });

    const contentLocale = resolveOfferLocale(lng);
    // Hujjat faqat uz/en tilida — boshqa tillarda inglizcha matn va ogohlantirish
    const isRuFallback = lng !== "uz" && lng !== "en";

    return (
        <LegalDocument
            title={t("offer_title")}
            content={offerContent[contentLocale]}
            ruFallbackNotice={isRuFallback ? t("ru_fallback_notice") : undefined}
        />
    );
}