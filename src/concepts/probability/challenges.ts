import type { Challenge } from "@/lib/concepts/types";
import { wholeTotals, withTotal, type ProbState } from "./math";

// Exact checks: a probability here is a count of squares out of 36.
const two = (s: ProbState) => s.mode === "two";

export const challenges: readonly Challenge<ProbState>[] = [
  {
    id: "a-quarter",
    // Nine squares, for example both dice at most 3.
    prompt: "Select an event whose probability is exactly 1/4.",
    check: (s) => two(s) && s.event.length === 9,
  },
  {
    id: "twin-totals",
    // For example 6 and 8, with 5 squares each.
    prompt: "Find two different totals that are equally likely, and select every outcome of both (and nothing else).",
    check: (s) => {
      const totals = two(s) ? wholeTotals(s.event) : null;
      return totals?.length === 2 && withTotal(totals[0]).length === withTotal(totals[1]).length;
    },
  },
  {
    id: "third-apart",
    // P(A) − P(not A) = ±1/3 means 12 or 24 squares.
    prompt: "Select an event so that its probability and the probability of it not happening differ by exactly 1/3.",
    check: (s) => two(s) && Math.abs(s.event.length - (36 - s.event.length)) === 12,
  },
];
