import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Reveal from "@/components/Reveal";
import Button from "@/components/Button";
import Chevron from "@/components/Chevron";
import { ProgressiveBlur } from "@/components/ProgressiveBlur";
import Mdx from "@/components/mdx/Mdx";
import TableOfContents from "@/components/blog/TableOfContents";
import { formatDate, getAdjacent, getAllPosts, getPost } from "@/lib/blog";
import { profile } from "@/lib/data";
import { siteUrl } from "@/lib/seo";

// Only known slugs render; anything else 404s, same as the experience route.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};

  const url = `${siteUrl}/blogs/${post.slug}`;
  const image = `${url}/opengraph-image`;

  return {
    title: post.title,
    description: post.summary,
    keywords: post.tags,
    authors: [{ name: profile.name, url: siteUrl }],
    alternates: { canonical: `/blogs/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.summary,
      url,
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [profile.name],
      tags: post.tags,
      images: [{ url: image, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.summary,
      images: [image],
    },
    robots: post.draft ? { index: false, follow: false } : undefined,
  };
}

export default async function BlogPost({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const { prev, next } = getAdjacent(post.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${siteUrl}/blogs/${post.slug}#post`,
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    keywords: post.tags.join(", "),
    wordCount: post.content.split(/\s+/).length,
    inLanguage: "en-IN",
    mainEntityOfPage: `${siteUrl}/blogs/${post.slug}`,
    image: `${siteUrl}/blogs/${post.slug}/opengraph-image`,
    author: { "@type": "Person", name: profile.name, url: siteUrl },
    publisher: { "@type": "Person", name: profile.name, url: siteUrl },
    isPartOf: { "@id": `${siteUrl}/blogs#blog` },
  };

  return (
    <div className="grain relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Reading progress. Scroll driven, CSS only, see .read-progress in
          globals.css. It is a sibling of the header rather than a child so the
          blur backdrop cannot paint over it, and it rides the very top edge of
          the viewport so it reads as a property of the window instead of a
          border hanging under the toolbar. */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px]"
      >
        <div className="read-progress h-full w-full" />
      </div>

      {/* top bar — same blur backdrop as the landing nav */}
      <header className="fixed inset-x-0 top-0 z-50">
        <div className="nav-backdrop pointer-events-none absolute inset-x-0 top-0 h-28">
          <ProgressiveBlur position="top" height="100%" blurLevels={[0.5, 2, 6, 16]} />
          <div className="nav-backdrop-gradient absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-ink/70 to-transparent" />
        </div>

        <nav className="relative z-20 flex items-center justify-between gap-4 px-6 py-3 md:px-9">
          <Button href="/blogs" variant="secondary" size="sm">
            <Chevron
              dir="left"
              size={15}
              className="transition-transform duration-300 group-hover:-translate-x-0.5"
            />
            Back to writing
          </Button>
          <span className="hidden truncate text-[13px] text-ivory-faint sm:block">
            {post.readingMinutes} min read
          </span>
        </nav>
      </header>

      <article className="px-3 pb-3 pt-[56px] md:px-5 md:pb-5">
        <div className="relative overflow-x-clip rounded-[28px] bg-[#131318] py-20 md:py-28">
          <div className="mx-auto w-full max-w-[1180px] px-6">
            <div className="xl:grid xl:grid-cols-[210px_minmax(0,720px)] xl:justify-center xl:gap-14">
              {/* left gutter — sticky outline on wide screens only */}
              <div className="hidden xl:block">
                <TableOfContents headings={post.headings} />
              </div>

              <div className="mx-auto w-full max-w-[720px] xl:mx-0">
                {/* ── header ── */}
                <Reveal>
                  <div className="flex items-center gap-4">
                    <span className="relative flex h-12 w-12 shrink-0 items-center justify-center">
                      <Image
                        src={post.icon}
                        alt=""
                        aria-hidden
                        width={128}
                        height={128}
                        className="pointer-events-none absolute inset-0 m-auto h-9 w-9 select-none object-contain opacity-50 blur-sm"
                      />
                      <Image
                        src={post.icon}
                        alt=""
                        aria-hidden
                        width={128}
                        height={128}
                        className="relative h-8 w-8 select-none object-contain drop-shadow-[0_3px_8px_rgba(0,0,0,0.5)]"
                      />
                    </span>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-ivory-faint">
                      <time dateTime={post.date}>{formatDate(post.date)}</time>
                      <span aria-hidden>·</span>
                      <span>{post.readingMinutes} min read</span>
                      {post.draft && (
                        <>
                          <span aria-hidden>·</span>
                          <span className="text-amber-300">draft</span>
                        </>
                      )}
                    </div>
                  </div>

                  <h1 className="mt-5 font-display text-[clamp(2.25rem,5.5vw,3.25rem)] leading-[1.1] tracking-[-0.02em] text-ivory">
                    {post.title}
                  </h1>
                  <p className="mt-4 max-w-[54ch] text-lg leading-relaxed text-ivory-dim">
                    {post.summary}
                  </p>

                  {post.tags.length > 0 && (
                    <div className="mt-6 flex flex-wrap gap-2">
                      {post.tags.map((tag) => (
                        <Link
                          key={tag}
                          href={`/blogs/tag/${encodeURIComponent(tag.toLowerCase())}`}
                          className="pill pill-quiet"
                        >
                          {tag}
                        </Link>
                      ))}
                    </div>
                  )}

                  {post.updated && post.updated !== post.date && (
                    <p className="mt-5 text-[13px] text-ivory-faint">
                      Updated {formatDate(post.updated)}
                    </p>
                  )}
                </Reveal>

                {/* ── body ── */}
                <div className="mt-12 border-t border-ink-line pt-10">
                  <Mdx source={post.content} />
                </div>

                {/* ── keep reading ── */}
                {(prev || next) && (
                  <Reveal className="mt-20 border-t border-ink-line pt-10">
                    <h2 className="label mb-1">Keep reading</h2>
                    {/* Same divided rows as the index, so arriving here feels
                        like the list continuing rather than a new component. */}
                    <div className="divide-y divide-ink-line">
                      {[
                        { post: next, dir: "Newer" as const },
                        { post: prev, dir: "Older" as const },
                      ].map(({ post: p, dir }) =>
                        p ? (
                          <Link
                            key={p.slug}
                            href={`/blogs/${p.slug}`}
                            className="group flex items-baseline gap-5 py-5"
                          >
                            <span className="w-12 shrink-0 text-[13px] text-ivory-faint">
                              {dir}
                            </span>
                            <span className="min-w-0 flex-1 font-medium leading-snug text-ivory-dim transition-colors duration-300 group-hover:text-ivory">
                              {p.title}
                            </span>
                            <span className="hidden shrink-0 text-[13px] tabular-nums text-ivory-faint sm:block">
                              {p.readingMinutes} min
                            </span>
                          </Link>
                        ) : null,
                      )}
                    </div>
                  </Reveal>
                )}

                {/* ── footer ── */}
                <Reveal className="mt-14 flex flex-wrap items-center gap-3 border-t border-ink-line pt-8">
                  <Button href="/blogs" variant="secondary" size="sm">
                    <Chevron
                      dir="left"
                      size={15}
                      className="transition-transform duration-300 group-hover:-translate-x-0.5"
                    />
                    All writing
                  </Button>
                  <a
                    href="/blogs/rss.xml"
                    className="link-underline text-[13px] text-ivory-faint transition-colors hover:text-ivory"
                  >
                    RSS
                  </a>
                </Reveal>
              </div>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
