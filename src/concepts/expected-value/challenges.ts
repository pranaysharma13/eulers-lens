import type { Challenge } from "@/lib/concepts/types";
import { isSettled, varianceOf, type EvState } from "./math";

// Exact checks: results are whole dollars, so sums decide everything.
const total = (s: EvState) => s.nets.reduce((a, b) => a + b, 0);
const inGame = (s: EvState) => (s.view === "game" || s.view === "run") && isSettled(s.nets);

export const challenges: readonly Challenge<EvState>[] = [
  {
    id: "fair-three",
    // For example −1, −1, −1, 0, 0, 3.
    prompt: "Build a fair game (expected value exactly 0) with at least three different results.",
    check: (s) => inGame(s) && total(s) === 0 && new Set(s.nets).size >= 3,
  },
  {
    id: "half-a-dollar",
    // The six results add up to 3, for example a $9 prize on one face.
    prompt: "Build a game that is worth exactly $0.50 per play to you.",
    check: (s) => inGame(s) && total(s) === 3,
  },
  {
    id: "calmer",
    // −1, −1, −1, 1, 1, 1 or −1, −1, 0, 0, 0, 2.
    prompt: "With a $6 prize for a six, the game is fair and its standard deviation is √5. Build a fair game whose standard deviation is exactly 1.",
    check: (s) => {
      if (!inGame(s) || total(s) !== 0) return false;
      const v = varianceOf(s.nets);
      return v.num === 1 && v.den === 1;
    },
  },
];
