import { getAllPosts } from "@/lib/blog";
import { profile } from "@/lib/data";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-static";

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function GET() {
  const posts = getAllPosts().filter((p) => !p.draft);
  const updated = posts[0]?.date;

  const items = posts
    .map((post) => {
      const url = `${siteUrl}/blogs/${post.slug}`;
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(post.summary)}</description>
      <pubDate>${new Date(`${post.date}T09:00:00Z`).toUTCString()}</pubDate>
      <dc:creator>${escapeXml(profile.name)}</dc:creator>
${post.tags.map((t) => `      <category>${escapeXml(t)}</category>`).join("\n")}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(profile.name)} on building software</title>
    <link>${siteUrl}/blogs</link>
    <description>Notes on interfaces, motion, React and Next.js, Web3, and the parts of building software that are hard to get right.</description>
    <language>en-IN</language>
    <managingEditor>${profile.email} (${escapeXml(profile.name)})</managingEditor>
    <atom:link href="${siteUrl}/blogs/rss.xml" rel="self" type="application/rss+xml" />
${updated ? `    <lastBuildDate>${new Date(`${updated}T09:00:00Z`).toUTCString()}</lastBuildDate>` : ""}
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
