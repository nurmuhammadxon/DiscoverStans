import Link from "next/link";
import { Clock } from "lucide-react";
import type { BlogListItem } from "@/types";
import { blogImageUrl } from "@/lib/blog";

export function BlogCard({
    post,
    href,
    readTimeLabel,
    dateLabel,
}: {
    post: BlogListItem;
    href: string;
    readTimeLabel?: string;
    dateLabel?: string;
}) {
    const cover = blogImageUrl(post.cover_image) ?? "/images/tours_image.png";
    return (
        <Link
            href={href}
            className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-lg"
        >
            <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element -- rasmlar turli hostlardan (tur kartalaridagidek) */}
                <img
                    src={cover}
                    alt={post.title}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
            </div>
            <div className="flex flex-1 flex-col gap-3 p-5">
                {post.category && (
                    <span className="text-xs font-bold uppercase tracking-wide text-accent">{post.category}</span>
                )}
                <h2 className="text-lg font-semibold leading-snug text-primary group-hover:text-accent transition-colors">
                    {post.title}
                </h2>
                {post.excerpt && <p className="text-sm text-muted-foreground line-clamp-3">{post.excerpt}</p>}
                <div className="mt-auto flex items-center gap-3 text-xs text-muted-foreground">
                    {dateLabel && <time dateTime={post.published_at ?? undefined}>{dateLabel}</time>}
                    {readTimeLabel && (
                        <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {readTimeLabel}
                        </span>
                    )}
                </div>
            </div>
        </Link>
    );
}
