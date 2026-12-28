import type { Challenge } from "@/lib/concepts/types";
import { crossesItself } from "@/lib/field";
import { areaOf, curlOf, groundOf, totalAround, walkOf, type GreenState } from "./math";

export const challenges: readonly Challenge<GreenState>[] = [
  {
    id: "area-twenty",
    prompt: "Drag the corners until the field covers exactly 20 squares, without a walk that crosses itself.",
    check: (s) => !crossesItself(s.pts) && Math.abs(areaOf(s)) === 20,
  },
  {
    id: "zero-lap",
    // A figure eight: one part goes around counterclockwise, the other clockwise.
    prompt: "Make the total exactly 0, although the walk goes around real ground and the curl isn't 0.",
    check: (s) => curlOf(s.field) !== 0 && totalAround(s) === 0 && groundOf(walkOf(s)).length > 0,
  },
  {
    id: "another-field",
    // (0, x) and (−y, 0) have curl 1 too.
    prompt: "Pick arrows that look different from (−y, x)/2, and whose total is still exactly the area.",
    check: (s) => s.field !== "half" && !crossesItself(s.pts) && areaOf(s) > 0 && totalAround(s) === areaOf(s),
  },
];
