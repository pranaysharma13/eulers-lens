import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "logarithms",
  title: "Logarithms: counting the multiplications",
  level: "algebra",
  order: 5,
  intuition: "A logarithm counts multiplications: how many times must you multiply by the same number to get from 1 to where you want to be?",
  hook: "Before calculators, people multiplied with two rulers that slide along each other. Sliding can only add lengths. How can it multiply 3 by 4?",
  summary: "Count doublings, build a ruler on which equal steps are equal factors, and slide two of them along each other to multiply.",
  prerequisites: ["exponential-growth"],
  next: ["derivatives-exp-log-sin", "slope-fields"],
  tags: ["algebra", "logarithm", "log", "ln", "natural logarithm", "base", "slide rule", "log scale", "exponent", "inverse", "order of magnitude", "digits"],
} as const satisfies ConceptMeta;
