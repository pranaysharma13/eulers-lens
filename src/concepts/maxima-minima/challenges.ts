import type { Challenge } from "@/lib/concepts/types";
import { FNS, type HighState } from "./math";

const HILLTOP = FNS.trail.f(2);

export const challenges: readonly Challenge<HighState>[] = [
  {
    id: "end-wins",
    // The trail is above 52 m only after 6.5 km, so the stretch has to end at 7.
    prompt: "Trail: choose a stretch that contains the hilltop, but where an end is higher than the hilltop.",
    check: (s) => s.fn === "trail" && s.a < 2 && s.b > 2 && Math.max(FNS.trail.f(s.a), FNS.trail.f(s.b)) > HILLTOP,
  },
  {
    id: "steepest",
    prompt: "Trail: put the point where the way down is steepest.",
    check: (s) => s.fn === "trail" && s.x === 3.5,
  },
  {
    id: "five-meters",
    // 10 · sin 2θ = 5 when 2θ is 30° or 150°.
    prompt: "Sprinkler: find an angle that lands the water exactly 5 m away.",
    check: (s) => s.fn === "sprinkler" && (s.x === 15 || s.x === 75),
  },
];
