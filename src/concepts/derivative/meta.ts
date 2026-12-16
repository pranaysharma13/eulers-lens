import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "derivative",
  title: "The derivative: slope at a point",
  level: "calculus",
  order: 2,
  intuition:
    "The derivative tells you how steep a curve is at a single point: it's the slope of the line that just touches the curve there.",
  summary:
    "Shrink a secant line until it becomes the tangent, and watch its slope settle on the derivative f′(a).",
  prerequisites: ["slope", "limits"],
  next: ["integral-as-area"],
  tags: ["calculus", "derivative", "slope", "tangent", "secant", "limit", "rate of change"],
} as const satisfies ConceptMeta;
