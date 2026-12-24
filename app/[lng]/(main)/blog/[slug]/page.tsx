import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getT } from "next-i18next/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft, Clock } from "lucide-react";
import { getBlogPost } from "@/lib/api";
import { getMediaUrl } from "@/lib/media";
import { siteConfig } from "@/lib/site-config";
import { blogJsonLdString, formatBlogDate } from "@/lib/blog";
import { localeAlternates, localePath, localizedHref } from "@/lib/utils";
import type { BlogPost } from "@/types";

interface Props {
    params: Promise<{ lng: string; slug: string }>;
}

export const revalidate = 600;

async function loadPost(slug: string, lng: string): Promise<BlogPost | null> {
    try {
        const post = await getBlogPost(slug, lng);
        return post && typeof post.content === "string" ? post : null;
    } catch {
        return null;
    }
}

/** Markdown'dan qisqa tavsif (meta description uchun) */
function excerpt(markdown: string, max = 160): string {
    const text = markdown
        .replace(/!\[[^\]]*]\([^)]*\)/g, "")
        .replace(/\[([^\]]*)]\([^)]*\)/g, "$1")
        .replace(/[#>*_`~-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { lng, slug } = await params;
    const post = await loadPost(slug, lng);
    if (!post) return {};
    const description = excerpt(post.content);
    const image = getMediaUrl(post.cover_image) ?? "/images/tours_image.png";
    return {
        title: post.title,
        description,
        alternates: localeAlternates(lng, `/blog/${slug}`),
        openGraph: {
            title: post.title,
            description,
            type: "article",
            url: localePath(lng, `/blog/${slug}`),
            publishedTime: post.published_at ?? undefined,
            images: [{ url: image, alt: post.title }],
        },
        twitter: { card: "summary_large_image", title: post.title, description, images: [image] },
    };
}

export default async function BlogPostPage({ params }: Props) {
    const { lng, slug } = await params;
    const { t } = await getT("common", { lng });
    const post = await loadPost(slug, lng);
    if (!post) notFound();

    const cover = getMediaUrl(post.cover_image);
    const url = `${siteConfig.siteUrl}${localePath(lng, `/blog/${slug}`)}`;
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description: excerpt(post.content),
        ...(cover ? { image: [cover] } : {}),
        ...(post.published_at ? { datePublished: post.published_at } : {}),
        inLanguage: lng,
        mainEntityOfPage: url,
        url,
        author: { "@type": "Organization", name: "DiscoverStans", url: siteConfig.siteUrl },
        publisher: {
            "@type": "Organization",
            name: "DiscoverStans",
            logo: { "@type": "ImageObject", url: `${siteConfig.siteUrl}/icon.png` },
        },
    };
    const date = formatBlogDate(post.published_at, lng);

    return (
        <article className="min-h-screen bg-background pt-28 md:pt-36 pb-16">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: blogJsonLdString(jsonLd) }} />
            <div className="mx-auto max-w-3xl px-4">
                <Link
                    href={localizedHref(lng, "/blog")}
                    className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-accent mb-6"
                >
                    <ArrowLeft className="h-4 w-4" />
                    {t("blog.back")}
                </Link>
                <h1 className="text-3xl md:text-5xl font-semibold text-primary leading-tight">{post.title}</h1>
                <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
                    {date && <time dateTime={post.published_at ?? undefined}>{date}</time>}
                    {post.read_time_minutes ? (
                        <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {t("blog.read_time", { count: post.read_time_minutes })}
                        </span>
                    ) : null}
                </div>
                {cover && (
                    <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl bg-muted">
                        {/* eslint-disable-next-line @next/next/no-img-element -- rasmlar turli hostlardan */}
                        <img src={cover} alt={post.title} className="absolute inset-0 h-full w-full object-cover" />
                    </div>
                )}
                <div
                    className="prose prose-neutral prose-lg max-w-none mt-10
                        prose-headings:text-primary prose-headings:font-semibold
                        prose-a:text-accent prose-a:no-underline hover:prose-a:underline
                        prose-img:rounded-xl"
                >
                    {/* Matn Markdown formatida; xom HTML ko'rsatilmaydi (xavfsizlik uchun) */}
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
                </div>

                <div className="mt-14 rounded-2xl bg-primary px-6 py-8 text-center text-primary-foreground">
                    <p className="text-xl font-semibold">{t("blog.cta_title")}</p>
                    <Link
                        href={localizedHref(lng, "/tours")}
                        className="mt-4 inline-flex rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground hover:opacity-90"
                    >
                        {t("blog.cta_button")}
                    </Link>
                </div>
            </div>
        </article>
    );
}
