import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { PostMeta } from "@/lib/blog";

/**
 * Every post in every list renders as this one row. There is no separate
 * treatment for the newest or a featured post: the list is already in date
 * order, so a second visual language for the top item only tells the reader
 * something the position already told them.
 *
 * Separation comes from the divider between rows, not from a box around each
 * one, so hovering changes text and icon rather than drawing an outline.
 */
export default function PostCard({ post }: { post: PostMeta }) {
  return (
    <Link
      href={`/blogs/${post.slug}`}
      className="group flex items-start gap-5 py-7 sm:gap-6"
    >
      <span className="relative flex h-11 w-11 shrink-0 items-center justify-center sm:h-12 sm:w-12">
        <Image
          src={post.icon}
          alt=""
          aria-hidden
          width={128}
          height={128}
          className="pointer-events-none absolute inset-0 m-auto h-4/5 w-4/5 select-none object-contain opacity-40 blur-md"
        />
        <Image
          src={post.icon}
          alt=""
          aria-hidden
          width={128}
          height={128}
          className="relative h-full w-full select-none object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </span>

      <div className="min-w-0 flex-1">
        <h3 className="text-[1.15rem] font-medium leading-snug tracking-tight text-ivory">
          {post.title}
        </h3>
        <p className="mt-1.5 max-w-[58ch] text-[0.95rem] leading-relaxed text-ivory-dim transition-colors duration-300 group-hover:text-ivory">
          {post.summary}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-ivory-faint sm:hidden">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span aria-hidden>·</span>
          <span>{post.readingMinutes} min</span>
          {post.draft && (
            <>
              <span aria-hidden>·</span>
              <span className="text-amber-300">draft</span>
            </>
          )}
        </div>
      </div>

      <div className="hidden shrink-0 pt-1 text-right text-[13px] leading-relaxed text-ivory-faint sm:block">
        <time dateTime={post.date} className="block tabular-nums">
          {formatDate(post.date)}
        </time>
        <span className="mt-0.5 block tabular-nums">
          {post.readingMinutes} min
        </span>
        {post.draft && <span className="mt-0.5 block text-amber-300">draft</span>}
      </div>
    </Link>
  );
}
