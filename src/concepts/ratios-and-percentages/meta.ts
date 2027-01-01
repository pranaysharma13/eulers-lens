import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "ratios-and-percentages",
  title: "Ratios and percentages: comparing by multiplying",
  level: "foundations",
  order: 3,
  intuition: "A ratio compares by multiplying, not by adding. A percent is the same idea, with the factor written out of 100.",
  hook: "On a map at a scale of 1 : 50,000, a park is 4 cm long and 3 cm wide. How many square kilometers is the real park?",
  summary: "Measure a park on a map, see why areas scale twice, and find the one discount that undoes a 25% rise.",
  prerequisites: ["fractions"],
  next: ["coordinate-plane", "slope", "exponential-growth"],
  tags: ["foundations", "ratio", "proportion", "percent", "percentage", "percentage point", "scale", "scale factor", "map", "similar shapes", "area", "discount", "unit rate", "square-cube law"],
} as const satisfies ConceptMeta;
