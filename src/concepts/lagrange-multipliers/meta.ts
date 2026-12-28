import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "lagrange-multipliers",
  title: "Lagrange multipliers: the highest point on a trail",
  level: "multivariable",
  order: 5,
  intuition: "At the highest point of a trail, the trail stops crossing contour lines and only touches one.",
  summary: "Walk a trail across a hill and find its highest point. See why two arrows line up there, and what the number between them is worth.",
  hook: "A straight trail runs across an oval hill, but not over the summit. Is its highest point the place where, on the map, it comes closest to the summit?",
  prerequisites: ["chain-rule", "critical-points"],
  next: ["double-integrals"],
  tags: ["multivariable calculus", "Lagrange multiplier", "lambda", "constraint", "constrained optimization", "maximum", "minimum", "gradient", "contour line", "shadow price", "optimization"],
} as const satisfies ConceptMeta;
