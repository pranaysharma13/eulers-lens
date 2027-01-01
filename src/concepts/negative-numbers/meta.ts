import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "negative-numbers",
  title: "Negative numbers: the line goes both ways",
  level: "foundations",
  order: 1,
  intuition: "Negative numbers carry the number line on past 0, and multiplying by −1 turns the whole line around.",
  hook: "It is −3 °C, and the temperature has been falling steadily by 2 degrees every hour. What was it 2 hours ago?",
  summary: "Walk left and right along the number line, stretch it, turn it around 0, and see why a negative times a negative is positive.",
  prerequisites: [],
  next: ["fractions", "coordinate-plane", "complex-numbers", "inequalities"],
  tags: ["foundations", "negative numbers", "integers", "number line", "opposite", "absolute value", "subtraction", "minus sign", "distance", "zero"],
} as const satisfies ConceptMeta;
