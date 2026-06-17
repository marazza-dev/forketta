import { describe, expect, it } from "vitest";

import type { HistoryEntry } from "./historyStore";
import {
  filterEntries,
  formatRelativeTime,
  sortEntries,
} from "./filterAndSort";

const entry = (overrides: Partial<HistoryEntry> = {}): HistoryEntry => ({
  id: "id",
  mealId: "m",
  title: "t",
  image: "i",
  liked: true,
  timestamp: 0,
  inputs: { area: "a", ingredient: "i" },
  ...overrides,
});

describe("filterEntries", () => {
  const entries = [
    entry({ id: "1", liked: true }),
    entry({ id: "2", liked: false }),
    entry({ id: "3", liked: true }),
  ];

  it("returns everything for 'all'", () => {
    expect(filterEntries(entries, "all")).toHaveLength(3);
  });

  it("returns only liked entries", () => {
    const result = filterEntries(entries, "liked");
    expect(result.map((e) => e.id)).toEqual(["1", "3"]);
  });

  it("returns only disliked entries", () => {
    const result = filterEntries(entries, "disliked");
    expect(result.map((e) => e.id)).toEqual(["2"]);
  });

  it("returns an empty array when no entries match", () => {
    expect(filterEntries([entry({ liked: true })], "disliked")).toEqual([]);
  });
});

describe("sortEntries", () => {
  const entries = [
    entry({ id: "a", timestamp: 100 }),
    entry({ id: "b", timestamp: 300 }),
    entry({ id: "c", timestamp: 200 }),
  ];

  it("sorts newest first by default", () => {
    expect(sortEntries(entries, "newest").map((e) => e.id)).toEqual([
      "b",
      "c",
      "a",
    ]);
  });

  it("sorts oldest first when asked", () => {
    expect(sortEntries(entries, "oldest").map((e) => e.id)).toEqual([
      "a",
      "c",
      "b",
    ]);
  });

  it("does not mutate the input array", () => {
    const original = [...entries];
    sortEntries(entries, "newest");
    expect(entries).toEqual(original);
  });
});

describe("formatRelativeTime", () => {
  const now = 1_700_000_000_000;

  it("returns 'just now' for less than a minute", () => {
    expect(formatRelativeTime(now - 30_000, now)).toBe("just now");
  });

  it("returns a minute-scale relative string", () => {
    const out = formatRelativeTime(now - 5 * 60 * 1000, now);
    expect(out).toMatch(/5 minutes ago/);
  });

  it("returns a day-scale relative string", () => {
    const out = formatRelativeTime(now - 2 * 24 * 60 * 60 * 1000, now);
    expect(out).toMatch(/2 days ago/);
  });
});
