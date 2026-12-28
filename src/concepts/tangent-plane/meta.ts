import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "tangent-plane",
  title: "Tangent planes: flat up close",
  level: "multivariable",
  order: 2,
  intuition: "Zoom in on a smooth surface and it looks flat, and that flat piece tells you how small changes add up.",
  summary: "Make a garden a little longer and a little wider, and estimate the new area with two strips. Then see the same estimate as a flat plane that touches a landscape.",
  hook: "A garden is 10 m long and 5 m wide. Can you tell in your head roughly how much area you gain by making it 0.2 m longer and 0.3 m wider?",
  prerequisites: ["gradient", "derivative"],
  next: ["chain-rule", "critical-points"],
  tags: ["multivariable calculus", "tangent plane", "linear approximation", "linearization", "differentiable", "total differential", "partial derivative", "error", "estimate", "surface", "zoom"],
} as const satisfies ConceptMeta;
