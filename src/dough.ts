export const data = [
  ["flour", "Flour", 640, "Preferably 00 or strong white bread flour"],
  ["water", "Water", 400, "Slightly warm, around 35°C"],
  ["yeast", "Instant dry yeast", 2.6, ""],
  ["salt", "Salt", 16, ""],
  ["sugar", "Sugar", 13, ""],
  ["oil", "Olive oil", 21, ""],
] as const;

export const limits = [
  ["Hydration", 45, 95],
  ["Instant yeast", 0.05, 3],
  ["Salt", 0, 5],
  ["Sugar", 0, 10],
  ["Olive oil", 0, 15],
] as const;
export function defaults(sameDay: boolean) {
  return [62.5, sameDay ? 1 : 0.40625, 2.5, 2.03125, 3.28125];
}
export function validRatios(values: number[]) {
  return (
    values.length === limits.length &&
    limits.every(
      ([, min, max], i) =>
        Number.isFinite(values[i]) && values[i] >= min && values[i] <= max,
    )
  );
}
export function calculate(
  n: number,
  w: number,
  extra: boolean,
  sameDay = false,
  ratios = defaults(sameDay),
) {
  if (
    !Number.isInteger(n) ||
    n < 1 ||
    n > 100 ||
    !Number.isInteger(w) ||
    w < 50 ||
    w > 1500
  )
    return null;
  if (!validRatios(ratios)) return null;
  const recipe = [100, ...ratios];
  const base = recipe.reduce((a, b) => a + b, 0);
  const factor = (n * w * (extra ? 1092.6 / 1080 : 1)) / base;
  // Keep the sum exact in hundredths of a gram by absorbing rounding in flour.
  const units = recipe.map((grams) => Math.round(grams * factor * 100));
  const total = Math.round(base * factor * 100);
  units[0] += total - units.reduce((a, b) => a + b, 0);
  return {
    weights: units.map((u) => u / 100),
    total: total / 100,
    allowance: total / 100 - n * w,
    diameter: Math.round(30 * Math.sqrt(w / 270)),
  };
}
