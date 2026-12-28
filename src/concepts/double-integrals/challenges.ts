import type { Challenge } from "@/lib/concepts/types";
import type { DoubleState } from "./math";

export const challenges: readonly Challenge<DoubleState>[] = [
  {
    id: "dome-one-percent",
    // Off by ≈ −3.9%, ≈ +1.4%, ≈ −0.03% and ≈ −0.02% for grids 1, 1/2, 1/3 and 1/4.
    prompt: "Dome: find the coarsest grid whose boxes come within 1% of the true volume.",
    check: (s) => s.shape === "dome" && s.mode === "boxes" && s.grid === 3,
  },
  {
    id: "land-level",
    // 9 blocks on 6 squares.
    prompt: "Landscape xy: set the flat level that holds exactly as much as the landscape.",
    check: (s) => s.shape === "land" && s.mode === "flat" && s.flat === 1.5,
  },
  {
    id: "quarter-above",
    // Above the cut lies ((12 − z)/12)² of the hill.
    prompt: "Oval hill: cut it level so that exactly a quarter of its volume lies above the cut.",
    check: (s) => s.shape === "hill" && s.mode === "level" && s.z === 6,
  },
];
