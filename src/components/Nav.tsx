"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { ProgressiveBlur } from "./ProgressiveBlur";

/**
 * Items with `id` are landing page sections. Items with `href` are real routes.
 * On the landing page the section links stay as bare hashes and an observer
 * drives the slab; anywhere else they become `/#id` and the slab follows the
 * current pathname instead.
 */
type NavLink = { key: string; label: string; id?: string; href?: string };

const links: NavLink[] = [
  { key: "work", label: "Work", id: "work" },
  { key: "skills", label: "Skills", id: "skills" },
  { key: "experience", label: "Experience", id: "experience" },
  { key: "blogs", label: "Writing", href: "/blogs" },
  { key: "education", label: "Education", id: "education" },
  { key: "contact", label: "Contact", id: "contact" },
];

const sections = [
  { id: "top" },
  ...links.filter((l) => l.id).map((l) => ({ id: l.id as string })),
];

export default function Nav() {
  const pathname = usePathname();
  const onLanding = pathname === "/";

  const [observed, setObserved] = useState("");
  const listRef = useRef<HTMLUListElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [slab, setSlab] = useState({ left: 0, width: 0, opacity: 0 });
  const reduceMotion = useReducedMotion();

  // Off the landing page the route decides what is active, so the slab is
  // correct on first paint with no observer and no flash.
  const routeActive = useMemo(() => {
    if (onLanding) return "";
    const match = links.find(
      (l) => l.href && (pathname === l.href || pathname.startsWith(`${l.href}/`)),
    );
    return match?.key ?? "";
  }, [onLanding, pathname]);

  const active = onLanding ? observed : routeActive;

  useEffect(() => {
    if (!onLanding) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setObserved(e.target.id === "top" ? "" : e.target.id);
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );

    sections.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el) io.observe(el);
    });

    return () => io.disconnect();
  }, [onLanding]);

  useEffect(() => {
    const syncSlab = () => {
      const activeItem = active ? itemRefs.current[active] : null;
      const list = listRef.current;

      if (!activeItem || !list) {
        setSlab((current) =>
          current.opacity === 0 ? current : { ...current, opacity: 0 },
        );
        return;
      }

      const itemRect = activeItem.getBoundingClientRect();
      const listRect = list.getBoundingClientRect();

      setSlab({
        left: itemRect.left - listRect.left - 14,
        width: itemRect.width + 28,
        opacity: 1,
      });
    };

    syncSlab();
    window.addEventListener("resize", syncSlab);
    return () => window.removeEventListener("resize", syncSlab);
  }, [active]);

  const hrefFor = (l: NavLink) =>
    l.href ?? (onLanding ? `#${l.id}` : `/#${l.id}`);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* progressive blur backdrop — content blurs as it scrolls beneath */}
      <div className="nav-backdrop pointer-events-none absolute inset-x-0 top-0 h-28">
        <ProgressiveBlur
          position="top"
          height="100%"
          blurLevels={[0.5, 2, 6, 16]}
        />
        <div className="nav-backdrop-gradient absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-ink/70 to-transparent" />
      </div>

      <nav className="relative z-20 flex items-center justify-between px-6 py-3 md:px-9">
        {/* left — wordmark */}
        <Link
          href={onLanding ? "#top" : "/"}
          className="group flex items-center gap-3"
          onClick={() => setObserved("")}
        >
          <span className="relative h-7 w-7 overflow-hidden rounded-full bg-ink-soft ring-1 ring-ink-line transition-transform duration-300 group-hover:scale-95">
            <Image
              src="/me-fg.png"
              alt="Satyam Mishra"
              fill
              sizes="28px"
              className="object-cover object-[50%_18%]"
            />
          </span>
          <span className="text-[15px] font-medium tracking-tight text-ivory">
            Satyam
          </span>
        </Link>

        {/* center — links */}
        <ul
          ref={listRef}
          className="absolute left-1/2 isolate hidden h-10 -translate-x-1/2 items-center gap-5 md:flex lg:gap-8"
        >
          <motion.span
            aria-hidden
            className="pointer-events-none absolute top-1/2 z-0 h-8 -translate-y-1/2 rounded-full border border-white/20 bg-transparent shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_10px_35px_rgba(0,0,0,0.28)] backdrop-blur-xl"
            initial={false}
            animate={{
              left: slab.left,
              width: slab.width,
              opacity: slab.opacity,
            }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : {
                    type: "spring",
                    stiffness: 420,
                    damping: 24,
                    mass: 0.75,
                    velocity: 6,
                  }
            }
          />
          {links.map((l) => (
            <li key={l.key} className="relative z-10">
              <Link
                ref={(node) => {
                  itemRefs.current[l.key] = node;
                }}
                href={hrefFor(l)}
                className={`relative z-10 inline-flex h-10 items-center text-[15px] transition-colors duration-300 ${
                  active === l.key
                    ? "text-ivory"
                    : "text-ivory-dim hover:text-ivory"
                }`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* right — CTA */}
        <Link
          href={onLanding ? "#contact" : "/#contact"}
          className="flex h-8 items-center rounded-full bg-ivory px-4 text-[13px] font-medium text-ink transition-colors duration-300 hover:bg-white"
        >
          Get in touch
        </Link>
      </nav>
    </header>
  );
}
