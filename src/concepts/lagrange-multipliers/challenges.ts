import type { Challenge } from "@/lib/concepts/types";
import { topOf, type LagrangeState } from "./math";

export const challenges: readonly Challenge<LagrangeState>[] = [
  {
    id: "ten-and-a-half",
    // 12 − 2c²/3 = 10.5 for c = ±1.5. With a = b = 2 it is the same trail written twice as large.
    prompt: "Oval hill: move the trail x + y = c so that its highest point is at exactly 10.5 m.",
    check: (s) => s.hill === "oval" && s.trail === "line" && s.a === s.b && topOf(s).h === 10.5,
  },
  {
    id: "top-is-closest",
    // Only trails along an axis: a = 0 or b = 0.
    prompt: "Oval hill: turn a straight trail that misses the summit until its highest point is also its closest point to the summit.",
    check: (s) => s.hill === "oval" && s.trail === "line" && s.c !== 0 && s.a * s.b === 0,
  },
  {
    id: "lambda-zero",
    // λ = (1 − r)/r at the highest point, so r = 1: the trail runs over the summit.
    prompt: "Round trail: find the radius for which λ is 0 at the highest point. What is special about that trail?",
    check: (s) => s.trail === "loop" && topOf(s).lambda === 0,
  },
];
