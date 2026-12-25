import type { Challenge } from "@/lib/concepts/types";
import { areaOf, type NormalState } from "./math";

const inCurve = (s: NormalState) => s.view === "curve";

export const challenges: readonly Challenge<NormalState>[] = [
  {
    id: "half",
    prompt: "Shade exactly half of the area using only one bound (“above” or “below”).",
    check: (s) => inCurve(s) && s.side !== "between" && (s.side === "above" ? s.lo : s.hi) === s.mu,
  },
  {
    id: "find-sd",
    // 175 has to be one standard deviation above the mean.
    prompt: "In another town the mean is also 170 cm, and about 34.13% of adults are between 170 and 175 cm tall. Shade that range and find the standard deviation.",
    check: (s) => inCurve(s) && s.side === "between" && s.mu === 170 && s.lo === 170 && s.hi === 175 && s.sigma === 5,
  },
  {
    id: "ninety-five",
    // With mean 170 and SD 10: 150.4 to 189.6 cm (z = 1.96).
    prompt: "Shade 95% of the area, give or take 0.1 percentage points, with both bounds equally far from the mean.",
    check: (s) => inCurve(s) && s.side === "between" && Math.round(5 * (s.lo + s.hi)) === Math.round(10 * s.mu) && Math.abs(areaOf(s).value - 0.95) <= 0.001,
  },
];
