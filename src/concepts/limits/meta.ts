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
  prerequisites: ["functions"],
  next: ["derivative"],
  tags: ["calculus", "limit", "approach", "epsilon", "delta", "one-sided limit", "continuity", "hole", "jump"],
} as const satisfies ConceptMeta;
