import type { Challenge } from "@/lib/concepts/types";
import { curlAt, divOf, type CurlState } from "./math";

const linearFlow = (s: CurlState) => s.flow === "linear" && [s.a, s.b, s.c, s.d].some((v) => v !== 0);

export const challenges: readonly Challenge<CurlState>[] = [
  {
    id: "neither",
    // a + d = 0 and c = b: 24 of the 625 settings.
    prompt: "Linear flow: find a flow that isn't 0 everywhere and neither spreads nor spins anything.",
    check: (s) => linearFlow(s) && divOf(s) === 0 && curlAt(s, s.at) === 0,
  },
  {
    id: "straight-clockwise",
    // Curl −2, divergence 0 and ad − bc = 0: 4 of the 625 settings, such as (2y, 0).
    prompt: "Linear flow: every wheel turns clockwise at 1 rad/s, dye keeps its area, and every drop still flows dead straight.",
    check: (s) => linearFlow(s) && divOf(s) === 0 && curlAt(s, s.at) === -2 && s.a * s.d - s.b * s.c === 0,
  },
  {
    id: "quarter",
    // The rate is y.
    prompt: "Stream: put the wheel where it turns clockwise at exactly 0.25 rad/s.",
    check: (s) => s.flow === "stream" && s.wheel && s.at[1] === -0.25,
  },
];
