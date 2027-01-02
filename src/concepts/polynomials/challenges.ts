import type { Challenge } from "@/lib/concepts/types";
import { heightAt, meetings, rootsOf, type PolyState } from "./math";

const sorted = (s: PolyState) => rootsOf(s).sort((p, q) => p - q).join();

// Roots are whole numbers, and a and the level are multiples of 1/2, so everything can be compared exactly.
export const challenges: readonly Challenge<PolyState>[] = [
  {
    id: "double-root",
    // a · (0 + 1)(0 − 2)² = 4a = −4, so a = −1.
    prompt: "Make a curve of degree 3 with a double root at 2 and a root at −1 that passes through (0, −4).",
    check: (s) => sorted(s) === "-1,2,2" && heightAt(s, 0) === -4,
  },
  {
    id: "exactly-twice",
    // Three times between the turns at 0 and 4, once outside. Only the two turning heights give two.
    prompt: "Build x³ + 3x²: three roots, −3, 0 and 0, with a = 1. Which level other than 0 meets it exactly twice?",
    check: (s) => sorted(s) === "-3,0,0" && s.a === 1 && s.level !== 0 && meetings(s).count === 2,
  },
  {
    id: "touch-twice",
    prompt: "Make a curve of degree 4 that touches the x-axis at two places and never crosses it.",
    check: (s) => /^(-?\d),\1,(?!\1,)(-?\d),\2$/.test(sorted(s)),
  },
];
