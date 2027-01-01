import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "quadratics",
  title: "Parabolas: the shape of x²",
  level: "algebra",
  order: 4,
  intuition: "Every quadratic graph is the same U shape as y = x², just stretched, flipped and slid around.",
  summary:
    "Stretch, flip and slide y = a(x − h)² + k, watch its roots meet and vanish, and see why the discriminant counts them.",
  hook: "You know only where a parabola's turning point is and whether it opens up or down. Can you tell how many times it crosses the x-axis without drawing it?",
  prerequisites: ["functions", "slope", "solving-equations", "graph-transformations"],
  next: ["derivative", "inequalities", "polynomials"],
  tags: ["algebra", "quadratic", "parabola", "vertex form", "standard form", "roots", "zeros", "discriminant", "quadratic formula", "axis of symmetry"],
} as const satisfies ConceptMeta;
