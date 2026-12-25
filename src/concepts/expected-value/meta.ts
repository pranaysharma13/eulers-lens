import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "expected-value",
  title: "Expected value: the average you play for",
  level: "probability-stats",
  order: 6,
  intuition: "The expected value is the balance point of everything that could happen, with likely results weighing more.",
  summary: "Put the six results of a dice game on a balance, play it 1000 times, and find the prize that makes it fair.",
  hook: "You pay $1 to roll a die. If it shows a 6, you get $5 back. Is the game worth playing, and what prize would make it fair?",
  prerequisites: ["probability", "mean-median"],
  next: ["binomial"],
  tags: ["expectation", "mean", "average", "fair game", "random variable", "linearity", "gambling", "long run", "simulation"],
} as const satisfies ConceptMeta;
