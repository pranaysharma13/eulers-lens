import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "fractions",
  title: "Fractions: the points between whole numbers",
  level: "foundations",
  order: 2,
  intuition: "A fraction is a point on the number line: cut each whole into equal parts, then count.",
  hook: "Which is bigger, 5/8 or 3/5, and by how much?",
  summary: "Cut the number line into equal parts, put two fractions on one shared grid, zoom in between them, and find a point that no fraction hits.",
  prerequisites: ["negative-numbers"],
  next: ["ratios-and-percentages", "solving-equations", "slope", "probability"],
  tags: ["foundations", "fraction", "numerator", "denominator", "common denominator", "equivalent fractions", "rational number", "irrational", "square root of 2", "decimal", "number line"],
} as const satisfies ConceptMeta;
