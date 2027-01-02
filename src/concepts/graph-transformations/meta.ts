import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "graph-transformations",
  title: "Moving and stretching graphs",
  level: "algebra",
  order: 3,
  intuition: "Change the formula outside the brackets, and the graph moves up, down or stretches just as you’d expect. Change it inside, and everything works backward.",
  hook: "Yesterday it was 11 °C at 7 am, 14 °C at 9 am and 17 °C at 11 am. Today copies yesterday, 2 hours later and 4 degrees warmer: how warm is it at 9 am today?",
  summary: "Slide, stretch, squeeze and mirror any graph by changing its formula, and see why “later” is a minus.",
  prerequisites: ["functions", "slope"],
  next: ["quadratics", "inequalities", "sine-waves"],
  tags: ["algebra", "graph", "function", "transformation", "shift", "translation", "stretch", "compress", "scale", "reflection", "mirror", "absolute value", "vertex form", "f(x - h) + k"],
} as const satisfies ConceptMeta;
