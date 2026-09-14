"use client";

import { useRef, useState, type ComponentPropsWithoutRef } from "react";

/**
 * Wraps every fenced code block. The copy button reads textContent off the
 * rendered <pre> rather than taking the source as a prop, so the highlighted
 * markup never has to be serialised twice into the payload.
 */
export default function Pre({
  children,
  ...props
}: ComponentPropsWithoutRef<"pre">) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  async function copy() {
    const text = ref.current?.textContent ?? "";
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard is blocked (insecure origin, denied permission). Say nothing.
    }
  }

  return (
    <div className="group/code relative my-7">
      <div className="absolute right-3 top-3 z-10">
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Copied" : "Copy code"}
          className="flex h-7 w-7 items-center justify-center rounded-md bg-ivory/[0.06] text-ivory-dim opacity-0 transition-all duration-200 hover:bg-ivory/[0.12] hover:text-ivory focus-visible:opacity-100 group-hover/code:opacity-100"
        >
          {copied ? (
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden>
              <path
                d="M3 8.5 6.2 11.5 13 4.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden>
              <rect
                x="5.25"
                y="5.25"
                width="8"
                height="8"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <path
                d="M10.75 3.4A2 2 0 0 0 8.9 2.25H4.5a2.25 2.25 0 0 0-2.25 2.25v4.4A2 2 0 0 0 3.4 10.75"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </div>

      <pre ref={ref} {...props}>
        {children}
      </pre>
    </div>
  );
}
