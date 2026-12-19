import type { Challenge } from "@/lib/concepts/types";
import { bracketsRoot, tempVisits, type ContState } from "./math";

// Exact checks. f(1) is set on a 0.25 grid; bisection ends are binary fractions (exact in floating
// point, and so are their squares); the day's readings are on a 0.5 grid.
export const challenges: readonly Challenge<ContState>[] = [
  {
    id: "fill-hole",
    // The limit at 1 is 2, so the patched function is continuous at 1 exactly when f(1) = 2.
    prompt: "On (x² − 1)/(x − 1), define f(1) so that the function is continuous at 1.",
    check: (s) => s.mode === "graph" && s.fn === "hole" && s.patchOn && Math.round(s.patch * 100) === 200,
  },
  {
    id: "trap-root",
    // Widths are powers of 2: 1/64 = 0.015625 > 0.01 and 1/128 = 0.0078125 ≤ 0.01, so no tie at 0.01.
    prompt: "Trap √2 in an interval of width at most 0.01.",
    check: (s) => s.mode === "bisect" && bracketsRoot(s.lo, s.hi) && s.hi - s.lo <= 0.01,
  },
  {
    id: "three-visits",
    prompt: "Make the morning read exactly 17 °C at three or more separate times.",
    check: (s) => s.mode === "temp" && tempVisits(s.temps).length >= 3,
  },
];
