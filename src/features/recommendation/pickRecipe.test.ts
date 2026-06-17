import { describe, expect, it } from "vitest";

import { pickRecipe } from "./pickRecipe";

describe("pickRecipe (random)", () => {
  it("returns null for an empty list", () => {
    expect(pickRecipe([], "random")).toBeNull();
    expect(pickRecipe([], "random", 42)).toBeNull();
  });

  it("returns the only item when given one", () => {
    expect(pickRecipe(["only"], "random")).toBe("only");
    expect(pickRecipe(["only"], "random", 42)).toBe("only");
  });

  it("is deterministic given the same seed", () => {
    const items = ["a", "b", "c", "d", "e"];
    const a = pickRecipe(items, "random", 42);
    const b = pickRecipe(items, "random", 42);
    expect(a).toBe(b);
  });

  it("different seeds produce a diverse set of picks", () => {
    const items = ["a", "b", "c", "d", "e", "f", "g", "h"];
    const picks = new Set(
      Array.from({ length: 8 }, (_, i) => pickRecipe(items, "random", i + 1)),
    );
    expect(picks.size).toBeGreaterThan(1);
  });

  it("without a seed, returns an item from the list", () => {
    const items = ["a", "b", "c"];
    const pick = pickRecipe(items, "random");
    expect(items).toContain(pick);
  });

  it("never returns an item matched by the exclude predicate", () => {
    const items = ["a", "b", "c", "d"];
    for (let seed = 0; seed < 50; seed++) {
      const pick = pickRecipe(items, "random", seed, (x) => x === "a");
      expect(pick).not.toBe("a");
    }
  });

  it("falls back to the full list when the exclusion would empty it", () => {
    expect(pickRecipe(["only"], "random", 0, (x) => x === "only")).toBe("only");
  });
});
