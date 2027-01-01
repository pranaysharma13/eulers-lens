import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "maxima-minima",
  title: "Highest and lowest points",
  level: "calculus",
  order: 6,
  intuition: "At the top of a smooth hill the ground is flat for a moment. So look for the best value where the slope is 0, and check the ends too.",
  hook: "A garden sprinkler’s jet always leaves at the same speed. At which angle does the water land farthest away, and does 60° reach farther than 30°?",
  summary: "Aim a sprinkler for the longest reach, then learn why a flat spot isn’t always a peak, why the ends count, and what the bending of a curve tells you.",
  prerequisites: ["derivative-rules", "derivatives-exp-log-sin"],
  next: ["mean-value-theorem", "critical-points"],
  tags: ["calculus", "derivative", "maximum", "minimum", "maxima", "minima", "extrema", "optimization", "critical point", "second derivative", "inflection point", "concave", "convex", "extreme value theorem"],
} as const satisfies ConceptMeta;
