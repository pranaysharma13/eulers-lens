import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "double-integrals",
  title: "Double integrals: volume by slices",
  level: "multivariable",
  order: 6,
  intuition: "To find a volume, cut it into slices, measure every slice, and add them up.",
  summary: "Fill a hill with boxes, then cut it into slices, upright or level. See why a cone, a hill and a dome fill a third, a half and two thirds of the same can.",
  hook: "An oval can fits exactly around the oval hill: the same base, and as tall as the summit. What fraction of the can does the hill fill?",
  prerequisites: ["integral-as-area", "fundamental-theorem", "gradient"],
  next: ["greens-theorem"],
  tags: ["multivariable calculus", "double integral", "volume", "slices", "iterated integral", "Fubini", "Cavalieri", "average value", "Riemann sum", "cone", "dome"],
} as const satisfies ConceptMeta;
