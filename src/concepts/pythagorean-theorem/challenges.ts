import type { Challenge } from "@/lib/concepts/types";
import { distance, hund, type PyState } from "./math";

// Exact checks on integers: legs and points are whole numbers of hundredths, C is whole degrees.
const isqrtExact = (n: number) => {
  const r = Math.round(Math.sqrt(n));
  return r * r === n;
};

export const challenges: readonly Challenge<PyState>[] = [
  {
    id: "whole-triangle",
    // A right triangle with whole-number legs and a whole-number hypotenuse, other than 3-4-5 (in either order).
    prompt: "Find a right triangle with whole-number sides, other than 3, 4, 5.",
    check: (s) => {
      if (s.mode !== "triangle" || s.C !== 90) return false;
      const A = hund(s.a);
      const B = hund(s.b);
      if (A % 100 !== 0 || B % 100 !== 0) return false;
      const a = A / 100;
      const b = B / 100;
      if ((a === 3 && b === 4) || (a === 4 && b === 3)) return false;
      return isqrtExact(a * a + b * b);
    },
  },
  {
    id: "seven-not-right",
    // c² = a² + b² − 2ab·cos C. For whole degrees in [30°, 150°], cos C is rational only at 60°, 90° and 120°
    // (Niven's theorem), and otherwise c² is irrational, so c = 7 needs C = 60° or 120°. Then in hundredths,
    // 10^4·c² = A² + B² ∓ AB, which must equal 490000. Examples: 3, 5 at 120°; 3, 8 or 5, 8 at 60°.
    prompt: "Without a right angle, make the third side exactly 7.",
    check: (s) => {
      if (s.mode !== "triangle" || (s.C !== 60 && s.C !== 120)) return false;
      const A = hund(s.a);
      const B = hund(s.b);
      const N = A * A + B * B + (s.C === 60 ? -A * B : A * B);
      return N === 490000;
    },
  },
  {
    id: "slanted-five",
    // Distance exactly 5 with both Δx ≠ 0 and Δy ≠ 0: Δx² + Δy² = 25 in hundredths squared.
    prompt: "Place P and Q exactly 5 apart, without lining them up horizontally or vertically.",
    check: (s) => {
      if (s.mode !== "distance") return false;
      const d = distance(s.p, s.q);
      return d.dx !== 0 && d.dy !== 0 && d.sumN === 250000;
    },
  },
];
