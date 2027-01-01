import type { Challenge } from "@/lib/concepts/types";
import type { UndoState } from "./math";

// u, T and j sit on the controls' grids, so they can be compared exactly.
export const challenges: readonly Challenge<UndoState>[] = [
  {
    id: "half-the-water",
    // F(2) = 6 − 2 = 4, half of 8. The screen's clock shows √2 ≈ 1.41 then.
    prompt: "Tap: stop the film when exactly half of the water has run out.",
    check: (s) => s.scene === "tap" && s.u === 2,
  },
  {
    id: "ten-minutes",
    // The average wait is T/3.
    prompt: "Crowd: open the doors earlier, so that the average wait is exactly 10 minutes.",
    check: (s) => s.scene === "crowd" && s.T === 30,
  },
  {
    id: "minus-two",
    // b · sin b + cos b − 1 rises up to π/2 and falls from there to 3π/2. It passes −2 once, at π.
    prompt: "x · cos x: find the end b where the area is exactly −2.",
    check: (s) => s.scene === "cosine" && s.j === 12,
  },
];
