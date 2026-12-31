import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "derivative-rules",
  title: "Derivative rules: why products have two parts",
  level: "calculus",
  order: 4,
  intuition: "When two changing things are multiplied, the result changes for two reasons at once. The product rule simply adds the two.",
  hook: "A café sells 200 cups a day at $3 each. Every day the price goes up 10 cents and sales drop by 4 cups. Are the day’s takings going up or down right now, and how fast?",
  summary: "Draw a product as a rectangle and watch it grow by two strips. Then see rates multiply in a chain, and build the slope of almost any formula.",
  prerequisites: ["derivative"],
  next: ["derivatives-exp-log-sin", "maxima-minima"],
  tags: ["calculus", "derivative", "product rule", "quotient rule", "chain rule", "power rule", "rate of change", "differentiation", "composition"],
} as const satisfies ConceptMeta;
