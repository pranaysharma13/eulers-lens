import type { Challenge } from "@/lib/concepts/types";
import { heightAfter, stepsDone, type DescentState } from "./math";

const longValley = (s: DescentState) => s.view === "valley" && s.a === 4 && s.start[0] === 4 && s.start[1] === 1;

export const challenges: readonly Challenge<DescentState>[] = [
  {
    id: "ten-steps",
    // Step size 0.2 gives ≈ 0.0007312, its neighbors 0.19 and 0.21 give ≈ 0.001135 and ≈ 0.002084.
    prompt: "Long valley, from (4, 1): get below a height of 0.001 in exactly 10 steps.",
    check: (s) => longValley(s) && stepsDone(s) === 10 && heightAfter(s, 10) < 0.001,
  },
  {
    id: "largest",
    // y shrinks as long as the step size is below 0.25, and the slider moves in hundredths.
    prompt: "Long valley, from (4, 1): find the largest step size on the slider that still gets closer and closer to the bottom.",
    check: (s) => longValley(s) && Math.round(s.eta * 100) === 24,
  },
  {
    id: "one-step",
    // Both factors are 1 − 2 · 0.5 = 0.
    prompt: "Round valley, from any place but the bottom: land exactly on the bottom in a single step.",
    check: (s) => s.view === "valley" && s.a === 1 && (s.start[0] !== 0 || s.start[1] !== 0) && stepsDone(s) >= 1 && Math.round(s.eta * 100) === 50,
  },
];
