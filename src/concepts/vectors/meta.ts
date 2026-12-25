import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "vectors",
  title: "Vectors: arrows you can add and stretch",
  level: "linear-algebra",
  order: 1,
  intuition:
    "A vector is an arrow with a length and a direction, and you can stretch it, flip it and add it to other arrows tip to tail.",
  hook: "You may only move along two arrows, (2, 1) and (−1, 1), forwards or backwards, as far as you like. Can you land exactly on (3.5, 2.5), and is any point out of reach?",
  summary:
    "Drag arrows to see length, scaling and tip-to-tail addition, then mix two vectors with s·u + t·v to reach any point they span.",
  prerequisites: ["coordinate-plane", "pythagorean-theorem"],
  next: ["dot-product", "matrix-transformation"],
  tags: ["linear algebra", "vector", "length", "magnitude", "scalar multiplication", "vector addition", "linear combination", "span"],
} as const satisfies ConceptMeta;
