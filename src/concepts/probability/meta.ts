import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "probability",
  title: "Probability: counting equally likely outcomes",
  level: "probability-stats",
  order: 3,
  intuition: "When every outcome is equally likely, a probability is a count: the outcomes you want, out of all the outcomes there are.",
  summary: "Lay out all 36 ways two dice can land, watch the totals stack up into a bar chart, then roll them 600 times.",
  hook: "Roll two ordinary dice. Is a total of 7 more likely than a total of 6, and by how much?",
  prerequisites: ["fractions"],
  next: ["counting", "conditional-probability", "expected-value"],
  tags: ["probability", "chance", "dice", "outcome", "event", "sample space", "complement", "equally likely", "simulation"],
} as const satisfies ConceptMeta;
