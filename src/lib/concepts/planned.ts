/** Titles for referenced concepts that aren't built yet (shown as "coming soon"). */
export const PLANNED_TITLES: Readonly<Record<string, string>> = {
  "sine-waves": "Sine waves",
  counting: "Counting: arrangements and choices",
  "conditional-probability": "Conditional probability: when you already know something",
  "expected-value": "Expected value: the average you play for",
  binomial: "Coin flips and the binomial",
  "normal-distribution": "The normal curve",
};

/** "integral-as-area" → "Integral as area" */
export function humanizeSlug(slug: string): string {
  const s = slug.replace(/-/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}
