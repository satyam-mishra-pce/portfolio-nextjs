import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import rehypePrettyCode, { type Options as PrettyCodeOptions } from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import type { ComponentPropsWithoutRef } from "react";
import Pre from "./Pre";
import Callout from "./Callout";
import Figure from "./Figure";
import StatGrid, { Stat } from "./StatGrid";
import Meter from "./Meter";

// Shiki runs here, at build time. The browser gets plain highlighted markup and
// zero highlighting JavaScript. keepBackground is off so the block inherits the
// panel colour defined in globals.css instead of the theme's own.
const prettyCode: PrettyCodeOptions = {
  theme: "vesper",
  keepBackground: false,
  defaultLang: { block: "text", inline: "text" },
};

function Anchor({ href = "", ...props }: ComponentPropsWithoutRef<"a">) {
  const external = /^https?:\/\//.test(href);

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="link-underline text-ivory"
        {...props}
      />
    );
  }

  return <Link href={href} className="link-underline text-ivory" {...props} />;
}

const components = {
  a: Anchor,
  pre: Pre,
  Callout,
  Figure,
  StatGrid,
  Stat,
  Meter,
};

export default function Mdx({ source }: { source: string }) {
  return (
    <div className="prose-ink">
      <MDXRemote
        source={source}
        components={components}
        options={{
          mdxOptions: {
            remarkPlugins: [remarkGfm],
            rehypePlugins: [rehypeSlug, [rehypePrettyCode, prettyCode]],
          },
        }}
      />
    </div>
  );
}
