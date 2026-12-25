import type { Challenge } from "@/lib/concepts/types";
import { toScaled } from "@/lib/math/exact";
import { IDENTITY, sameMatrix, type MatrixState } from "./math";

/** The entries and v in whole hundredths, so every check below compares whole numbers. */
function whole(s: MatrixState) {
  const [a, b, c, d, x, y] = [s.a, s.b, s.c, s.d, ...s.sample].map((n) => toScaled(n)!);
  return { a, b, c, d, x, y };
}

export const challenges: readonly Challenge<MatrixState>[] = [
  {
    id: "left-alone",
    // For example [[0.5, 1], [0, 1]] with v = (2, 1).
    prompt: "Find a matrix that moves the plane but leaves v exactly where it is, with v not zero.",
    check: (s) => {
      const { a, b, c, d, x, y } = whole(s);
      return s.showSample && s.progress === 1 && !sameMatrix(s, IDENTITY) && (x !== 0 || y !== 0) && a * x + b * y === 100 * x && c * x + d * y === 100 * y;
    },
  },
  {
    id: "half-turn",
    // [[−1, 0], [0, −1]]
    prompt: "Give the whole plane a half turn.",
    check: (s) => s.progress === 1 && s.a === -1 && s.b === 0 && s.c === 0 && s.d === -1,
  },
  {
    id: "flatten",
    // Both columns on y = x, for example [[1, 2], [1, 2]].
    prompt: "Flatten the whole plane onto the line y = x, with no entry equal to 0.",
    check: (s) => s.progress === 1 && s.a !== 0 && s.b !== 0 && s.a === s.c && s.b === s.d,
  },
];
