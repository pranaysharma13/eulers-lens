import type { Challenge } from "@/lib/concepts/types";
import { compareBig, hundredths, valueAt, type GrowthState } from "./math";

const HUNDREDTH = { num: BigInt(1), den: BigInt(100) };

export const challenges: readonly Challenge<GrowthState>[] = [
  {
    id: "eighty-one",
    // Only 3 works.
    prompt: "Start at 1 and multiply by the same factor 4 times. Reach exactly 81.",
    check: (s) => s.start === 1 && s.n === 4 && compareBig(valueAt(s, 4), { num: BigInt(81), den: BigInt(1) }) === 0,
  },
  {
    id: "overtake",
    // 21 steps: 20,971.52 against 21,000. 22 steps: 41,943.04 against 22,000.
    prompt: "Start at 0.01, double at every step, and race a line that adds 1000 each step. Go to the step from which doubling stays ahead.",
    check: (s) => s.start === 0.01 && hundredths(s.factor) === 200 && s.line === 1000 && s.n === 22,
  },
  {
    id: "below-one-percent",
    // Only 0.5 works: 1.5625% is left after 6 steps and 0.78125% after 7.
    prompt: "Find a factor that leaves less than 1% of the start after 7 steps, but not yet after 6.",
    check: (s) => s.n === 7 && compareBig(valueAt({ ...s, start: 1 }, 7), HUNDREDTH) < 0 && compareBig(valueAt({ ...s, start: 1 }, 6), HUNDREDTH) >= 0,
  },
];
