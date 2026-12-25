import type { Challenge } from "@/lib/concepts/types";
import { countsOf, type CondState } from "./math";

// Exact checks: whole numbers of people out of 1000.

export const challenges: readonly Challenge<CondState>[] = [
  {
    id: "half",
    // For example 10 sick per 100 with the same test: 90 sick and 90 healthy people flagged.
    prompt: "Make a flag mean exactly a 50% chance of being sick.",
    check: (s) => {
      const c = countsOf(s);
      return c.flagged > 0 && c.hit === c.wrong;
    },
  },
  {
    id: "useless",
    // Flag 90% of the healthy too: then a flag says nothing about who is sick.
    prompt: "Make a test that flags 90% of the sick and still tells you nothing: a flag leaves the chance of being sick exactly as it was.",
    check: (s) => {
      const c = countsOf(s);
      return s.d === 90 && c.flagged > 0 && c.hit * c.all === c.sick * c.flagged;
    },
  },
  {
    id: "all-clear",
    // Flag all of the sick, and not all of the healthy.
    prompt: "Make a test where not being flagged means you are certainly healthy (and somebody isn’t flagged).",
    check: (s) => {
      const c = countsOf(s);
      return c.unflagged > 0 && c.miss === 0;
    },
  },
];
