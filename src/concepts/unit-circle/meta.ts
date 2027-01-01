import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "unit-circle",
  title: "The unit circle: where sine and cosine come from",
  level: "geometry-trig",
  order: 2,
  intuition: "Walk around a circle of radius 1. Cosine and sine are just your x and y coordinates.",
  summary:
    "Drag a point around the unit circle to see cos θ and sin θ as coordinates, measure angles in radians, find the exact special values and unroll the sine wave.",
  hook: "You walk counterclockwise around a circular track of radius 1 km, starting due east of its center. After one twelfth of a lap, how far north of the center are you?",
  prerequisites: ["pythagorean-theorem"],
  next: ["sine-waves", "derivatives-exp-log-sin", "dot-product", "law-of-sines", "circles"],
  tags: ["trigonometry", "unit circle", "sine", "cosine", "tangent", "radians", "degrees", "special angles", "sin", "cos", "tan", "sine wave"],
} as const satisfies ConceptMeta;
