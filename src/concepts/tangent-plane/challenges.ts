import type { Challenge } from "@/lib/concepts/types";
import { estimateOf, gradientAt, type TangentState } from "./math";

const atQuestion = ({ surface, p }: TangentState) => surface === "garden" && p[0] === 10 && p[1] === 5;

export const challenges: readonly Challenge<TangentState>[] = [
  {
    id: "no-change",
    // 5Δx + 10Δy = 0 with a step that isn't 0: the real change is Δx · Δy.
    prompt: "Garden 10 × 5: find a step for which the estimate says “no change”, although the area does change.",
    check: (s) => atQuestion(s) && estimateOf(s).estimate === 0 && estimateOf(s).exact !== 0,
  },
  {
    id: "two-four",
    // (−2x, −4y) = (2, 4) only at (−1, −1).
    prompt: "Oval hill: find the place where the plane climbs 2 meters per square to the east and 4 meters per square to the north.",
    check: ({ surface, p }) => surface === "hill" && gradientAt("hill", p)![0] === 2 && gradientAt("hill", p)![1] === 4,
  },
  {
    id: "off-by-a-hundredth",
    // |Δx · Δy| = 0.01, for example 0.1 and 0.1.
    prompt: "Garden 10 × 5: find a step whose estimate is off by exactly 0.01 m².",
    check: (s) => atQuestion(s) && Math.abs(estimateOf(s).error!) === 0.01,
  },
];
