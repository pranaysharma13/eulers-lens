import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "eigenvectors",
  title: "Eigenvectors: directions that don't turn",
  level: "linear-algebra",
  order: 6,
  intuition:
    "Most vectors get knocked off their line by a matrix, but eigenvectors stay on their own line and only get stretched, by a factor called the eigenvalue.",
  hook: "When a matrix moves the plane, most arrows get turned. Does every matrix leave at least one arrow on its own line?",
  summary:
    "Spin a unit vector and watch where A sends it: along an eigenvector Av = λv. See two, one, every or no real eigen-directions.",
  prerequisites: ["matrix-transformation", "determinant"],
  next: ["critical-points"],
  tags: ["linear algebra", "eigenvector", "eigenvalue", "characteristic equation", "trace", "determinant", "matrix"],
} as const satisfies ConceptMeta;
