import type { Challenge } from "@/lib/concepts/types";
import { chain, type RulesState } from "./math";

export const challenges: readonly Challenge<RulesState>[] = [
  {
    id: "balance",
    // 200 · rise = 3 · 4, so rise = 0.06.
    prompt: "Café, losing 4 cups a day: set the price rise so that takings are going neither up nor down right now.",
    check: (s) => s.view === "cafe" && s.lost === 4 && Math.round(s.rise * 100) === 6,
  },
  {
    id: "five",
    // (x² · x³)′ = 5x⁴, which is 5 only at x = 1.
    prompt: "Two functions: multiply x² by x³, and put x where the slope of the product is exactly 5.",
    check: (s) => s.view === "functions" && ((s.f === "square" && s.g === "cube") || (s.f === "cube" && s.g === "square")) && Math.round(s.x * 10) === 10,
  },
  {
    id: "minus-six",
    // −2x then 3u anywhere, or −2x then u³ at x = 0.5 (−24x²).
    prompt: "Chain: make the combined rate exactly −6.",
    check: (s) => s.view === "chain" && chain(s).total === -6,
  },
];
