import type { ConceptMeta } from "@/lib/concepts/types";

export const meta = {
  slug: "solving-equations",
  title: "Solving equations: keep the balance",
  level: "algebra",
  order: 1,
  intuition: "An equation is a scale in balance: do the same to both sides, and it stays level until the unknown stands alone.",
  hook: "Three identical boxes and a 4 kg weight balance 19 kg on the other pan. How heavy is one box?",
  summary: "Take weights and boxes off both pans, meet a balloon that pulls up, and see an equation as two lines that cross once, never, or everywhere.",
  prerequisites: ["negative-numbers", "fractions", "functions"],
  next: ["slope", "quadratics", "inequalities"],
  tags: ["algebra", "equation", "unknown", "variable", "solve for x", "linear equation", "balance", "solution", "no solution", "identity"],
} as const satisfies ConceptMeta;
