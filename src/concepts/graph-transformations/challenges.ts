import type { Challenge } from "@/lib/concepts/types";
import type { MoveState } from "./math";

// All four numbers sit on a grid of 0.5, so everything can be compared exactly.
export const challenges: readonly Challenge<MoveState>[] = [
  {
    id: "start-of-the-root",
    // √x starts at (0, 0), and that point lands on (h, k). With a = 0 there would be no root left.
    prompt: "Take √x and move it so that it starts at (2, −1).",
    check: (s) => s.base === "root" && s.h === 2 && s.k === -1 && s.a !== 0,
  },
  {
    id: "upside-down-v",
    // From (1, 4) down to (3, 0) is a slope of −2. a and b both work on it: a·|b| = −2.
    prompt: "Take |x| and make a V with its tip at (1, 4) that goes through (3, 0).",
    check: (s) => s.base === "vee" && s.h === 1 && s.k === 4 && s.a * Math.abs(s.b) === -2,
  },
  {
    id: "three-times-as-often",
    prompt: "Take the wave. With nothing but a sideways squeeze, make it repeat 3 times as often.",
    check: (s) => s.base === "wave" && s.b === 3 && s.a === 1 && s.h === 0 && s.k === 0,
  },
];
