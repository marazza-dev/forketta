import { z } from "zod";

const mealsArrayOf = <T extends z.ZodTypeAny>(item: T) =>
  z
    .object({ meals: z.array(item).nullable() })
    .transform((v) => v.meals ?? []);

const AreaRawSchema = z.object({ strArea: z.string() });

export const AreaListSchema = mealsArrayOf(AreaRawSchema).transform((arr) =>
  [...new Set(arr.map((a) => a.strArea))].sort(),
);

export type Area = string;

const IngredientRawSchema = z.object({ strIngredient: z.string() });

export const IngredientListSchema = mealsArrayOf(IngredientRawSchema).transform(
  (arr) => arr.map((i) => i.strIngredient),
);

export type Ingredient = string;

const MealSummaryRawSchema = z.object({
  idMeal: z.string(),
  strMeal: z.string(),
  strMealThumb: z.string().url(),
  strArea: z.string().optional(),
});

export const MealSummaryListSchema = mealsArrayOf(MealSummaryRawSchema).transform(
  (arr) =>
    arr.map((m) => ({
      id: m.idMeal,
      name: m.strMeal,
      image: m.strMealThumb,
      area: m.strArea ?? null,
    })),
);

export type MealSummary = z.infer<typeof MealSummaryListSchema>[number];

const MealDetailRawSchema = z
  .object({
    idMeal: z.string(),
    strMeal: z.string(),
    strCategory: z.string(),
    strArea: z.string(),
    strMealThumb: z.string().url(),
    strInstructions: z.string(),
    strSource: z.string().nullable().optional(),
    strYoutube: z.string().nullable().optional(),
    strTags: z.string().nullable().optional(),
  })
  .catchall(z.string().nullable().optional());

export const MealDetailSchema = MealDetailRawSchema.transform((raw) => {
  const ingredients: { name: string; measure: string }[] = [];
  for (let i = 1; i <= 20; i++) {
    const name = raw[`strIngredient${i}`];
    const measure = raw[`strMeasure${i}`];
    if (name && name.trim()) {
      ingredients.push({
        name: name.trim(),
        measure: measure ?? "",
      });
    }
  }
  return {
    id: raw.idMeal,
    name: raw.strMeal,
    category: raw.strCategory,
    area: raw.strArea,
    image: raw.strMealThumb,
    instructions: raw.strInstructions,
    sourceUrl: raw.strSource ?? null,
    youtubeUrl: raw.strYoutube ?? null,
    tags: raw.strTags
      ? raw.strTags.split(",").map((t) => t.trim()).filter(Boolean)
      : [],
    ingredients,
  };
});

export type MealDetail = z.infer<typeof MealDetailSchema>;

export const MealDetailLookupSchema = z
  .object({ meals: z.array(MealDetailRawSchema).nullable() })
  .transform((v) => {
    if (!v.meals || v.meals.length === 0) return null;
    return MealDetailSchema.parse(v.meals[0]);
  });
