"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import PostCard from "./PostCard";
import type { PostMeta } from "@/lib/blog";

const ALL = "All";

/**
 * Filtering is client side over the full set, which is already in the payload.
 * The /blogs/tag/[tag] routes still exist for links and crawlers.
 */
export default function PostList({
  posts,
  tags,
}: {
  posts: PostMeta[];
  tags: { tag: string; count: number }[];
}) {
  const [activeTag, setActiveTag] = useState(ALL);
  const reduce = useReducedMotion();

  const chips = useMemo(
    () => [{ tag: ALL, count: posts.length }, ...tags],
    [posts.length, tags],
  );

  const visible = useMemo(
    () =>
      activeTag === ALL
        ? posts
        : posts.filter((p) =>
            p.tags.some((t) => t.toLowerCase() === activeTag.toLowerCase()),
          ),
    [activeTag, posts],
  );

  return (
    <div>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2 border-b border-ink-line pb-8">
          {chips.map(({ tag, count }) => {
            const isActive = activeTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(tag)}
                aria-pressed={isActive}
                className={`pill relative ${
                  isActive ? "text-ink" : "text-ivory-dim hover:text-ivory"
                }`}
              >
                <span
                  aria-hidden
                  className="absolute inset-0 rounded-full bg-ivory/[0.06]"
                />
                {isActive && (
                  <motion.span
                    layoutId={reduce ? undefined : "tag-chip"}
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-ivory"
                    transition={{
                      type: "spring",
                      stiffness: 460,
                      damping: 32,
                      mass: 0.7,
                    }}
                  />
                )}
                <span className="relative">{tag}</span>
                <span className="pill-count relative">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="divide-y divide-ink-line">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((post) => (
            <motion.div
              key={post.slug}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              <PostCard post={post} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {visible.length === 0 && (
        <p className="py-14 text-ivory-faint">
          Nothing filed under {activeTag} yet.
        </p>
      )}
    </div>
  );
}
