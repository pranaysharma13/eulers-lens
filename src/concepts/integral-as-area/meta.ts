import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "integral-as-area",
  title: "The integral as area",
  level: "calculus",
  order: 3,
  intuition: "The integral adds up infinitely many thin slices to find the exact area under a curve.",
  summary:
    "Fill the area under a curve with rectangles, then use more and thinner ones and watch their total close in on the exact integral.",
  prerequisites: ["limits"],
  next: ["fundamental-theorem"],
  tags: ["calculus", "integral", "area", "Riemann sum", "rectangles", "signed area", "definite integral"],
} as const satisfies ConceptMeta;
