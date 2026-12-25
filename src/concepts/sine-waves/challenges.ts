import type { Challenge } from "@/lib/concepts/types";
import { cancels, type SineState } from "./math";

export const challenges: readonly Challenge<SineState>[] = [
  {
    id: "three-to-27",
    // Amplitude 12, center line 15.
    prompt: "Make a wheel whose cars go from 3 m up to 27 m.",
    check: (s) => s.second !== "add" && s.c - s.A === 3 && s.c + s.A === 27,
  },
  {
    id: "top-at-three",
    // From the center line to the top takes a quarter of a period, so the period is 12 minutes.
    prompt: "Put the center line at 0. Then make a wave that starts at 0, goes up, and reaches its first top after exactly 3 minutes.",
    check: (s) => s.second !== "add" && s.c === 0 && s.t0 === 0 && s.T === 12,
  },
  {
    id: "cancel",
    // Same amplitude, same period, half a period apart.
    prompt: "Add a second wave that cancels the first one completely, so that the sum is a flat line.",
    check: cancels,
  },
];
