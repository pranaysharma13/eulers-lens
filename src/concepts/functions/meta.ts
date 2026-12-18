import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "functions",
  title: "Functions: one input, one output",
  level: "foundations",
  order: 2,
  intuition: "A function is a rule that takes each input and gives back exactly one output.",
  summary:
    "Feed numbers into a function machine, watch the pairs (x, f(x)) build its graph, meet domains, and see why a circle fails the vertical line test.",
  prerequisites: ["coordinate-plane"],
  next: ["slope", "quadratics", "limits"],
  tags: ["foundations", "function", "input", "output", "graph", "domain", "square root", "reciprocal", "vertical line test", "relation"],
} as const satisfies ConceptMeta;
