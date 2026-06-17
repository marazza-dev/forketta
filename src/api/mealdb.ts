import { apiFetch } from "./client";
import {
  AreaListSchema,
  IngredientListSchema,
  MealDetailLookupSchema,
  MealSummaryListSchema,
  type Area,
  type Ingredient,
  type MealDetail,
  type MealSummary,
} from "./schemas";

export function listAreas(): Promise<Area[]> {
  return apiFetch("list.php?a=list", AreaListSchema);
}

export function listIngredients(): Promise<Ingredient[]> {
  return apiFetch("list.php?i=list", IngredientListSchema);
}

export function filterByArea(area: string): Promise<MealSummary[]> {
  return apiFetch(
    `filter.php?a=${encodeURIComponent(area)}`,
    MealSummaryListSchema,
  );
}

export function filterByIngredient(ingredient: string): Promise<MealSummary[]> {
  return apiFetch(
    `filter.php?i=${encodeURIComponent(ingredient)}`,
    MealSummaryListSchema,
  );
}

export function getMealById(id: string): Promise<MealDetail | null> {
  return apiFetch(
    `lookup.php?i=${encodeURIComponent(id)}`,
    MealDetailLookupSchema,
  );
}
