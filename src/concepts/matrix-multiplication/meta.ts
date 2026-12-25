import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "matrix-multiplication",
  title: "Matrix multiplication: one transformation after another",
  level: "linear-algebra",
  order: 5,
  intuition: "Multiplying two matrices gives the single transformation that does one and then the other, and the order matters.",
  summary:
    "Watch one matrix act and then another: the product's columns are where î and ĵ end up, each entry is a row · column dot product, areas multiply, and AB is usually not BA.",
  hook: "Give the plane a quarter turn and then shear it sideways, or shear it first and then turn it. Does every point end up in the same place either way?",
  prerequisites: ["matrix-transformation", "determinant", "dot-product"],
  next: ["eigenvectors"],
  tags: ["linear algebra", "matrix multiplication", "matrix product", "composition", "inverse matrix", "identity", "determinant", "non-commutative", "order"],
} as const satisfies ConceptMeta;
