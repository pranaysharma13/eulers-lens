import type { Challenge } from "@/lib/concepts/types";
import type { BinState } from "./math";

// Exact checks: flips are whole and the chance of heads is p20/20, so whole numbers decide everything.
const inBars = (s: BinState) => s.view === "bars";

export const challenges: readonly Challenge<BinState>[] = [
  {
    id: "below-a-fifth",
    // 14 flips: 429/2048 ≈ 20.95%. 16 flips: 6435/32768 ≈ 19.64%.
    prompt: "With a fair coin, find the smallest even number of flips for which exactly half heads has a chance below 1/5. Select that number of heads.",
    check: (s) => inBars(s) && s.p20 === 10 && s.n === 16 && s.k === 8,
  },
  {
    id: "mean-three",
    // For example 10 flips at 30%, or 4 flips at 75%.
    prompt: "Make the mean exactly 3 heads with a coin that isn’t fair.",
    check: (s) => inBars(s) && s.p20 !== 10 && s.n * s.p20 === 60,
  },
  {
    id: "sd-two",
    // Only 25 flips at 20% or at 80%.
    prompt: "Make the standard deviation exactly 2 with a coin that isn’t fair.",
    check: (s) => inBars(s) && s.p20 !== 10 && s.n * s.p20 * (20 - s.p20) === 1600,
  },
];
