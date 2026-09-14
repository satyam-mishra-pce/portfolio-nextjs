import type { ReactNode } from "react";

/**
 * A row of big-number receipts. Built for posts that quote real numbers,
 * so a figure lands as a card instead of getting buried in a paragraph.
 *
 * next-mdx-remote round-trips MDX through hast, so only string props and
 * children survive. Keep every prop a string.
 */
export default function StatGrid({ children }: { children: ReactNode }) {
  return <div className="my-8 grid gap-3 grid-cols-2 sm:grid-cols-4">{children}</div>;
}

export function Stat({
  value,
  label,
  tone,
}: {
  value: string;
  label: string;
  /** "accent" renders the number in the accent colour, for the one stat that matters most. */
  tone?: string;
}) {
  return (
    <div className="rounded-2xl bg-ivory/[0.035] px-4 py-4">
      <p
        className={`text-xl font-semibold tracking-tight sm:text-2xl ${
          tone === "accent" ? "text-ivory" : "text-ivory-dim"
        }`}
      >
        {value}
      </p>
      <p className="mt-1 text-xs leading-snug text-ivory-dim sm:text-sm">{label}</p>
    </div>
  );
}
