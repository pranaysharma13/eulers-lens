import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "slope",
  title: "Slope: rise over run",
  level: "algebra",
  order: 2,
  intuition: "Slope measures steepness: how much a line goes up for each step to the right.",
  hook: "One road climbs 3 metres over 4 metres across. Another climbs 5 metres over 8 metres across. Which one is steeper, and by how much?",
  summary:
    "Drag two points to see rise over run, find the slope and intercept of y = mx + b, and meet zero and undefined slopes.",
  prerequisites: ["functions", "fractions"],
  next: ["graph-transformations", "quadratics", "derivative"],
  tags: ["algebra", "slope", "rise over run", "gradient", "steepness", "linear equation", "y = mx + b", "intercept", "vertical line", "horizontal line"],
} as const satisfies ConceptMeta;
