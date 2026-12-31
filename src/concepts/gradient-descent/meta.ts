import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "gradient-descent",
  title: "Gradient descent: walking downhill in fog",
  level: "advanced",
  order: 5,
  intuition: "To find the lowest point without seeing it, feel the slope under your feet, take a step downhill, and repeat.",
  summary: "Walk down a valley with nothing but the slope under your feet. See why steps can be too short or too long, find the best size, and use the walk to fit a line to data.",
  hook: "In thick fog you feel only the slope under your feet, and every step you take heads straight downhill. Can you still end up higher than you started?",
  prerequisites: ["maxima-minima", "gradient"],
  next: ["critical-points"],
  tags: ["gradient descent", "optimization", "minimum", "step size", "learning rate", "steepest descent", "zig-zag", "convergence", "divergence", "least squares", "linear regression", "fitting a line", "machine learning"],
} as const satisfies ConceptMeta;
