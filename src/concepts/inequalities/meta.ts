import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "inequalities",
  title: "Inequalities: which numbers fit?",
  level: "algebra",
  order: 5,
  intuition: "An equation usually has a few answers. An inequality lets in a whole stretch of numbers, and the work is to find where that stretch begins and ends.",
  hook: "Which numbers are bigger than their own square?",
  summary: "Keep an order or flip it, avoid the trap of dividing by x, and read the answer from a chart of signs.",
  prerequisites: ["solving-equations", "quadratics"],
  next: ["polynomials", "limits"],
  tags: ["algebra", "inequality", "less than", "greater than", "interval", "absolute value", "distance", "sign chart", "quadratic inequality", "half plane", "AM-GM", "number line"],
} as const satisfies ConceptMeta;
