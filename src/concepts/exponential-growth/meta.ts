import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "exponential-growth",
  title: "Exponential growth: multiply, don't add",
  level: "algebra",
  order: 7,
  intuition: "When something is multiplied by the same number at every step, it can start tiny and still outgrow anything that only adds.",
  hook: "Start with 1 cent and double it every day. After how many doublings do you first have more than $1,000,000?",
  summary: "Double a single cent, race it against $1000 a day, take steps backward and half steps, and see what 5% a year really does.",
  prerequisites: ["functions", "fractions"],
  next: ["logarithms", "derivatives-exp-log-sin", "eulers-formula", "slope-fields", "normal-distribution", "sequences-and-sums"],
  tags: ["algebra", "exponential", "exponent", "power", "doubling", "compound interest", "growth factor", "half-life", "decay", "negative exponent", "exponent rules", "root"],
} as const satisfies ConceptMeta;
