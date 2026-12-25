import type { Challenge } from "@/lib/concepts/types";
import { toScaled } from "@/lib/math/exact";
import type { FnState } from "./math";

/** The input in whole hundredths: x = X/100 exactly, so every check below compares whole numbers. */
const X = (s: FnState) => toScaled(s.x)!;

/** f(x) = x, cleared of fractions. The circle is not a function, so it never counts. */
function givesItself(s: FnState): boolean {
  const k = X(s);
  switch (s.fn) {
    case "linear":
      return 2 * k + 100 === k;
    case "square":
      return k * k === 100 * k;
    case "sqrt":
      return k >= 0 && k * k === 100 * k;
    case "reciprocal":
      return k !== 0 && k * k === 10000;
    case "circle":
      return false;
  }
}

export const challenges: readonly Challenge<FnState>[] = [
  {
    id: "gives-itself",
    // x = −1, with 2x + 1 or with 1/x.
    prompt: "Find a function and an input, other than 0 and 1, where the output is the same number as the input.",
    check: (s) => givesItself(s) && X(s) !== 0 && X(s) !== 100,
  },
  {
    id: "negative-into-square",
    // x = −1.5
    prompt: "Get exactly 2.25 out of f(x) = x² with a negative input.",
    check: (s) => s.fn === "square" && X(s) < 0 && X(s) * X(s) === 22500,
  },
  {
    id: "half-of-itself",
    // √x = x/2 with x > 0 ⇔ 4x = x² ⇔ x = 4.
    prompt: "Find an input above 0 whose square root is exactly half of it.",
    check: (s) => s.fn === "sqrt" && X(s) > 0 && 400 * X(s) === X(s) * X(s),
  },
];
