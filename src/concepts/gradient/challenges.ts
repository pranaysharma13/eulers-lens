import type { Challenge } from "@/lib/concepts/types";
import { gradientOf, type GradientState } from "./math";

export const challenges: readonly Challenge<GradientState>[] = [
  {
    id: "straight-up",
    // (−2x, −4y) points at (0, 0) only when x = 0 or y = 0.
    prompt: "Oval hill: find a place, not the summit itself, where the steepest way up leads straight to the summit.",
    check: ({ hill, p }) => hill === "oval" && (p[0] === 0) !== (p[1] === 0),
  },
  {
    id: "slope-five",
    // 4x² + 16y² = 25 on the half grid, off the axes: (±1.5, ±1).
    prompt: "Oval hill: find a place where neither partial derivative is 0 and the steepest slope is exactly 5.",
    check: ({ hill, p }) => {
      const [gx, gy] = gradientOf(hill, p);
      return hill === "oval" && gx !== 0 && gy !== 0 && gx * gx + gy * gy === 25;
    },
  },
  {
    id: "half-steep",
    // cos 60° = 1/2: 60° to either side of southwest (225°).
    prompt: "Oval hill, at (2, 1): turn on the spot until your way up is exactly half as steep as the steepest one.",
    check: ({ hill, p, turn, dir }) => hill === "oval" && turn && p[0] === 2 && p[1] === 1 && (dir === 165 || dir === 285),
  },
];
