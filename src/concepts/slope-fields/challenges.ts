import type { Challenge } from "@/lib/concepts/types";
import type { SlopeState } from "./math";

export const challenges: readonly Challenge<SlopeState>[] = [
  {
    id: "flat",
    // y′ = y is 0 only where y = 0.
    prompt: "Choose the rule y′ = y and start a curve that stays flat forever.",
    check: (s) => s.field === "y" && s.starts.some(([, y]) => y === 0),
  },
  {
    id: "through",
    // y = y₀ + t²/2 passes (2, 3) when y₀ = 1.
    prompt: "Choose the rule y′ = t. Start at t = 0 and pass exactly through the marked point (2, 3).",
    check: (s) => s.field === "t" && s.starts.some(([t, y]) => t === 0 && y === 1),
  },
  {
    id: "few-steps",
    // 64 steps miss by ≈ 0.2025 °C, 65 steps by ≈ 0.1994 °C.
    prompt: "Tea that starts at 90 °C: bring Euler's method within 0.2 °C of the true temperature after 10 minutes, with as few steps as possible.",
    check: (s) => s.field === "tea" && s.euler && s.starts[0][1] === 90 && s.n === 65,
  },
];
