import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "dot-product",
  title: "The dot product: how much two arrows agree",
  level: "linear-algebra",
  order: 2,
  intuition:
    "The dot product of two arrows is large when they point the same way, zero when they're at right angles, and negative when they point apart.",
  summary:
    "Multiply matching parts and add: u·v. Swing one arrow around to see it agree, vanish at right angles and go negative, then use it to find exact angles and shadows.",
  hook: "Two arrows leave the origin, one to the point (3, 1) and one to (1, 2). Can you find the exact angle between them without measuring it?",
  prerequisites: ["vectors", "unit-circle"],
  next: ["matrix-multiplication", "gradient"],
  tags: ["linear algebra", "dot product", "scalar product", "inner product", "angle", "perpendicular", "orthogonal", "projection", "cosine", "vector"],
} as const satisfies ConceptMeta;
