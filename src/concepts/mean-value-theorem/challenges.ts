import type { Challenge } from "@/lib/concepts/types";
import { isStraight, momentsOf, type MeanState } from "./math";

export const challenges: readonly Challenge<MeanState>[] = [
  {
    id: "three",
    prompt: "Draw a trip that shows its average speed at exactly three moments between the photos.",
    check: (s) => {
      const { at, whole } = momentsOf(s);
      return whole === 0 && at.length === 3;
    },
  },
  {
    id: "hundred",
    // 10 km at 100 km/h take 6 minutes.
    prompt: "Change the time of the second photo so that the average is exactly 100 km/h.",
    check: (s) => s.T === 6,
  },
  {
    id: "never-above",
    // Never above the average, and still the whole distance: only the straight trip. Checked for every trip on the grid.
    prompt: "Draw a trip that never goes faster than its own average. How many such trips are there, and why?",
    check: isStraight,
  },
];
