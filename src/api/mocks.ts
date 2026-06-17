import areas from "./fixtures/areas.json";
import ingredients from "./fixtures/ingredients.json";
import filterItalian from "./fixtures/filter-italian.json";
import filterMexican from "./fixtures/filter-mexican.json";
import filterJapanese from "./fixtures/filter-japanese.json";
import filterChicken from "./fixtures/filter-chicken.json";
import filterBeef from "./fixtures/filter-beef.json";
import lookup52772 from "./fixtures/lookup-52772.json";
import lookup52819 from "./fixtures/lookup-52819.json";
import lookup52874 from "./fixtures/lookup-52874.json";

const fixtures: Record<string, unknown> = {
  "list.php?a=list": areas,
  "list.php?i=list": ingredients,
  "filter.php?a=Italian": filterItalian,
  "filter.php?a=Mexican": filterMexican,
  "filter.php?a=Japanese": filterJapanese,
  "filter.php?i=Chicken": filterChicken,
  "filter.php?i=Beef": filterBeef,
  "lookup.php?i=52772": lookup52772,
  "lookup.php?i=52819": lookup52819,
  "lookup.php?i=52874": lookup52874,
};

export function mockFetch(path: string): unknown {
  const hit = fixtures[path];
  if (!hit) throw new Error(`No fixture recorded for "${path}"`);
  return hit;
}
