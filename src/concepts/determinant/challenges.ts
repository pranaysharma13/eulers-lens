import type { Challenge } from "@/lib/concepts/types";
import { toScaled } from "@/lib/math/exact";
import type { DetState } from "./math";

/** The entries in whole hundredths, and det A in ten-thousandths, so every check compares whole numbers. */
function whole(s: DetState) {
  const entries = [s.a, s.b, s.c, s.d].map((n) => toScaled(n)!);
  const [a, b, c, d] = entries;
  return { entries, det: a * d - b * c };
}

export const challenges: readonly Challenge<DetState>[] = [
  {
    id: "same-area",
    // For example [[2, 1.5], [2, 2]]: 4 − 3 = 1.
    prompt: "Keep every area the same, with no entry equal to 0, 1 or −1.",
    check: (s) => {
      const { entries, det } = whole(s);
      return Math.abs(det) === 10_000 && entries.every((n) => n !== 0 && Math.abs(n) !== 100);
    },
  },
  {
    id: "mirrored-3",
    // det A = −6, for example [[0, 3], [2, 0]].
    prompt: "Turn the triangle of area 0.5 into a mirrored triangle of area 3.",
    check: (s) => s.shape === "triangle" && whole(s).det === -60_000,
  },
  {
    id: "flat-four",
    // For example [[1, 2], [1.5, 3]].
    prompt: "Flatten the plane using four different entries, none of them 0.",
    check: (s) => {
      const { entries, det } = whole(s);
      return det === 0 && new Set(entries).size === 4 && !entries.includes(0);
    },
  },
];
