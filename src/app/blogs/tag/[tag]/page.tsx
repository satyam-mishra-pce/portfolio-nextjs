import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Reveal from "@/components/Reveal";
import PostCard from "@/components/blog/PostCard";
import { getAllTags, getPostsByTag } from "@/lib/blog";
import { siteUrl } from "@/lib/seo";

const COL = "mx-auto w-full max-w-[760px] px-6";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllTags().map(({ tag }) => ({ tag: tag.toLowerCase() }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  const label = decodeURIComponent(tag);
  const title = `Writing on ${label}`;
  const description = `Posts by Satyam Mishra tagged ${label}.`;

  return {
    title,
    description,
    alternates: { canonical: `/blogs/tag/${tag}` },
    openGraph: { title, description, url: `${siteUrl}/blogs/tag/${tag}`, type: "website" },
  };
}

export default async function TagArchive({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  const label = decodeURIComponent(tag);
  const posts = getPostsByTag(label);
  if (posts.length === 0) notFound();

  const tags = getAllTags();

  return (
    <div className="grain relative">
      <Nav />

      <section className="pb-28 pt-[136px] md:pb-36 md:pt-[168px]">
        <div className={COL}>
          <header className="border-b border-ink-line pb-8">
            <Link
              href="/blogs"
              className="text-[13px] text-ivory-faint transition-colors hover:text-ivory"
            >
              All writing
            </Link>
            <h1 className="rise mt-3 font-display text-[clamp(2.25rem,5.5vw,3.25rem)] leading-[1.1] tracking-[-0.02em] text-ivory">
              {label}
            </h1>
            <p className="mt-3 text-[13px] tabular-nums text-ivory-faint">
              {posts.length} {posts.length === 1 ? "post" : "posts"}
            </p>
          </header>

          <Reveal>
            <div className="divide-y divide-ink-line">
              {posts.map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </div>
          </Reveal>

          <Reveal className="mt-14 border-t border-ink-line pt-8">
            <h2 className="label mb-4">Other tags</h2>
            <div className="flex flex-wrap gap-2">
              {tags
                .filter((t) => t.tag.toLowerCase() !== label.toLowerCase())
                .map((t) => (
                  <Link
                    key={t.tag}
                    href={`/blogs/tag/${encodeURIComponent(t.tag.toLowerCase())}`}
                    className="pill pill-quiet"
                  >
                    {t.tag}
                    <span className="pill-count">{t.count}</span>
                  </Link>
                ))}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
