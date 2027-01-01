import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "functions",
  title: "Functions: one input, one output",
  level: "foundations",
  order: 5,
  intuition: "A function is a rule that takes each input and gives back exactly one output.",
  hook: "A machine squares whatever number you put in, and 4 comes out. Can you say for certain what went in?",
  summary:
    "Feed numbers into a function machine, watch the pairs (x, f(x)) build its graph, meet domains, and see why a circle fails the vertical line test.",
  prerequisites: ["coordinate-plane"],
  next: ["slope", "quadratics", "exponential-growth", "limits", "graph-transformations"],
  tags: ["foundations", "function", "input", "output", "graph", "domain", "square root", "reciprocal", "vertical line test", "relation"],
} as const satisfies ConceptMeta;
