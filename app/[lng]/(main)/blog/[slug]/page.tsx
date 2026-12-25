import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getT } from "next-i18next/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft, Clock } from "lucide-react";
import { getBlogPostBySlug } from "@/lib/blog-posts";
import { siteConfig } from "@/lib/site-config";
import { blogImageUrl, blogJsonLdString, extractFaq, formatBlogDate } from "@/lib/blog";
import { localeAlternates, localePath, localizedHref } from "@/lib/utils";
import type { BlogPost } from "@/types";

interface Props {
    params: Promise<{ lng: string; slug: string }>;
}

export const revalidate = 600;

export async function generateStaticParams() {
    return [];
}

function loadPost(slug: string, lng: string): Promise<BlogPost | null> {
    return getBlogPostBySlug(slug, lng);
}

/** Bitta tilda yozilgan maqola: canonical o'sha tilga, boshqa tillarga hreflang berilmaydi */
function postAlternates(post: BlogPost, lng: string) {
    const path = `/blog/${post.slug}`;
    if (!post.language) return localeAlternates(lng, path);
    const own = localePath(post.language, path);
    return { canonical: own, languages: { [post.language]: own, "x-default": own } };
}

function absoluteUrl(url: string) {
    return url.startsWith("http") ? url : `${siteConfig.siteUrl}${url}`;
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
    const description = post.meta_description || post.excerpt || excerpt(post.content);
    const image = absoluteUrl(blogImageUrl(post.cover_image) ?? "/images/tours_image.png");
    const alternates = postAlternates(post, lng);
    return {
        // meta_title oxirida "| Discover Stans" bor - sayt shablonini qo'shmaymiz
        title: post.meta_title ? { absolute: post.meta_title } : post.title,
        description,
        alternates,
        openGraph: {
            title: post.meta_title || post.title,
            description,
            type: "article",
            url: alternates.canonical,
            publishedTime: post.published_at ?? undefined,
            modifiedTime: post.updated_at ?? post.published_at ?? undefined,
            images: [{ url: image, alt: post.title }],
        },
        twitter: { card: "summary_large_image", title: post.meta_title || post.title, description, images: [image] },
    };
}

export default async function BlogPostPage({ params }: Props) {
    const { lng, slug } = await params;
    const { t } = await getT("common", { lng });
    const post = await loadPost(slug, lng);
    if (!post) notFound();

    const cover = blogImageUrl(post.cover_image);
    // Muqova matnning o'zida (muallif/litsenziya yozuvi bilan) bo'lsa, tepada qayta ko'rsatmaymiz
    const coverInContent = !!cover && post.content.includes(cover);
    const url = `${siteConfig.siteUrl}${postAlternates(post, lng).canonical}`;
    const published = post.published_at ?? undefined;
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description: post.meta_description || post.excerpt || excerpt(post.content),
        ...(cover ? { image: [absoluteUrl(cover)] } : {}),
        ...(published ? { datePublished: published, dateModified: post.updated_at ?? published } : {}),
        ...(post.category ? { articleSection: post.category } : {}),
        inLanguage: post.language ?? lng,
        mainEntityOfPage: url,
        url,
        author: { "@type": "Organization", name: "Discover Stans", url: siteConfig.siteUrl },
        publisher: {
            "@type": "Organization",
            name: "Discover Stans",
            logo: { "@type": "ImageObject", url: `${siteConfig.siteUrl}/icon.png` },
        },
    };
    const faq = extractFaq(post.content);
    const faqJsonLd = faq.length
        ? {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: faq.map((f) => ({
                  "@type": "Question",
                  name: f.question,
                  acceptedAnswer: { "@type": "Answer", text: f.answer },
              })),
          }
        : null;
    const date = formatBlogDate(post.published_at, lng);

    return (
        <article className="min-h-screen bg-background pt-28 md:pt-36 pb-16">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: blogJsonLdString(jsonLd) }} />
            {faqJsonLd && (
                <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: blogJsonLdString(faqJsonLd) }} />
            )}
            <div className="mx-auto max-w-3xl px-4">
                <Link
                    href={localizedHref(lng, "/blog")}
                    className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-accent mb-6"
                >
                    <ArrowLeft className="h-4 w-4" />
                    {t("blog.back")}
                </Link>
                {post.category && (
                    <p className="text-accent text-sm font-bold tracking-wide uppercase mb-3">{post.category}</p>
                )}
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
                {cover && !coverInContent && (
                    <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl bg-muted">
                        {/* eslint-disable-next-line @next/next/no-img-element -- rasmlar turli hostlardan */}
                        <img src={cover} alt={post.title} className="absolute inset-0 h-full w-full object-cover" />
                    </div>
                )}
                <div
                    className="prose prose-quoteless prose-neutral prose-lg max-w-none mt-10
                        prose-headings:text-primary prose-headings:font-semibold
                        prose-a:text-accent prose-a:no-underline hover:prose-a:underline
                        prose-img:rounded-xl prose-img:mb-2 prose-table:text-base
                        [&_p:has(>img)>em]:block [&_p:has(>img)>em]:text-sm [&_p:has(>img)>em]:text-muted-foreground"
                >
                    {/* Matn Markdown formatida; xom HTML ko'rsatilmaydi (xavfsizlik uchun) */}
                    <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                            // eslint-disable-next-line @next/next/no-img-element -- rasmlar turli hostlardan
                            img: ({ src, alt }) => <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} loading="lazy" decoding="async" />,
                        }}
                    >
                        {post.content}
                    </ReactMarkdown>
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
