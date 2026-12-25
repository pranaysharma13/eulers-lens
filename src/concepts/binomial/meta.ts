import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "binomial",
  title: "Coin flips and the binomial",
  level: "probability-stats",
  order: 7,
  intuition: "A result that can happen in many different orders is more likely than one that can happen in few.",
  summary: "Let balls fall through pegs, count their paths, and see why exactly half heads gets rarer as you flip more coins.",
  hook: "Flip a fair coin 10 times. Exactly 5 heads is the most likely result, but how likely is it?",
  prerequisites: ["counting", "expected-value", "spread"],
  next: ["normal-distribution"],
  tags: ["binomial distribution", "coin", "bernoulli trials", "galton board", "pascal's triangle", "n choose k", "standard deviation", "simulation"],
} as const satisfies ConceptMeta;
