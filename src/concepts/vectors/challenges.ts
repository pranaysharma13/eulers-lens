import type { Challenge } from "@/lib/concepts/types";
import { toScaled } from "@/lib/math/exact";
import type { Vec, VectorsState } from "./math";

/** A vector in whole hundredths, so every check below compares whole numbers. */
const whole = ([x, y]: Vec) => [toScaled(x)!, toScaled(y)!] as const;
const isZero = (w: Vec) => w[0] === 0 && w[1] === 0;
const crossN = (p: Vec, q: Vec) => {
  const [a, b] = whole(p);
  const [c, d] = whole(q);
  return a * d - b * c;
};

export const challenges: readonly Challenge<VectorsState>[] = [
  {
    id: "sum-of-length-5",
    // For example (2, 1) + (2, 2) = (4, 3).
    prompt: "Make u + v exactly 5 long, with neither u nor v lying on an axis.",
    check: (s) => {
      const [a, b] = whole(s.u);
      const [c, d] = whole(s.v);
      return s.showSum && a !== 0 && b !== 0 && c !== 0 && d !== 0 && (a + c) ** 2 + (b + d) ** 2 === 500 ** 2;
    },
  },
  {
    id: "cancel-out",
    // v = −u.
    prompt: "Make u + v the zero vector, without making u zero.",
    check: (s) => {
      const [a, b] = whole(s.u);
      const [c, d] = whole(s.v);
      return s.showSum && !isZero(s.u) && a + c === 0 && b + d === 0;
    },
  },
  {
    id: "out-of-reach",
    // For example u = (2, 1), v = (−2, −1) with T = (2.5, 3).
    prompt: "Turn on the combination, then choose two nonzero arrows that can never reach T.",
    check: (s) => s.showCombo && !isZero(s.u) && !isZero(s.v) && crossN(s.u, s.v) === 0 && crossN(s.u, s.target) !== 0,
  },
];
