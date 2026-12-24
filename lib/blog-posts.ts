import fs from "node:fs";
import path from "node:path";
import { getBlogPost, getBlogPosts } from "@/lib/api";
import type { BlogListItem, BlogPost } from "@/types";

/**
 * Blog maqolalari ikki joydan olinadi:
 *  1. repodagi content/blog/<slug>.md (front matter + Markdown, rasmlar public/images/blog/<slug>/)
 *  2. backend'dagi /blogs API
 * Bir xil slug bo'lsa, repodagi fayl ustun turadi.
 */
const CONTENT_DIR = path.join(process.cwd(), "content", "blog");
const WORDS_PER_MINUTE = 200;

function parseFrontMatter(raw: string): { data: Record<string, string>; body: string } {
    const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw);
    if (!match) return { data: {}, body: raw };
    const data: Record<string, string> = {};
    for (const line of match[1].split(/\r?\n/)) {
        const m = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
        if (!m) continue;
        let value = m[2].trim();
        if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) {
            value = value.slice(1, -1).replace(/\\"/g, '"');
        }
        data[m[1]] = value;
    }
    return { data, body: raw.slice(match[0].length) };
}

function toIsoDate(value?: string): string | null {
    if (!value) return null;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

let cache: BlogPost[] | null = null;

function loadFilePosts(): BlogPost[] {
    if (cache && process.env.NODE_ENV === "production") return cache;
    let files: string[] = [];
    try {
        files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".md"));
    } catch {
        files = [];
    }
    const posts = files.map((file): BlogPost => {
        const { data, body } = parseFrontMatter(fs.readFileSync(path.join(CONTENT_DIR, file), "utf8"));
        const slug = data.slug || file.replace(/\.md$/, "");
        const words = body.split(/\s+/).filter(Boolean).length;
        const cover = data.cover
            ? data.cover.startsWith("/") || data.cover.startsWith("http")
                ? data.cover
                : `/images/blog/${slug}/${data.cover}`
            : null;
        return {
            id: `file:${slug}`,
            slug,
            title: data.title || slug,
            content: body,
            cover_image: cover,
            read_time_minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
            published_at: toIsoDate(data.published || data.updated),
            updated_at: toIsoDate(data.updated || data.published),
            excerpt: data.excerpt || null,
            category: data.category || null,
            meta_title: data.meta_title || null,
            meta_description: data.meta_description || null,
            language: data.language || null,
        };
    });
    cache = posts;
    return posts;
}

function byDateDesc(a: BlogListItem, b: BlogListItem) {
    return (b.published_at ?? "").localeCompare(a.published_at ?? "");
}

export async function getAllBlogPosts(lng: string): Promise<BlogListItem[]> {
    const filePosts = loadFilePosts();
    let apiPosts: BlogListItem[] = [];
    try {
        apiPosts = await getBlogPosts(lng);
    } catch {
        apiPosts = [];
    }
    const seen = new Set(filePosts.map((p) => p.slug));
    // Ro'yxatda matn kerak emas
    const list: BlogListItem[] = filePosts.map((p) => {
        const item: BlogListItem & { content?: string } = { ...p };
        delete item.content;
        return item;
    });
    return [...list, ...apiPosts.filter((p) => !seen.has(p.slug))].sort(byDateDesc);
}

export async function getBlogPostBySlug(slug: string, lng: string): Promise<BlogPost | null> {
    const filePost = loadFilePosts().find((p) => p.slug === slug);
    if (filePost) return filePost;
    try {
        const post = await getBlogPost(slug, lng);
        return post && typeof post.content === "string" ? post : null;
    } catch {
        return null;
    }
}

export function getFileBlogSlugs(): string[] {
    return loadFilePosts().map((p) => p.slug);
}
