import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "chain-rule",
  title: "The chain rule: height along a path",
  level: "multivariable",
  order: 3,
  intuition: "How fast you climb depends on two arrows: where the ground rises, and which way and how fast you walk.",
  summary: "Walk a circle around an oval hill and watch your height go up and down. Then work out how fast you climb from the gradient and your own speed.",
  hook: "On the map, you walk one perfect circle around the summit of an oval hill. Do you stay at the same height the whole way?",
  prerequisites: ["derivative-rules", "tangent-plane", "dot-product"],
  next: ["lagrange-multipliers", "vector-fields"],
  tags: ["multivariable calculus", "chain rule", "path", "curve", "parametric", "velocity", "rate of change", "directional derivative", "gradient", "dot product", "contour line", "total derivative", "hill"],
} as const satisfies ConceptMeta;
