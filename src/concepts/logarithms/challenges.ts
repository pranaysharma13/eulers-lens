import type { Challenge } from "@/lib/concepts/types";
import { MICRO, type LogState } from "./math";

export const challenges: readonly Challenge<LogState>[] = [
  {
    id: "make-ten",
    // In tenths a · b = 1000. The only such pair with a number that isn't whole is 2.5 and 4.
    prompt: "Slide rule: make exactly 10, with a number that isn’t whole.",
    check: (s) => s.view === "slide" && s.a * s.b === 1000 && (s.a % 10 !== 0 || s.b % 10 !== 0),
  },
  {
    id: "log-five",
    prompt: "One number: find the x with log₂ x = 5.",
    check: (s) => s.view === "one" && s.base === "2" && s.x === 32 * MICRO,
  },
  {
    id: "four-digits",
    // 512 has three digits, 1024 has four.
    prompt: "One number: keep doubling from 1. Stop at the first power of 2 with 4 digits.",
    check: (s) => s.view === "one" && s.x === 1024 * MICRO,
  },
];
