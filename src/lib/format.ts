// Kept separate from lib/blog.ts on purpose. Client components need formatDate,
// and blog.ts imports node:fs, which cannot be bundled for the browser.

export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
