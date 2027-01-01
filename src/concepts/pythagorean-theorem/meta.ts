import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "pythagorean-theorem",
  title: "The Pythagorean theorem",
  level: "geometry-trig",
  order: 1,
  intuition:
    "In a right triangle, the square on the longest side has exactly the same area as the squares on the other two sides together.",
  summary:
    "Count squares on the sides of a right triangle, watch a sliding-triangles proof, see what changes without a right angle, and measure distances.",
  hook: "A 5 m ladder leans against a wall with its foot 3 m out from the wall. How high up the wall does it reach?",
  prerequisites: ["coordinate-plane"],
  next: ["unit-circle", "vectors", "law-of-sines"],
  tags: ["geometry", "pythagoras", "pythagorean theorem", "right triangle", "hypotenuse", "proof", "law of cosines", "distance formula"],
} as const satisfies ConceptMeta;
