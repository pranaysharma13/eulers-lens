import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "derivatives-exp-log-sin",
  title: "Slopes of eˣ, ln x and sin x",
  level: "calculus",
  order: 5,
  intuition: "There is one growth curve that is always exactly as steep as it is high. The number behind it is e.",
  hook: "The graphs of 2ˣ, 3ˣ and 10ˣ all pass through the point (0, 1). For which base does the graph climb through that point at exactly 45°?",
  summary: "Hunt for the base whose curve starts at 45°, mirror it to get the slope of ln x, and read the slope of sin x off a turning point on the unit circle.",
  prerequisites: ["derivative-rules", "exponential-growth", "logarithms", "unit-circle"],
  next: ["maxima-minima"],
  tags: ["calculus", "derivative", "exponential", "e", "euler's number", "natural logarithm", "ln", "sine", "cosine", "slope", "inverse function", "45 degrees"],
} as const satisfies ConceptMeta;
