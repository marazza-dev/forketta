import type { HistoryEntry } from "./historyStore";

export type HistoryFilter = "all" | "liked" | "disliked";
export type HistorySort = "newest" | "oldest";

export function filterEntries(
  entries: HistoryEntry[],
  filter: HistoryFilter,
): HistoryEntry[] {
  if (filter === "all") return entries;
  const wantLiked = filter === "liked";
  return entries.filter((e) => e.liked === wantLiked);
}

export function sortEntries(
  entries: HistoryEntry[],
  order: HistorySort,
): HistoryEntry[] {
  const sorted = [...entries].sort((a, b) => b.timestamp - a.timestamp);
  return order === "newest" ? sorted : sorted.reverse();
}

export function formatRelativeTime(
  timestamp: number,
  now: number = Date.now(),
): string {
  const diffSec = (timestamp - now) / 1000;
  const abs = Math.abs(diffSec);
  if (abs < 60) return "just now";

  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (abs < 3600) return rtf.format(Math.round(diffSec / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), "hour");
  if (abs < 604800) return rtf.format(Math.round(diffSec / 86400), "day");
  if (abs < 2592000) return rtf.format(Math.round(diffSec / 604800), "week");
  if (abs < 31536000) return rtf.format(Math.round(diffSec / 2592000), "month");
  return rtf.format(Math.round(diffSec / 31536000), "year");
}
