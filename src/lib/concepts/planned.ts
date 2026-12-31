/** Titles for referenced concepts that aren't built yet (shown as "coming soon"). */
export const PLANNED_TITLES: Readonly<Record<string, string>> = {
  "derivative-rules": "Derivative rules: why products have two parts",
  "derivatives-exp-log-sin": "Slopes of eˣ, ln x and sin x",
  "maxima-minima": "Highest and lowest points",
  "mean-value-theorem": "The mean value theorem: the speed you must have hit",
  "substitution-and-parts": "Undoing the rules: substitution and by parts",
  "improper-integrals": "Endless regions: infinite length, finite area?",
};

/** "integral-as-area" → "Integral as area" */
export function humanizeSlug(slug: string): string {
  const s = slug.replace(/-/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}
