import { describe, expect, it } from "vitest";

import {
  AreaListSchema,
  IngredientListSchema,
  MealDetailLookupSchema,
  MealDetailSchema,
  MealSummaryListSchema,
} from "./schemas";

import areas from "./fixtures/areas.json";
import ingredients from "./fixtures/ingredients.json";
import filterItalian from "./fixtures/filter-italian.json";
import filterEmpty from "./fixtures/filter-empty.json";
import lookup52772 from "./fixtures/lookup-52772.json";

describe("API schemas", () => {
  it("parses areas into a list of names", () => {
    const result = AreaListSchema.parse(areas);
    expect(result).toContain("Italian");
    expect(result.length).toBeGreaterThan(20);
  });

  it("dedupes and sorts areas", () => {
    const result = AreaListSchema.parse({
      meals: [
        { strArea: "Italian" },
        { strArea: "Mexican" },
        { strArea: "Italian" },
        { strArea: "Argentine" },
      ],
    });
    expect(result).toEqual(["Argentine", "Italian", "Mexican"]);
  });

  it("parses ingredients into a list of names", () => {
    const result = IngredientListSchema.parse(ingredients);
    expect(result).toContain("Chicken");
  });

  it("normalizes meal summaries from filter responses", () => {
    const result = MealSummaryListSchema.parse(filterItalian);
    const first = result[0];
    expect(first.id).toBe("52961");
    expect(first.name).toBe("Budino Di Ricotta");
    expect(first.area).toBe("Italian");
    expect(first.image).toMatch(/^https:\/\//);
  });

  it("normalizes { meals: null } to an empty array", () => {
    expect(MealSummaryListSchema.parse(filterEmpty)).toEqual([]);
  });

  it("collapses 20 numbered ingredient fields", () => {
    const raw = (lookup52772 as { meals: unknown[] }).meals[0];
    const detail = MealDetailSchema.parse(raw);
    expect(detail.id).toBe("52772");
    expect(detail.name).toBe("Teriyaki Chicken Casserole");
    expect(detail.ingredients.length).toBeGreaterThan(0);
    expect(detail.ingredients.length).toBeLessThanOrEqual(20);
    expect(detail.ingredients.every((i) => i.name.length > 0)).toBe(true);
  });

  it("returns null from the lookup wrapper when no meal is found", () => {
    expect(MealDetailLookupSchema.parse(lookup52772)).not.toBeNull();
    expect(MealDetailLookupSchema.parse({ meals: null })).toBeNull();
  });

  it("throws on a malformed payload", () => {
    expect(() => AreaListSchema.parse({ meals: [{ wrongField: "x" }] })).toThrow();
    expect(() => MealDetailSchema.parse({ idMeal: "1" })).toThrow();
  });
});
