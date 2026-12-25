import type { Challenge } from "@/lib/concepts/types";
import { matchesMystery, type FourierState } from "./math";

export const challenges: readonly Challenge<FourierState>[] = [
  {
    id: "cancel-middle",
    // At x = π/2, sin x = 1 and sin 3x = −1, so the two amounts must be equal.
    prompt: "Set by hand: use only sin x and sin 3x, both turned on, and make the sum exactly 0 at x = π/2.",
    check: (s) => s.view === "hand" && s.bars[0] !== 0 && s.bars[0] === s.bars[2] && [1, 3, 4, 5].every((i) => s.bars[i] === 0),
  },
  {
    id: "mystery",
    // sin 2x − 0.5 sin 5x. Multiply and average finds both amounts without guessing.
    prompt: "Match the mystery wave. It is made of two sine waves, and “Multiply and average” can tell you which ones and how much.",
    check: (s) => s.view === "hand" && s.target === "mystery" && matchesMystery(s.bars),
  },
  {
    id: "triangle-top",
    // Four waves reach 0.9496 at the top, five reach 0.9596.
    prompt: "Add up the triangle wave until its highest point is above 0.95, with as few waves as possible.",
    check: (s) => s.view === "sum" && s.target === "triangle" && s.n === 5,
  },
];
