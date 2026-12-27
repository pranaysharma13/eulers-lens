import type { Challenge } from "@/lib/concepts/types";
import { compareFractions } from "@/lib/math/exact";
import { HI, LO, ratio, type Frac, type FracState } from "./math";

// Whole-number checks. Either of the two fractions may be the one you were looking for.
const either = (s: FracState, ok: (f: Frac) => boolean) => ok(s.p) || ok(s.q);

export const challenges: readonly Challenge<FracState>[] = [
  {
    id: "squeeze-in",
    // With denominators up to 20, only 8/13 and 11/18.
    prompt: "Find a fraction strictly between 3/5 and 5/8.",
    check: (s) => either(s, (f) => compareFractions(ratio(f), ratio(LO)) > 0 && compareFractions(ratio(f), ratio(HI)) < 0),
  },
  {
    id: "halfway",
    // 5/12.
    prompt: "Find the fraction exactly halfway between 1/3 and 1/2.",
    check: (s) => either(s, (f) => 12 * f.n === 5 * f.d),
  },
  {
    id: "near-root-two",
    // 7/5 is ≈ 0.01421 away, 10/7 is ≈ 0.01436 away.
    prompt: "Using a denominator below 10, get as close to √2 as you can. (Switch on the √2 mark.)",
    check: (s) => either(s, (f) => f.d < 10 && 5 * f.n === 7 * f.d),
  },
];
