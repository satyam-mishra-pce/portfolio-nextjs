import type { ReactNode } from "react";

type Tone = "note" | "warn" | "tip";

const labels: Record<Tone, string> = {
  note: "Note",
  warn: "Careful",
  tip: "Worth knowing",
};

/**
 * An aside inside the prose. Separated by surface and a label, not by a
 * coloured rule, so it stays inside the site's ink and ivory palette and does
 * not read as an alert component borrowed from a docs framework.
 */
export default function Callout({
  tone = "note",
  title,
  children,
}: {
  tone?: Tone;
  title?: string;
  children: ReactNode;
}) {
  return (
    <aside className="my-8 rounded-2xl bg-ivory/[0.035] px-6 py-5">
      <p className="label mb-2.5">{title ?? labels[tone]}</p>
      <div className="[&>*:last-child]:mb-0 [&>p]:mb-3 [&>p]:text-[0.975rem] [&>p]:leading-relaxed [&>p]:text-ivory-dim">
        {children}
      </div>
    </aside>
  );
}
