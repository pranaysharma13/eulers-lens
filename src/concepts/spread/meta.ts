import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "spread",
  title: "Spread: how far from the middle",
  level: "probability-stats",
  order: 2,
  intuition: "The standard deviation tells you how far values typically sit from their mean, in the same unit as the values.",
  summary: "Compare two buses with the same average, turn distances into squares, and find the one number that says how scattered they are.",
  hook: "Two buses both average 20 minutes. Bus A’s last five trips took 18, 19, 20, 21 and 22 minutes. Bus B’s took 10, 15, 20, 25 and 30. How much less predictable is bus B, as one number?",
  prerequisites: ["mean-median", "pythagorean-theorem"],
  next: ["probability", "normal-distribution"],
  tags: ["statistics", "standard deviation", "variance", "range", "deviation", "scatter", "mean absolute deviation", "consistency"],
} as const satisfies ConceptMeta;
