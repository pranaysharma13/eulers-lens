/** Titles for referenced concepts that aren't built yet (shown as "coming soon"). */
export const PLANNED_TITLES: Readonly<Record<string, string>> = {
  slope: "Slope",
  limits: "Limits",
  vectors: "Vectors",
  "integral-as-area": "The integral as area",
  determinant: "The determinant",
  eigenvectors: "Eigenvectors",
};

/** "integral-as-area" → "Integral as area" */
export function humanizeSlug(slug: string): string {
  const s = slug.replace(/-/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}
