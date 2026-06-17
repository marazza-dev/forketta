export type Strategy = "random";

export function pickRecipe<T>(
  items: T[],
  strategy: Strategy,
  seed?: number,
  exclude?: (item: T) => boolean,
): T | null {
  if (items.length === 0) return null;
  if (items.length === 1) return items[0];

  const pool = exclude ? items.filter((i) => !exclude(i)) : items;
  const effective = pool.length > 0 ? pool : items;

  switch (strategy) {
    case "random": {
      const r = seed === undefined ? Math.random() : mulberry32(seed);
      return effective[Math.floor(r * effective.length)];
    }
  }
}

function mulberry32(seed: number): number {
  let t = seed + 0x6d2b79f5;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
