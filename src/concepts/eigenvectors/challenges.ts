import type { Challenge } from "@/lib/concepts/types";
import { toScaled } from "@/lib/math/exact";
import type { EigenState } from "./math";

/** Entries and trace in whole hundredths, det A in ten-thousandths, so every check compares whole numbers. */
function whole(s: EigenState) {
  const [a, b, c, d] = [s.a, s.b, s.c, s.d].map((n) => toScaled(n)!);
  return { noZeros: a !== 0 && b !== 0 && c !== 0 && d !== 0, tr: a + d, det: a * d - b * c };
}

export const challenges: readonly Challenge<EigenState>[] = [
  {
    id: "four-and-minus-one",
    // Trace 3 and determinant −4, for example [[1, 3], [2, 2]].
    prompt: "Make the eigenvalues exactly 4 and −1, with no entry equal to 0.",
    check: (s) => {
      const { noZeros, tr, det } = whole(s);
      return noZeros && tr === 300 && det === -40_000;
    },
  },
  {
    id: "every-arrow",
    // −I
    prompt: "Make every arrow an eigenvector with λ = −1.",
    check: (s) => s.a === -1 && s.b === 0 && s.c === 0 && s.d === -1,
  },
  {
    id: "none-left",
    // Negative discriminant, for example [[1, −1], [1, 1]].
    prompt: "Find a matrix with no real eigenvectors and no entry equal to 0.",
    check: (s) => {
      const { noZeros, tr, det } = whole(s);
      return noZeros && tr * tr - 4 * det < 0;
    },
  },
];
