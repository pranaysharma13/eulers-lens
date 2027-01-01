/** Titles for referenced concepts that aren't built yet (shown as "coming soon"). */
export const PLANNED_TITLES: Readonly<Record<string, string>> = {
  "graph-transformations": "Moving and stretching graphs",
  inequalities: "Inequalities: which numbers fit?",
  polynomials: "Polynomials: roots, factors and turns",
  "sequences-and-sums": "Sequences and sums: steady steps, steady factors",
  "law-of-sines": "Any triangle: the law of sines",
  circles: "Circles: π, arcs and the angles on a chord",
};

/** "integral-as-area" → "Integral as area" */
export function humanizeSlug(slug: string): string {
  const s = slug.replace(/-/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}
