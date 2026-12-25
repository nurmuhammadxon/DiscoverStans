export const siteConfig = {
    siteUrl: "https://www.discover-stans.uz",

    logo: {
        // Yorug' fonda (to'q yozuv) / to'q fonda (oq yozuv) ishlatiladigan logolar
        src: "/images/logo-dark.png",
        srcLight: "/images/logo-light.png",
        // Mamlakatlar ro'yxati bilan to'liq logo (futer uchun, to'q fonda)
        srcFullLight: "/images/logo-full-light.png",
        // Kvadrat belgi (admin panel, favicon)
        icon: "/icon.png",
        width: 822,
        height: 410,
        alt: "DiscoverStans",
        useImage: true,
        name: "Discover",
        nameHighlight: "Stans",
        initials: "DS",
        subtitle: "Hisobingizga kiring yoki yangi hisob yarating",
    },

    description: {
        uz: "Samarqand va O'zbekiston bo'ylab unutilmas sayohatlar tashkil qilamiz - tarix, madaniyat va mehmondo'stlik bir joyda.",
        ru: "Мы организуем незабываемые путешествия по Самарканду и Узбекистану - история, культура и гостеприимство в одном месте.",
        en: "We organize unforgettable journeys across Samarkand and Uzbekistan - history, culture, and hospitality all in one place.",
    },

    companyName: {
        uz: "DiscoverStans sayohat agentligi",
        ru: "Туристическое агентство DiscoverStans",
        en: "DiscoverStans Travel Agency",
    },

    operator: {
        name: "Xayrullayev Azim",
    },

    contact: {
        email: "discoverstans.uz@gmail.com",
        phone: "+998 99 343 40 94",
        // WhatsApp raqami (faqat raqamlar, wa.me havolasi uchun)
        whatsapp: "998993434094",
        phoneSecondary: "+998 94 873 16 11",
        address: {
            uz: "Samarqand, O'zbekiston",
            ru: "Самарканд, Узбекистан",
            en: "Samarkand, Uzbekistan",
        },
    },

    social: {
        instagram: "https://instagram.com/discoverstans",
        facebook: "https://www.facebook.com/1457849257419496",
        telegram: "https://t.me/discoverstans",
        youtube: "",
        tiktok: "",
        whatsapp: "https://wa.me/998993434094",
    },
};

export type SiteConfig = typeof siteConfig;
export type SupportedLocale = "en" | "ru" | "uz";

export function getLocalizedSiteField(
    field: Record<SupportedLocale, string>,
    lng: string
): string {
    return field[lng as SupportedLocale] ?? field.en;
}