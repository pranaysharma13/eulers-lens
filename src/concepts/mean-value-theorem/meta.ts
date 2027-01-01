import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "mean-value-theorem",
  title: "The mean value theorem: the speed you must have hit",
  level: "calculus",
  order: 7,
  intuition: "If a smooth trip averages 120 km/h, then at some moment the speedometer shows exactly 120. There is no way around it.",
  hook: "Two cameras 10 km apart photograph a car at 10:00 and at 10:05. The driver says it never went over the limit of 100 km/h. Can that be true?",
  summary: "Bend a car’s trip between two photos any way you like, and try to avoid its average speed. Then see what this small fact proves.",
  prerequisites: ["maxima-minima", "continuity"],
  next: ["fundamental-theorem"],
  tags: ["calculus", "derivative", "mean value theorem", "rolle", "rolle's theorem", "average speed", "instantaneous speed", "constant function", "secant", "tangent"],
} as const satisfies ConceptMeta;
