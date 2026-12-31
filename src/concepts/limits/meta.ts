import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "limits",
  title: "Limits: where a function is heading",
  level: "calculus",
  order: 1,
  intuition:
    "A limit is the value a function gets closer and closer to as x approaches a point, whether or not the function is actually defined there.",
  summary:
    "Slide x toward a point from both sides and watch f(x) close in on a value, even where f itself has a hole or a jump.",
  hook: "Take a number close to 1, square it, subtract 1, then divide by the number minus 1. At exactly 1 this is zero divided by zero, so what value does the result close in on as your number gets closer to 1?",
  prerequisites: ["functions"],
  next: ["continuity", "derivative"],
  tags: ["calculus", "limit", "approach", "epsilon", "delta", "one-sided limit", "continuity", "hole", "jump", "infinity", "asymptote"],
} as const satisfies ConceptMeta;
