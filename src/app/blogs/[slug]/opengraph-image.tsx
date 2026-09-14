import { ImageResponse } from "next/og";
import { formatDate, getAllPosts, getPost } from "@/lib/blog";
import { profile } from "@/lib/data";

export const alt = "Blog post by Satyam Mishra";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Cards are generated at build time, one per post, so sharing a link never
// costs a cold render.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPost(slug);

  const title = post?.title ?? "Writing";
  const meta = post
    ? `${formatDate(post.date)}   ·   ${post.readingMinutes} min read`
    : profile.role;

  // Long titles need to shrink or they overflow the card.
  const fontSize = title.length > 70 ? 62 : title.length > 44 ? 76 : 92;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#08080a",
          color: "#e9e9ee",
          padding: "72px",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            color: "#9a9aa4",
            fontSize: 26,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
          }}
        >
          <span>Writing</span>
          <span>satyx.dev</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize,
              letterSpacing: "-0.04em",
              lineHeight: 1.05,
              fontWeight: 700,
              maxWidth: 1000,
            }}
          >
            {title}
          </div>
          {post?.summary && (
            <div
              style={{
                marginTop: 28,
                maxWidth: 900,
                color: "#9a9aa4",
                fontSize: 30,
                lineHeight: 1.35,
              }}
            >
              {post.summary.length > 150
                ? `${post.summary.slice(0, 150).trimEnd()}...`
                : post.summary}
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            color: "#9a9aa4",
            fontSize: 26,
          }}
        >
          <span>{profile.name}</span>
          <span>{meta}</span>
        </div>

        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: "100%",
            height: 8,
            background: "#3b6cf5",
          }}
        />
      </div>
    ),
    { ...size },
  );
}
