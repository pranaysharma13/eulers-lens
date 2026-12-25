import type { Challenge } from "@/lib/concepts/types";
import { exactStats, shownA, type SpreadState } from "./math";

// Exact checks: trips are whole minutes and every statistic is a reduced fraction. Bus A counts as it is drawn.
const settled = (s: SpreadState) => s.upper === "A" && shownA(s).every(Number.isInteger) && s.b.every(Number.isInteger);
const either = (s: SpreadState, ok: (xs: readonly number[]) => boolean) => settled(s) && (ok(shownA(s)) || (s.showB && ok(s.b)));
const equal = (p: { num: number; den: number }, q: { num: number; den: number }) => p.num === q.num && p.den === q.den;

export const challenges: readonly Challenge<SpreadState>[] = [
  {
    id: "sd-zero",
    // Only when every trip takes the same time.
    prompt: "Make a bus with at least three trips whose standard deviation is exactly 0.",
    check: (s) => either(s, (xs) => xs.length >= 3 && exactStats(xs).variance.num === 0),
  },
  {
    id: "same-range",
    // For example bus A at 10, 19, 20, 21, 30 with bus B as it starts: variances 40.4 and 50.
    prompt: "Give the two buses the same mean and the same range, but different standard deviations.",
    check: (s) => {
      if (!settled(s) || !s.showB) return false;
      const [p, q] = [exactStats(shownA(s)), exactStats(s.b)];
      return equal(p.mean, q.mean) && p.range === q.range && !equal(p.variance, q.variance);
    },
  },
  {
    id: "sd-one",
    // For example 19, 19, 21, 21.
    prompt: "Make a bus with exactly four trips whose standard deviation is exactly 1 minute.",
    check: (s) => either(s, (xs) => xs.length === 4 && equal(exactStats(xs).variance, { num: 1, den: 1 })),
  },
];
