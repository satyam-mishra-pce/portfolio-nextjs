"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Heading } from "@/lib/blog";

/**
 * Sticky outline in the left gutter, xl and up only.
 *
 * There is deliberately no narrow screen version. A collapsed accordion above
 * a short article is furniture the reader has to dismiss before reaching the
 * thing they came for, and scrolling is already the cheaper way to skim on a
 * phone. The rail appears when there is idle gutter to put it in.
 */
export default function TableOfContents({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState(headings[0]?.slug ?? "");
  const reduce = useReducedMotion();

  useEffect(() => {
    if (headings.length === 0) return;

    // Derived from live positions rather than IntersectionObserver entries. An
    // observer only reports what changed, which goes wrong at the bottom of a
    // page where the final heading may never re-fire.
    let frame = 0;

    const compute = () => {
      frame = 0;
      const LINE = 140; // just below the fixed header

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 80;
      if (atBottom) {
        setActive(headings[headings.length - 1].slug);
        return;
      }

      let current = headings[0].slug;
      for (const h of headings) {
        const el = document.getElementById(h.slug);
        if (el && el.getBoundingClientRect().top <= LINE) current = h.slug;
        else break;
      }
      setActive(current);
    };

    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [headings]);

  if (headings.length < 2) return null;

  return (
    <nav
      aria-label="On this page"
      className="sticky top-28 max-h-[calc(100vh-9rem)] overflow-y-auto"
    >
      <ul className="relative border-l border-ink-line">
        {headings.map((h) => {
          const isActive = active === h.slug;
          return (
            <li key={h.slug} className="relative">
              {isActive && (
                <motion.span
                  layoutId={reduce ? undefined : "toc-marker"}
                  aria-hidden
                  // inset-y instead of top-1/2 plus a translate, because motion
                  // writes its own transform during a layout animation and
                  // would overwrite the centring.
                  className="absolute inset-y-1 -left-px w-px bg-ivory"
                  transition={{ type: "spring", stiffness: 500, damping: 36 }}
                />
              )}
              <a
                href={`#${h.slug}`}
                className={`block py-1.5 text-[13px] leading-snug transition-colors duration-300 ${
                  h.depth === 3 ? "pl-7" : "pl-4"
                } ${isActive ? "text-ivory" : "text-ivory-faint hover:text-ivory-dim"}`}
              >
                {h.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
