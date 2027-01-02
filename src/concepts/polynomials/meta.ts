import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "polynomials",
  title: "Polynomials: roots, factors and turns",
  level: "algebra",
  order: 6,
  intuition: "Add up powers of x and you get a curve that can turn a few times. Write it as a product instead, and you can read off where it meets the axis.",
  hook: "A curve made of x³ and lower powers of x crosses the x-axis at exactly −2, 1 and 5, and it passes through (0, 5). How high is it at x = 3?",
  summary: "Read a curve from its roots, push two of them together and watch the crossing disappear, and see why degree 3 never has a fourth root.",
  prerequisites: ["quadratics", "inequalities"],
  next: ["derivative-rules", "maxima-minima"],
  tags: ["algebra", "polynomial", "degree", "cubic", "root", "zero", "factor", "factoring", "double root", "multiplicity", "factor theorem", "remainder theorem", "division", "end behavior", "turning point"],
} as const satisfies ConceptMeta;
