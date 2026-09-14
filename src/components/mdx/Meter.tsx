/**
 * A labelled set of horizontal bars for comparing quantities side by side,
 * like share of tokens vs share of cost. The gap between bars is the point.
 *
 * next-mdx-remote round-trips MDX through hast, so only string props survive.
 * Rows are therefore declared in a single string prop, bars separated by "|"
 * and fields by ";": label;percent or label;percent;accent
 *
 * <Meter title="..." rows="Reported;97|Actually worked;0;accent" />
 */
export default function Meter({
  title,
  rows = "",
}: {
  title: string;
  rows: string;
}) {
  const bars = rows
    .split("|")
    .map((row) => row.split(";").map((s) => s.trim()))
    .filter((fields) => fields[0] && fields[1])
    .map(([label, value, tone]) => ({
      label,
      percent: Math.max(0, Math.min(100, Number(value) || 0)),
      accent: tone === "accent",
    }));

  return (
    <figure className="my-8 rounded-2xl bg-ivory/[0.035] px-5 py-5">
      <figcaption className="label mb-4">{title}</figcaption>
      <div className="space-y-4">
        {bars.map((bar) => (
          <div key={bar.label}>
            <div className="mb-1.5 flex items-baseline justify-between gap-4 text-sm">
              <span className="text-ivory-dim">{bar.label}</span>
              <span
                className={`font-semibold tabular-nums ${
                  bar.accent ? "text-ivory" : "text-ivory-dim"
                }`}
              >
                {bar.percent}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-ink-line/60">
              <div
                className={`h-full rounded-full ${
                  bar.accent ? "bg-ivory" : "bg-ivory-faint"
                }`}
                style={{ width: `${bar.percent}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </figure>
  );
}
