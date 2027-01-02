import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "sequences-and-sums",
  title: "Sequences and sums: steady steps, steady factors",
  level: "algebra",
  order: 9,
  intuition: "A list that grows by steady steps or by steady factors can be added up without adding: arrange it cleverly, and a long sum shrinks to a short one.",
  hook: "A staircase of blocks has 1 block in its first column, 2 in the next, and so on up to 40 in the last. How many blocks is that?",
  summary: "Turn a staircase into half a rectangle, see why doublings always add up to one less than the next, and make a long sum collapse.",
  prerequisites: ["exponential-growth"],
  next: ["integral-as-area", "fundamental-theorem"],
  tags: ["algebra", "sequence", "series", "sum", "arithmetic sequence", "geometric sequence", "geometric series", "sigma", "differences", "telescoping", "triangular numbers", "repeating decimal", "staircase"],
} as const satisfies ConceptMeta;
