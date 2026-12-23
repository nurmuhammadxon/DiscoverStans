import Image from "next/image";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

interface SiteLogoProps {
    imgClassName?: string;
    textClassName?: string;
    highlightClassName?: string;
    fallback?: React.ReactNode;
    /** "dark" — yorug' fon uchun (to'q yozuv), "light" — to'q fon uchun (oq yozuv) */
    variant?: "dark" | "light";
    /** Mamlakatlar ro'yxati bilan to'liq logo (faqat "light") */
    full?: boolean;
    priority?: boolean;
}

function SiteLogo({
    imgClassName,
    textClassName = "text-xl font-bold tracking-tight",
    highlightClassName = "text-accent",
    fallback,
    variant = "dark",
    full = false,
    priority = false,
}: SiteLogoProps = {}) {
    const logo = siteConfig.logo;

    if (logo.useImage) {
        const src = full ? logo.srcFullLight : variant === "light" ? logo.srcLight : logo.src;
        const height = full ? 542 : logo.height;
        return (
            <Image
                src={src}
                alt={logo.alt}
                width={logo.width}
                height={height}
                priority={priority}
                className={cn("w-auto", imgClassName)}
            />
        );
    }

    if (fallback) {
        return <>{fallback}</>;
    }

    return (
        <span className={textClassName}>
            {logo.name}
            <span className={highlightClassName}>{logo.nameHighlight}</span>
        </span>
    );
}

export { SiteLogo };
