import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "matrix-transformation",
  title: "A matrix transforms space",
  level: "linear-algebra",
  order: 3,
  intuition:
    "A 2×2 matrix is a recipe for warping the plane, and its two columns tell you exactly where the two basis arrows land.",
  hook: "A transformation fixes the origin and keeps grid lines straight, parallel and evenly spaced. It sends (1, 0) to (2, 1) and (0, 1) to (−1, 1), so where does (2, 1) land?",
  summary:
    "Drag the basis arrows and watch the whole grid follow: a matrix's columns are where î and ĵ land, and |det| is how area scales.",
  prerequisites: ["vectors"],
  next: ["determinant", "eigenvectors"],
  tags: ["linear algebra", "matrix", "linear transformation", "basis vectors", "determinant", "grid"],
} as const satisfies ConceptMeta;
