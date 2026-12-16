/** Titles for referenced concepts that aren't built yet (shown as "coming soon"). */
export const PLANNED_TITLES: Readonly<Record<string, string>> = {
  functions: "Functions",
  "coordinate-plane": "The coordinate plane",
  slope: "Slope",
  vectors: "Vectors",
  determinant: "The determinant",
  eigenvectors: "Eigenvectors",
};

/** "integral-as-area" → "Integral as area" */
export function humanizeSlug(slug: string): string {
  const s = slug.replace(/-/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}
