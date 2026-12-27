import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "eulers-formula",
  title: "Euler's formula: a walk around the circle",
  level: "advanced",
  order: 2,
  intuition: "Growth that always pushes sideways doesn't make you bigger. It makes you go around.",
  summary: "Take the compound growth that leads to e, point it sideways, and watch it bend into a walk around the unit circle.",
  hook: "Growing by 100%, compounded more and more often, turns 1 into e ≈ 2.718. What does 1 turn into if you grow by iπ instead?",
  prerequisites: ["complex-numbers", "unit-circle", "exponential-growth"],
  next: ["fourier-series"],
  tags: ["euler", "euler's formula", "euler's identity", "e", "complex exponential", "e^(i theta)", "e^(i pi)", "roots of unity", "helix", "compound growth", "angle sum formulas"],
} as const satisfies ConceptMeta;
