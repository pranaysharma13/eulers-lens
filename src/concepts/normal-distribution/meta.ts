import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "normal-distribution",
  title: "The normal curve",
  level: "probability-stats",
  order: 8,
  intuition: "When many small, independent chances add up, the results often pile up in the same bell shape, set by just a mean and a spread.",
  summary: "Watch coin-flip bars turn into a smooth hill, shade areas under it, and find out how rare a very tall person is.",
  hook: "Suppose adult heights in a town follow a normal curve with mean 170 cm and standard deviation 10 cm. What share of adults is taller than 190 cm?",
  prerequisites: ["binomial", "spread", "integral-as-area", "exponential-growth"],
  next: ["improper-integrals", "maxima-minima"],
  tags: ["normal distribution", "gaussian", "bell curve", "z-score", "standard deviation", "68-95-99.7 rule", "area under a curve", "probability density", "tail"],
} as const satisfies ConceptMeta;
