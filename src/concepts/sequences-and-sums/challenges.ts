import type { Challenge } from "@/lib/concepts/types";
import { stairs, sumOf, term, type SeqState } from "./math";

// All numbers sit on the grids of the controls, so everything can be compared exactly.
export const challenges: readonly Challenge<SeqState>[] = [
  {
    id: "fifth-and-tenth",
    // Nine steps from 5 to 50, so each is 5. Counting ten steps would give 4.5.
    prompt: "Steady steps: make the first term 5 and the 10th term 50.",
    check: (s) => s.kind === "add" && s.first === 5 && s.n === 10 && term(s, 10) === 50,
  },
  {
    id: "past-a-thousand",
    // 44 columns take 990 blocks and 45 take 1,035.
    prompt: "Add up 1 + 2 + 3 + … and stop at the first number of terms whose sum is above 1,000.",
    check: (s) => s.kind === "add" && s.first === 1 && s.d === 1 && sumOf(s) > 1000 && stairs(s.n - 1) <= 1000,
  },
  {
    id: "one-two-one",
    prompt: "Steady factors: start at 1, multiply by 3 each time, and make the sum exactly 121.",
    check: (s) => s.kind === "times" && s.first === 1 && s.q === 3 && sumOf(s) === 121,
  },
];
