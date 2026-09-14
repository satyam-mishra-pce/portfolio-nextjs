import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Reveal from "@/components/Reveal";
import PostList from "@/components/blog/PostList";
import { getAllPosts, getAllTags } from "@/lib/blog";
import { profile } from "@/lib/data";
import { ogImageUrl, siteUrl } from "@/lib/seo";

const COL = "mx-auto w-full max-w-[760px] px-6";

const title = "Writing";
const description =
  "Notes from Satyam Mishra on interfaces, motion, React and Next.js, Web3, and the parts of building software that are hard to get right.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/blogs",
    types: { "application/rss+xml": `${siteUrl}/blogs/rss.xml` },
  },
  openGraph: {
    title: `${title} | ${profile.name}`,
    description,
    url: `${siteUrl}/blogs`,
    type: "website",
    images: [ogImageUrl],
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function BlogsIndex() {
  const posts = getAllPosts();
  const tags = getAllTags();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${siteUrl}/blogs#blog`,
    url: `${siteUrl}/blogs`,
    name: `${profile.name} on building software`,
    description,
    inLanguage: "en-IN",
    author: { "@type": "Person", name: profile.name, url: siteUrl },
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.summary,
      datePublished: post.date,
      dateModified: post.updated ?? post.date,
      url: `${siteUrl}/blogs/${post.slug}`,
      keywords: post.tags.join(", "),
      author: { "@type": "Person", name: profile.name },
    })),
  };

  return (
    <div className="grain relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Nav />

      <section className="pb-28 pt-[136px] md:pb-36 md:pt-[168px]">
        <div className={COL}>
          {/* Heading, one line of intent, and the count. Nothing here needs to
              announce itself louder than the posts underneath it. */}
          <header className="pb-10">
            <h1
              className="rise font-display text-[clamp(2.25rem,5.5vw,3.25rem)] leading-[1.1] tracking-[-0.02em] text-ivory"
              style={{ ["--rise-delay" as string]: "40ms" }}
            >
              Writing
            </h1>
            <p
              className="rise mt-4 max-w-[52ch] text-lg leading-relaxed text-ivory-dim"
              style={{ ["--rise-delay" as string]: "140ms" }}
            >
              Things I figured out the slow way. Interfaces, motion, the odd
              rabbit hole, and whatever I am currently convinced everyone is
              doing wrong.
            </p>
            <p
              className="rise mt-5 flex items-center gap-3 text-[13px] text-ivory-faint"
              style={{ ["--rise-delay" as string]: "240ms" }}
            >
              <span className="tabular-nums">
                {posts.length} {posts.length === 1 ? "post" : "posts"}
              </span>
              <span aria-hidden>·</span>
              <a
                href="/blogs/rss.xml"
                className="link-underline transition-colors hover:text-ivory"
              >
                RSS
              </a>
            </p>
          </header>

          {posts.length === 0 ? (
            <p className="border-t border-ink-line py-20 text-ivory-faint">
              Nothing published yet. Come back soon.
            </p>
          ) : (
            <Reveal>
              <PostList posts={posts} tags={tags} />
            </Reveal>
          )}
        </div>
      </section>
    </div>
  );
}
