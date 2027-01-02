import type { Challenge } from "@/lib/concepts/types";
import type { FitState } from "./math";

// x sits on a grid of 0.25, a and r on 0.5, p and q on whole numbers, so everything can be compared exactly.
export const challenges: readonly Challenge<FitState>[] = [
  {
    id: "below-one",
    // Every negative number: its square is positive.
    prompt: "Two graphs, x > x²: find a number below 1 whose square is bigger than the number.",
    check: (s) => s.view === "graphs" && s.pair === "square" && s.x < 1 && s.x * s.x > s.x,
  },
  {
    id: "minus-one-to-five",
    // The middle of −1 and 5 is 2, and both are 3 away from it.
    prompt: "Distance: make |x − a| < r describe exactly the numbers between −1 and 5.",
    check: (s) => s.view === "distance" && s.a === 2 && s.r === 3,
  },
  {
    id: "one-to-four",
    prompt: "Sign chart: make (x − p)(x − q) negative exactly for 1 < x < 4.",
    check: (s) => s.view === "chart" && Math.min(s.p, s.q) === 1 && Math.max(s.p, s.q) === 4,
  },
];
