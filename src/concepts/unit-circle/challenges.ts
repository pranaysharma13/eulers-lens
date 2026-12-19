import type { Challenge } from "@/lib/concepts/types";
import { exactTrig } from "@/lib/math/exact";
import type { UCState } from "./math";

// Exact checks: θ is whole degrees, and the exact values come from exactTrig (null away from
// multiples of 30° and 45°, where none of these exact values can occur).
const at = (s: UCState) => exactTrig(s.deg % 360);

export const challenges: readonly Challenge<UCState>[] = [
  {
    id: "sin-minus-half",
    // sin θ = −1/2 at 210° and 330°.
    prompt: "Find an angle where sin θ is exactly −1/2.",
    check: (s) => at(s)?.sin.text === "−1/2",
  },
  {
    id: "cos-equals-sin",
    // cos θ = sin θ on the line y = x: 45° and 225°.
    prompt: "Find an angle where cos θ and sin θ are equal.",
    check: (s) => {
      const e = at(s);
      return e !== null && e.cos.text === e.sin.text;
    },
  },
  {
    id: "quadrant-two",
    // cos θ = −√2/2 at 135° (quadrant II) and 225° (quadrant III).
    prompt: "In quadrant II, find the angle where cos θ = −√2/2.",
    check: (s) => at(s)?.cos.text === "−√2/2" && s.deg % 360 > 90 && s.deg % 360 < 180,
  },
];
