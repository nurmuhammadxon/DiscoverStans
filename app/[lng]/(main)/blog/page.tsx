import type { Metadata } from "next";
import { getT } from "next-i18next/server";
import { BookOpen } from "lucide-react";
import { getBlogPosts } from "@/lib/api";
import { localeAlternates, localePath, localizedHref } from "@/lib/utils";
import { BlogCard } from "@/components/blog/BlogCard";
import type { BlogListItem } from "@/types";
import { formatBlogDate } from "@/lib/blog";

interface Props {
    params: Promise<{ lng: string }>;
}

// Yangi maqolalar ko'pi bilan 10 daqiqada ko'rinadi
export const revalidate = 600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { lng } = await params;
    const { t } = await getT("common", { lng });
    const title = t("blog.meta_title");
    const description = t("blog.meta_description");
    return {
        title,
        description,
        alternates: localeAlternates(lng, "/blog"),
        openGraph: { title, description, url: localePath(lng, "/blog") },
    };
}

export default async function BlogPage({ params }: Props) {
    const { lng } = await params;
    const { t } = await getT("common", { lng });

    let posts: BlogListItem[] = [];
    try {
        posts = await getBlogPosts(lng);
    } catch {
        posts = [];
    }

    return (
        <section className="min-h-screen bg-background pt-28 md:pt-36 pb-16">
            <div className="mx-auto max-w-6xl px-4">
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 text-accent text-sm font-bold tracking-wide uppercase mb-4">
                        <BookOpen className="h-4 w-4" />
                        {t("blog.eyebrow")}
                    </div>
                    <h1 className="text-4xl md:text-5xl font-semibold text-primary leading-tight">{t("blog.title")}</h1>
                    <p className="mt-4 text-muted-foreground text-lg max-w-2xl mx-auto">{t("blog.subtitle")}</p>
                </div>

                {posts.length === 0 ? (
                    <p className="text-center text-muted-foreground py-16">{t("blog.empty")}</p>
                ) : (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {posts.map((post) => (
                            <BlogCard
                                key={post.id}
                                post={post}
                                href={localizedHref(lng, `/blog/${post.slug}`)}
                                dateLabel={formatBlogDate(post.published_at, lng)}
                                readTimeLabel={
                                    post.read_time_minutes ? t("blog.read_time", { count: post.read_time_minutes }) : undefined
                                }
                            />
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
