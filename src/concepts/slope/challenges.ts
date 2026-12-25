import type { Challenge } from "@/lib/concepts/types";
import { toScaled } from "@/lib/math/exact";
import type { SlopeState } from "./math";

/** P₁ and P₂ in whole hundredths, with the rise and run between them, so every check compares whole numbers. */
function whole(s: SlopeState) {
  const [x1, y1, x2, y2] = [...s.p1, ...s.p2].map((v) => toScaled(v)!);
  return { x1, y1, x2, y2, rise: y2 - y1, run: x2 - x1 };
}

export const challenges: readonly Challenge<SlopeState>[] = [
  {
    id: "gentle-downhill",
    // For example P₁ = (0, 3), P₂ = (2, 2), or m = −0.5 and b = 3 with the sliders.
    prompt: "Make a line with slope exactly −1/2 that crosses the y-axis at (0, 3).",
    check: (s) => {
      if (s.mode === "mb") return toScaled(s.m) === -50 && toScaled(s.b) === 300;
      const { x1, y1, x2, y2, rise, run } = whole(s);
      // b = (x₂y₁ − x₁y₂)/run = 3, cleared of the fraction.
      return run !== 0 && 2 * rise === -run && x2 * y1 - x1 * y2 === 300 * run;
    },
  },
  {
    id: "no-slope",
    prompt: "With two points, make a line that has no slope at all.",
    check: (s) => {
      const { rise, run } = whole(s);
      return s.mode === "points" && run === 0 && rise !== 0;
    },
  },
  {
    id: "right-angle",
    // Slope −4/3, for example P₁ = (0, 4), P₂ = (3, 0).
    prompt: "With two points, make a line at a right angle to road one, whose slope is 3/4.",
    check: (s) => {
      const { rise, run } = whole(s);
      return s.mode === "points" && run !== 0 && 3 * rise === -4 * run;
    },
  },
];
