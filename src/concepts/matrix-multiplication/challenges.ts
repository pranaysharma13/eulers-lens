import type { Challenge } from "@/lib/concepts/types";
import { IDENTITY, isIdentity, isZero, mulN, productN, sameMat, sameN, toN, type MMState } from "./math";

// Exact checks: every entry is a whole number of hundredths, so the products are compared as exact integers.
const ab = (s: MMState) => mulN(toN(s.A), toN(s.B));
const ba = (s: MMState) => mulN(toN(s.B), toN(s.A));
const I4 = mulN(toN(IDENTITY), toN(IDENTITY)); // the identity in units of 10⁻⁴

export const challenges: readonly Challenge<MMState>[] = [
  {
    id: "commute",
    // For example A = R, B = R·R (a half turn), or two stretches, or A = 2I and anything else.
    prompt: "Find two different matrices, neither of them I, for which the order doesn't matter: AB = BA.",
    check: (s) => !sameMat(s.A, s.B) && !isIdentity(s.A) && !isIdentity(s.B) && sameN(ab(s), ba(s)),
  },
  {
    id: "zero-product",
    // For example A = [1 0; 0 0], B = [0 0; 0 1]: B squashes onto the y-axis, then A squashes that to the origin.
    prompt: "Make the product shown the zero matrix (every point lands on the origin) with neither A nor B all zeros.",
    check: (s) => {
      const P = productN(s);
      return !isZero(s.A) && !isZero(s.B) && P.a === 0 && P.b === 0 && P.c === 0 && P.d === 0;
    },
  },
  {
    id: "undo",
    // For example A = M = [2 1; 1 1] and B = M⁻¹ = [1 −1; −1 2], or A = [2 0; 0 2], B = [0.5 0; 0 0.5].
    prompt: "Make B undo A: A acts, then B puts every point back (BA = I). A must not be I.",
    check: (s) => !isIdentity(s.A) && sameN(ba(s), I4),
  },
];
