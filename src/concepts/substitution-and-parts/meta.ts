import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "substitution-and-parts",
  title: "Undoing the rules: substitution and by parts",
  level: "calculus",
  order: 10,
  intuition: "Every rule for slopes, read backward, is a way to find areas. One stretches the strips without changing their size. The other cuts a box in two.",
  hook: "A tap is opened and closed again, and 8 liters run out in 4 minutes. You film it and play the film faster and faster, so it is over after 2 minutes. How many liters run out on the screen?",
  summary: "Speed up a film of a running tap and see why no liter gets lost, then count a waiting crowd in two ways: substitution and integration by parts as pictures.",
  prerequisites: ["fundamental-theorem", "derivative-rules"],
  next: ["improper-integrals"],
  tags: ["calculus", "integral", "substitution", "u-substitution", "integration by parts", "chain rule", "product rule", "antiderivative", "change of variables"],
} as const satisfies ConceptMeta;
