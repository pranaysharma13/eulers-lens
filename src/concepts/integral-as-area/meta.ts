import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "integral-as-area",
  title: "The integral as area",
  level: "calculus",
  order: 4,
  intuition: "The integral adds up infinitely many thin slices to find the exact area under a curve.",
  summary:
    "Fill the area under a curve with rectangles, then use more and thinner ones and watch their total close in on the exact integral.",
  hook: "The curve of x squared rises from 0 to 4 as x goes from 0 to 2, so it fits inside a 2-by-4 box. What fraction of that box lies under the curve?",
  prerequisites: ["limits"],
  next: ["fundamental-theorem", "normal-distribution", "double-integrals"],
  tags: ["calculus", "integral", "area", "Riemann sum", "rectangles", "signed area", "definite integral"],
} as const satisfies ConceptMeta;
