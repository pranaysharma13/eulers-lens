import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "mean-median",
  title: "Center: mean and median",
  level: "probability-stats",
  order: 1,
  intuition: "The mean is the point where the data would balance; the median is the value in the middle of the line.",
  summary: "Share money out evenly, balance dots on a line, then watch one rich friend drag the mean while the median stays put.",
  hook: "Nine friends have $20 each. A tenth friend joins with $200. The average is now $38. Is that a fair picture of what a typical friend has?",
  prerequisites: [],
  next: ["spread"],
  tags: ["statistics", "average", "mean", "median", "mode", "outlier", "balance point", "typical value", "center"],
} as const satisfies ConceptMeta;
