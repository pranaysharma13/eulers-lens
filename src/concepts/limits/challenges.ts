import type { Challenge } from "@/lib/concepts/types";
import type { LimitState } from "./math";

// Dragged x values are on the 0.01 grid and ε is on the 0.05 grid, so the checks work in whole
// millionths and hundredths. Only the "approach" animations pass through other values; those are
// judged at a resolution of one millionth.
const micro = (v: number) => Math.round(v * 1e6);

export const challenges: readonly Challenge<LimitState>[] = [
  {
    id: "inside-window",
    // For x ≠ 1, |f(x) − 2| = |x − 1|, so the graph is inside the band 2 ± ε exactly when |x − 1| < ε.
    prompt: "On (x² − 1)/(x − 1), set ε = 0.1, then put x where the point (x, f(x)) is inside the band.",
    check: (s) =>
      s.fn === "hole" && Math.round(s.eps * 100) === 10 && Math.abs(micro(s.x) - 1e6) < 100000,
  },
  {
    id: "sinc-close",
    // 1 − sin x / x is about x²/6 near 0, so this holds for |x| ≤ 0.07 on the grid and fails from 0.08 on.
    prompt: "Get sin x / x within 0.001 of 1.",
    check: (s) => s.fn === "sinc" && Math.abs(Math.sin(s.x) / s.x - 1) < 0.001,
  },
  {
    id: "blowup-100",
    // 1/x² > 100 exactly when |x| < 0.1 (x = ±0.1 gives exactly 100, which does not count).
    prompt: "Make 1/x² bigger than 100.",
    check: (s) => s.fn === "blowup" && Math.abs(micro(s.x)) < 100000,
  },
];
