// Pinned time zone: pages are pre-rendered on a build server (UTC on Vercel) and then hydrated in the
// visitor's browser. Formatting in the local zone made a late-evening UTC timestamp a different day
// on each side, which broke hydration (React #418). Indian time matches where Vraj works.
const timeZone = "Asia/Kolkata";
const monthYear = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone });
const dayMonthYear = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone });

export function formatMonthYear(iso: string): string {
  return monthYear.format(new Date(iso));
}

export function formatDate(iso: string): string {
  return dayMonthYear.format(new Date(iso));
}

/** "3 days ago", "2 months ago" — for recently updated repositories. */
export function timeAgo(iso: string, now = Date.now()): string {
  const seconds = Math.max(0, (now - new Date(iso).getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, size] of units) {
    if (seconds >= size) return rtf.format(-Math.floor(seconds / size), unit);
  }
  return "just now";
}

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}
