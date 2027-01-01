import type { Challenge } from "@/lib/concepts/types";
import type { RatioState } from "./math";

// The factor sits on a grid of 0.25, prices on whole dollars and changes on steps of 5%, so everything can be compared exactly.
export const challenges: readonly Challenge<RatioState>[] = [
  {
    id: "nine-times",
    // k² = 9.
    prompt: "Scale: make the area exactly 9 times as large.",
    check: (s) => s.view === "scale" && s.k === 3,
  },
  {
    id: "before-the-sale",
    // 48 ÷ 0.8 = 60. The other change is 0%.
    prompt: "Percent: what price is $48 after 20% off? (Use one change, and set the other to 0%.)",
    check: (s) => s.view === "percent" && s.price === 60 && ((s.p1 === -20 && s.p2 === 0) || (s.p1 === 0 && s.p2 === -20)),
  },
  {
    id: "back-again",
    // 1.25 × 0.8 = 1.
    prompt: "Percent: the price first goes up 25%. Find the second change that brings it back exactly.",
    check: (s) => s.view === "percent" && s.p1 === 25 && s.p2 === -20,
  },
];
