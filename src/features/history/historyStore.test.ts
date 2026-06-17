import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import type { useHistoryStore as UseHistoryStoreType } from "./historyStore";

const sample = {
  mealId: "52772",
  title: "Teriyaki Chicken Casserole",
  image: "https://example.com/img.jpg",
  liked: true,
  inputs: { area: "Japanese", ingredient: "Chicken" },
};

let useHistoryStore: typeof UseHistoryStoreType;

beforeAll(async () => {
  const mem = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, String(v));
    },
    removeItem: (k: string) => {
      mem.delete(k);
    },
    clear: () => {
      mem.clear();
    },
    key: (i: number) => Array.from(mem.keys())[i] ?? null,
    get length() {
      return mem.size;
    },
  });
  ({ useHistoryStore } = await import("./historyStore"));
});

afterAll(() => {
  vi.unstubAllGlobals();
});

describe("historyStore", () => {
  beforeEach(() => {
    useHistoryStore.getState().clear();
    window.localStorage.clear();
  });

  it("starts empty", () => {
    expect(useHistoryStore.getState().entries).toEqual([]);
  });

  it("adds an entry with a generated id and timestamp", () => {
    useHistoryStore.getState().add(sample);
    const entries = useHistoryStore.getState().entries;
    expect(entries).toHaveLength(1);
    expect(entries[0].mealId).toBe("52772");
    expect(entries[0].id).toBeTruthy();
    expect(entries[0].timestamp).toBeGreaterThan(0);
  });

  it("prepends new entries so the newest is first", () => {
    useHistoryStore.getState().add({ ...sample, title: "First" });
    useHistoryStore.getState().add({ ...sample, title: "Second" });
    const entries = useHistoryStore.getState().entries;
    expect(entries[0].title).toBe("Second");
    expect(entries[1].title).toBe("First");
  });

  it("removes an entry by id", () => {
    useHistoryStore.getState().add(sample);
    const id = useHistoryStore.getState().entries[0].id;
    useHistoryStore.getState().remove(id);
    expect(useHistoryStore.getState().entries).toEqual([]);
  });

  it("clears all entries", () => {
    useHistoryStore.getState().add(sample);
    useHistoryStore.getState().add(sample);
    useHistoryStore.getState().clear();
    expect(useHistoryStore.getState().entries).toEqual([]);
  });

  it("persists entries to localStorage", () => {
    useHistoryStore.getState().add(sample);
    const raw = window.localStorage.getItem("forketta-history");
    expect(raw).toBeTruthy();
    const parsed = JSON.parse(raw!);
    expect(parsed.state.entries).toHaveLength(1);
    expect(parsed.state.entries[0].mealId).toBe("52772");
  });
});
