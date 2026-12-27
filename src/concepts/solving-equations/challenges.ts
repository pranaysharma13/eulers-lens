import type { Challenge } from "@/lib/concepts/types";
import { solve, type EqState } from "./math";

// Whole numbers of boxes and kilograms, so the solution is an exact fraction.
const isSolution = (s: EqState, num: number, den: number) => {
  const sol = solve(s);
  return sol.kind === "one" && sol.x.num === num && sol.x.den === den;
};

export const challenges: readonly Challenge<EqState>[] = [
  {
    id: "minus-two",
    // For example x + 5 = 3: this box pulls up.
    prompt: "Build an equation whose only solution is x = −2.",
    check: (s) => isSolution(s, -2, 1),
  },
  {
    id: "never",
    prompt: "With at least one box on each pan, build an equation that has no solution.",
    check: (s) => s.a > 0 && s.c > 0 && solve(s).kind === "none",
  },
  {
    id: "one-third",
    // For example 5x + 1 = 2x + 2.
    prompt: "With boxes on both pans, build an equation whose solution is x = 1/3.",
    check: (s) => s.a > 0 && s.c > 0 && isSolution(s, 1, 3),
  },
];
