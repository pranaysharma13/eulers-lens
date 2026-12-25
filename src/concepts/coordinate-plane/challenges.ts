import type { Challenge } from "@/lib/concepts/types";
import { toScaled } from "@/lib/math/exact";
import { placeOf, reflectY, samePoint, type CoordState, type Vec } from "./math";

/** Twice the midpoint in whole hundredths, so the comparison is exact: M = (a, b) ⇔ P + Q = (2a, 2b). */
const midpointIs = ({ p, q }: CoordState, [a, b]: Vec) =>
  toScaled(p[0])! + toScaled(q[0])! === 200 * a && toScaled(p[1])! + toScaled(q[1])! === 200 * b;

const quadrant = (p: Vec) => {
  const pl = placeOf(p);
  return pl.kind === "quadrant" ? pl.name : null;
};

export const challenges: readonly Challenge<CoordState>[] = [
  {
    id: "midpoint-origin",
    // For example P = (−2, 1), Q = (2, −1): Q must be P after a half turn.
    prompt: "Turn on Q and the midpoint, then make the midpoint exactly (0, 0) with P in quadrant II.",
    check: (s) => s.showQ && s.showMidpoint && quadrant(s.p) === "II" && midpointIs(s, [0, 0]),
  },
  {
    id: "mirror-is-q",
    // For example P = (2, 1) with Q = (−2, 1).
    prompt: "Turn on Q, then place P off both axes so that its reflection across the y-axis is exactly Q.",
    check: (s) => s.showQ && quadrant(s.p) !== null && samePoint(reflectY(s.p), s.q),
  },
  {
    id: "bury-it-again",
    // For example P = (−2, 1), Q = (4, 3), or P = (−1, 5), Q = (3, −1).
    prompt: "With Q and the midpoint on, place P and Q in different quadrants so that the midpoint is exactly (1, 2).",
    check: (s) => {
      const [a, b] = [quadrant(s.p), quadrant(s.q)];
      return s.showQ && s.showMidpoint && a !== null && b !== null && a !== b && midpointIs(s, [1, 2]);
    },
  },
];
