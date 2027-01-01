import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "improper-integrals",
  title: "Endless regions: infinite length, finite area?",
  level: "calculus",
  order: 11,
  intuition: "A region can go on forever and still have a finite area, if it gets thin fast enough.",
  hook: "Two snails set off at 1 meter an hour and get slower forever: by hour 10 one is ten times as slow, the other a hundred times. Does either ever reach a leaf 10 meters ahead?",
  summary: "Follow two snails that slow down forever, find the border between finite and endless areas, and measure a spike that is infinitely tall.",
  prerequisites: ["fundamental-theorem", "logarithms"],
  next: ["normal-distribution"],
  tags: ["calculus", "improper integral", "infinity", "infinite", "convergence", "divergence", "limit", "area", "comparison", "1/x", "tail"],
} as const satisfies ConceptMeta;
