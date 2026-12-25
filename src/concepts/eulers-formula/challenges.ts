import type { Challenge } from "@/lib/concepts/types";
import type { EulerState } from "./math";

/** From 52 steps on, (1 + iπ/n)ⁿ is less than 0.1 away from −1; with 51 it is not (checked in the 5a math script). */
export const FEWEST = 52;

export const challenges: readonly Challenge<EulerState>[] = [
  {
    id: "reach-i",
    prompt: "In the Walk picture, find the angle θ at which the point on the circle is exactly i.",
    check: (s) => s.view === "walk" && s.deg === 90,
  },
  {
    id: "fewest-steps",
    prompt: "Set θ = π. Bring the end of the walk to within 0.1 of −1, with as few steps as possible.",
    check: (s) => s.view === "walk" && s.chain && s.deg === 180 && s.n === FEWEST,
  },
  {
    id: "sixth-roots",
    // The multiples of 60°, which are every other one of the twelve points.
    prompt: "In Roots of 1, select every point whose 6th power is 1, and no others.",
    check: (s) => s.view === "roots" && s.pick && s.picked.join() === "0,2,4,6,8,10",
  },
];
