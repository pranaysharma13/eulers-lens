import type { Challenge } from "@/lib/concepts/types";
import { kindAt, type CriticalState } from "./math";

export const challenges: readonly Challenge<CriticalState>[] = [
  {
    id: "b-four-valley",
    // 4ac − 16 > 0 with a > 0: ac has to be larger than 4.
    prompt: "Keep b = 4, and choose a and c so that (0, 0) is the bottom of a valley.",
    check: (s) => s.shape === "quad" && s.b === 4 && kindAt(s, [0, 0]) === "valley",
  },
  {
    id: "flat-floor",
    // 4 · 1 · 4 − b² = 0. Only the negative one counts, because Explore opens with b = 4.
    prompt: "With a = 1 and c = 4, find the negative b that gives the valley a flat floor.",
    check: (s) => s.shape === "quad" && s.b < 0 && s.a === 1 && s.c === 4 && kindAt(s, [0, 0]) === "trough",
  },
  {
    id: "stand-on-a-pass",
    // (1, −1) or (−1, 1)
    prompt: "On the landscape with four flat spots, stand on a pass.",
    check: (s) => s.shape === "four" && kindAt(s, s.p) === "pass",
  },
];
