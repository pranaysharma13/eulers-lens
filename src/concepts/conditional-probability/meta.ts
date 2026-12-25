import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "conditional-probability",
  title: "Conditional probability: when you already know something",
  level: "probability-stats",
  order: 5,
  intuition: "Learning something shrinks the world: throw away everything that no longer fits, then count again in what is left.",
  summary: "Test 1000 people for a rare disease, keep only the ones the test flags, and see how few of them are really sick.",
  hook: "One person in 100 has a disease. A test flags 90% of the sick but also 10% of the healthy, and in a routine check it flags you: how likely is it that you are sick?",
  prerequisites: ["probability"],
  next: ["expected-value"],
  tags: ["bayes", "bayes' rule", "conditional", "independence", "false positive", "false alarm", "base rate", "medical test", "given"],
} as const satisfies ConceptMeta;
