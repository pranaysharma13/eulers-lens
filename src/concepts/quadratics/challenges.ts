import type { Challenge } from "@/lib/concepts/types";
import { hund, type QuadState } from "./math";

// Exact checks on the hundredths integers (a on the 0.25 grid, h and k on the 0.5 grid).
export const challenges: readonly Challenge<QuadState>[] = [
  {
    id: "roots-minus1-3",
    // Roots h ± √(−k/a) are −1 and 3 exactly when h = 1 and −k/a = 4, i.e. k = −4a.
    prompt: "Make a parabola whose roots are exactly −1 and 3, but with a ≠ 1.",
    check: (s) => hund(s.h) === 100 && hund(s.k) === -4 * hund(s.a) && hund(s.a) !== 100,
  },
  {
    id: "one-root-at-2",
    // Exactly one root means D = −4ak = 0, so k = 0, and the root is then x = h.
    prompt: "Make a parabola that touches the x-axis at exactly one point, x = 2.",
    check: (s) => hund(s.h) === 200 && hund(s.k) === 0,
  },
  {
    id: "down-no-roots",
    // Opens down: a < 0. No real roots: D = −4ak < 0, so k < 0 as well.
    prompt: "Make a parabola that opens down and never touches the x-axis.",
    check: (s) => hund(s.a) < 0 && hund(s.k) < 0,
  },
];
