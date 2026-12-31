import type { Challenge } from "@/lib/concepts/types";
import { A_E, B_E2, type SlopesState } from "./math";

export const challenges: readonly Challenge<SlopesState>[] = [
  {
    id: "slope-two",
    // ln b = 2, so b = e².
    prompt: "Any base: find the base whose slope at 0 is exactly 2.",
    check: (s) => s.view === "power" && s.b === B_E2,
  },
  {
    id: "origin",
    // The tangent at a meets the y-axis at ln a − 1, which is 0 only at a = e.
    prompt: "eˣ and ln x: move the point until its tangent to ln x goes through (0, 0).",
    check: (s) => s.view === "mirror" && s.a === A_E,
  },
  {
    id: "own-slope",
    prompt: "Circle: find an angle where sin θ is equal to its own slope.",
    check: (s) => s.view === "circle" && (s.deg === 45 || s.deg === 225),
  },
];
