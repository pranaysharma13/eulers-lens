import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "coordinate-plane",
  title: "The coordinate plane: an address for every point",
  level: "foundations",
  order: 4,
  intuition:
    "Two number lines crossing at right angles give every point in the plane an address, (x, y): how far right, then how far up.",
  hook: "Something is buried exactly halfway between a tree at (−2, 1) and a tree at (4, 3). Can you name the spot without drawing a map?",
  summary:
    "Drag a point to read its address (x, y), see which quadrant it is in, reflect it across the axes and find the midpoint of two points.",
  prerequisites: ["negative-numbers"],
  next: ["functions", "pythagorean-theorem", "vectors"],
  tags: ["foundations", "coordinates", "ordered pair", "x-axis", "y-axis", "origin", "quadrant", "reflection", "midpoint", "cartesian plane"],
} as const satisfies ConceptMeta;
