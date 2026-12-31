import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "critical-points",
  title: "Summits, valleys and passes",
  level: "multivariable",
  order: 4,
  intuition: "Where the ground is level it can still bend up in some directions and down in others, so you have to look all the way around.",
  summary: "Stand on a level spot and turn a cut through the ground in every direction. See what makes a valley, a summit or a mountain pass, and how one number tells them apart.",
  hook: "From a flat spot, the ground rises whether you walk due east, west, north or south. Must the flat spot be the bottom of a valley?",
  prerequisites: ["maxima-minima", "gradient", "quadratics"],
  next: ["lagrange-multipliers", "eigenvectors"],
  tags: ["multivariable calculus", "critical point", "maximum", "minimum", "saddle point", "pass", "second derivative test", "Hessian", "discriminant", "optimization", "quadratic form", "contour map"],
} as const satisfies ConceptMeta;
