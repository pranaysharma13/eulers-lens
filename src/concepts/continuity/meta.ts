import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "continuity",
  title: "Continuity: no breaks, no jumps",
  level: "calculus",
  order: 2,
  intuition:
    "A function is continuous at a point when its value there is exactly where the graph is heading, so you can draw through it without lifting your pen.",
  summary:
    "Trace graphs with a pen and see where it has to lift: holes, wrong values, jumps and blow-ups. Then use continuity to trap a root.",
  hook: "At 6 a.m. it’s 10 °C, and by noon it’s 24 °C. Was it exactly 17 °C at some moment in between, and why can you be sure?",
  prerequisites: ["limits"],
  next: ["derivative"],
  tags: [
    "calculus",
    "continuity",
    "continuous",
    "discontinuity",
    "removable",
    "jump",
    "intermediate value theorem",
    "IVT",
    "bisection",
    "limit",
  ],
} as const satisfies ConceptMeta;
