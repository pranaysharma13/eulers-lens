import type { Challenge } from "@/lib/concepts/types";
import { tail, type EndlessState } from "./math";

// p sits on a grid of 0.05 and b on the slider's stops, so p can be compared exactly.
export const challenges: readonly Challenge<EndlessState>[] = [
  {
    id: "two-meters",
    // 1/(p − 1) = 2.
    prompt: "Tail: find the power p whose whole endless tail has the area exactly 2.",
    check: (s) => s.side === "tail" && s.p === 1.5,
  },
  {
    id: "past-five",
    // ln b > 5 from b = e⁵ ≈ 148.4 on.
    prompt: "Tail with p = 1: how far do you have to go until the area is more than 5?",
    check: (s) => s.side === "tail" && s.p === 1 && tail(1, s.b) > 5,
  },
  {
    id: "spike-four",
    // 1/(1 − p) = 4.
    prompt: "Spike: find the power p whose whole spike has the area exactly 4.",
    check: (s) => s.side === "spike" && s.p === 0.75,
  },
];
