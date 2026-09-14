import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import GithubSlugger from "github-slugger";

export { formatDate } from "./format";

// ── Posts live as MDX files on disk. Everything here runs at build time only,
//    so none of this code or its deps reach the browser. ──

const BLOG_DIR = path.join(process.cwd(), "src/content/blog");

export type PostFrontmatter = {
  title: string;
  summary: string;
  /** ISO date, e.g. 2026-02-14 */
  date: string;
  /** ISO date of the last meaningful edit. Optional. */
  updated?: string;
  tags: string[];
  /** A 3D icon from /public/icons, matching the rest of the site. */
  icon: string;
  draft?: boolean;
};

export type Heading = { depth: 2 | 3; text: string; slug: string };

export type Post = PostFrontmatter & {
  slug: string;
  content: string;
  readingMinutes: number;
  headings: Heading[];
};

export type PostMeta = Omit<Post, "content" | "headings">;

/** Drafts are visible while you write and disappear from production builds. */
const showDrafts = process.env.NODE_ENV === "development";

function readingMinutes(markdown: string) {
  const words = markdown
    .replace(/```[\s\S]*?```/g, "") // code blocks skew the count badly
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/**
 * Pull h2 and h3 for the table of contents. Deliberately a regex over the raw
 * source rather than an AST pass, because we only want top level ATX headings
 * and never ones inside fenced code.
 */
function extractHeadings(markdown: string): Heading[] {
  const slugger = new GithubSlugger();
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, "");
  const out: Heading[] = [];

  for (const line of withoutCode.split("\n")) {
    const match = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
    if (!match) continue;
    const text = match[2].replace(/`/g, "");
    out.push({
      depth: match[1].length as 2 | 3,
      text,
      slug: slugger.slug(text),
    });
  }

  return out;
}

/**
 * YAML turns an unquoted `2026-02-14` into a Date, not a string. Everything
 * downstream (sorting, JSON-LD, RSS, <time datetime>) wants a plain ISO day, so
 * normalise once here and accept either form in the frontmatter.
 */
function toIsoDate(value: unknown, filename: string): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 10);
  }
  throw new Error(
    `${filename} has an unreadable date. Use YYYY-MM-DD, e.g. date: 2026-02-14.`,
  );
}

/** Filename is `YYYY-MM-some-title.mdx`; the slug drops the date prefix. */
function slugFromFilename(filename: string) {
  return filename.replace(/\.mdx?$/, "").replace(/^\d{4}-\d{2}-/, "");
}

function parseFile(filename: string): Post {
  const raw = fs.readFileSync(path.join(BLOG_DIR, filename), "utf8");
  const { data, content } = matter(raw);
  const fm = data as PostFrontmatter;

  if (!fm.title || !fm.summary || !fm.date) {
    throw new Error(
      `${filename} is missing required frontmatter (title, summary, date).`,
    );
  }

  return {
    ...fm,
    date: toIsoDate(fm.date, filename),
    updated: fm.updated ? toIsoDate(fm.updated, filename) : undefined,
    tags: fm.tags ?? [],
    icon: fm.icon ?? "/icons/sketchbook.png",
    slug: slugFromFilename(filename),
    content,
    readingMinutes: readingMinutes(content),
    headings: extractHeadings(content),
  };
}

let cache: Post[] | null = null;

function loadAll(): Post[] {
  if (cache) return cache;
  if (!fs.existsSync(BLOG_DIR)) return [];

  const posts = fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith(".mdx") || f.endsWith(".md"))
    .map(parseFile)
    .filter((p) => showDrafts || !p.draft)
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  cache = posts;
  return posts;
}

const toMeta = ({ content, headings, ...meta }: Post): PostMeta => {
  void content;
  void headings;
  return meta;
};

export function getAllPosts(): PostMeta[] {
  return loadAll().map(toMeta);
}

export function getPost(slug: string): Post | undefined {
  return loadAll().find((p) => p.slug === slug);
}

export function getAllTags(): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of loadAll()) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function getPostsByTag(tag: string): PostMeta[] {
  const wanted = tag.toLowerCase();
  return getAllPosts().filter((p) =>
    p.tags.some((t) => t.toLowerCase() === wanted),
  );
}

/** Neighbours in publication order. `next` is the newer post. */
export function getAdjacent(slug: string) {
  const posts = getAllPosts();
  const i = posts.findIndex((p) => p.slug === slug);
  return {
    next: i > 0 ? posts[i - 1] : undefined,
    prev: i >= 0 && i < posts.length - 1 ? posts[i + 1] : undefined,
  };
}
