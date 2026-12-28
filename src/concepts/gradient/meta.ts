import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "gradient",
  title: "Partial derivatives and the gradient",
  level: "multivariable",
  order: 1,
  intuition: "On a hillside every direction has its own slope, and one arrow, the gradient, tells you all of them.",
  summary: "Cut a hill open to find its slope in two directions, then combine them into one arrow that shows the steepest way up from any point.",
  hook: "You stand halfway up an oval hill and can see the summit. Is walking straight toward it the steepest way up?",
  prerequisites: ["derivative", "vectors", "dot-product"],
  next: ["gradient-descent", "tangent-plane", "chain-rule"],
  tags: ["multivariable calculus", "partial derivative", "gradient", "nabla", "contour line", "level curve", "contour map", "directional derivative", "steepest ascent", "surface", "hill"],
} as const satisfies ConceptMeta;
