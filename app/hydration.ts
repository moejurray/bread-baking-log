// Shared hydration math: the water row plus the water contained in liquid
// ingredients, as a percentage of total flour weight.

type FormulaItem = { ingredient_type: string; name: string; grams: number | string };

// Approximate share of an ingredient's weight that is water. First match wins,
// so specific names come before general ones. Unmatched ingredients count as 0.
const waterShares: Array<[RegExp, number]> = [
  // Dry or solid foods, and washes brushed on the crust, whose names mention a liquid.
  [/\b(powder|powdered|dry|dried|chocolate|cheese|wash)\b/, 0],
  [/\bcondensed milk\b/, 0.27],
  [/\bevaporated milk\b/, 0.74],
  [/\bcoconut milk\b/, 0.7],
  [/\bbuttermilk\b/, 0.9],
  [/\bmilk\b/, 0.87],
  [/\b(heavy|whipping|double) (whipping )?cream\b/, 0.58],
  [/\bsour cream\b/, 0.73],
  [/\bcream\b/, 0.74],
  [/\b(yogurt|yoghurt)\b/, 0.85],
  [/\bkefir\b/, 0.89],
  [/\bwhey\b/, 0.93],
  [/\begg yolks?\b/, 0.52],
  [/\begg whites?\b/, 0.88],
  [/\beggs?\b/, 0.75],
  [/\bmaple syrup\b/, 0.33],
  [/\bhoney\b/, 0.17],
  [/\bmolasses\b/, 0.22],
  [/\bjuice\b/, 0.88],
  [/\b(beer|ale|stout|lager)\b/, 0.92],
  [/\b(coffee|tea|broth|stock)\b/, 0.98],
  [/\bwater\b/, 1],
];

export function waterShare(item: Pick<FormulaItem, "ingredient_type" | "name">) {
  if (item.ingredient_type === "water") return 1;
  if (item.ingredient_type !== "other") return 0;
  const name = item.name.trim().toLowerCase();
  return waterShares.find(([pattern]) => pattern.test(name))?.[1] ?? 0;
}

export function formulaHydration(items: FormulaItem[]) {
  let totalFlour = 0;
  let water = 0;
  let liquidWater = 0;
  for (const item of items) {
    const grams = Number(item.grams);
    if (item.ingredient_type === "flour") totalFlour += grams;
    else if (item.ingredient_type === "water") water += grams;
    else liquidWater += grams * waterShare(item);
  }
  return { totalFlour, water, liquidWater, hydration: totalFlour > 0 ? ((water + liquidWater) / totalFlour) * 100 : 0 };
}
