import type { Challenge } from "@/lib/concepts/types";
import { circleRange, rateOf, slopeOf, type ChainState } from "./math";

export const challenges: readonly Challenge<ChainState>[] = [
  {
    id: "one-meter",
    // The heights run from 12 − r² down to 12 − 2r², so the difference is r².
    prompt: "Oval hill: find the circle on which the highest and the lowest point differ by exactly 1 m.",
    check: ({ hill, path, r }) => hill === "oval" && path === "circle" && circleRange(hill, r)[0] - circleRange(hill, r)[1] === 1,
  },
  {
    id: "clockwise",
    // Northeast and southwest: the slope is r there, the largest on the circle.
    prompt: "Oval hill, circle of radius 2, walking clockwise: stop where you climb fastest.",
    check: (s) => s.hill === "oval" && s.path === "circle" && s.r === 2 && s.way === -1 && rateOf(s) === 2 * s.speed,
  },
  {
    id: "slope-four",
    // −4 cos − 4 sin = 4 only for west and south.
    prompt: "Oval hill, straight path through (2, 1): find a direction in which the slope at (2, 1) is exactly 4.",
    check: (s) => s.hill === "oval" && s.path === "line" && slopeOf({ ...s, along: 0 }) === 4,
  },
];
