import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "determinant",
  title: "The determinant: how much area scales",
  level: "linear-algebra",
  order: 4,
  intuition:
    "The determinant of a matrix is the factor by which it scales every area, and its sign tells you whether the plane got flipped.",
  summary:
    "Watch shapes stretch under a matrix: every area is multiplied by |det A|, a negative det flips the plane, and det = 0 squashes it flat.",
  prerequisites: ["matrix-transformation"],
  next: ["matrix-multiplication", "eigenvectors"],
  tags: ["linear algebra", "determinant", "area", "orientation", "matrix", "ad − bc", "shear", "reflection"],
} as const satisfies ConceptMeta;
