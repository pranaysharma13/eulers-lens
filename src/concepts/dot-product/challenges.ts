import type { Challenge } from "@/lib/concepts/types";
import { angleBetween, dotN, hund, sqN, type DotState, type Vec } from "./math";

// Exact checks: u and v are on the 0.01 grid, so dotN and sqN are exact integers (units of 10⁻⁴), and
// angleBetween decides "exactly 135°" from an exact surd for cos θ.
const offAxes = ([x, y]: Vec) => hund(x) !== 0 && hund(y) !== 0;
const sameArrow = (s: DotState) => hund(s.u[0]) === hund(s.v[0]) && hund(s.u[1]) === hund(s.v[1]);

export const challenges: readonly Challenge<DotState>[] = [
  {
    id: "right-angle-off-axes",
    // For example u = (1, 2), v = (2, −1) or u = (3, 1), v = (−1, 3).
    prompt: "Make u·v exactly 0 with neither arrow lying on an axis.",
    check: (s) => offAxes(s.u) && offAxes(s.v) && dotN(s.u, s.v) === 0,
  },
  {
    id: "shadow-as-long-as-v",
    // u·v/|v| = |v| ⇔ u·v = |v|². With v = (1, 2): u = (3, 1), (−1, 3), (1.5, 1.75)… (the line through v's tip, square to v).
    prompt: "Make the shadow of u exactly as long as v, with u different from v.",
    check: (s) => sqN(s.v) > 0 && !sameArrow(s) && dotN(s.u, s.v) === sqN(s.v),
  },
  {
    id: "angle-135",
    // For example u = (3, 1), v = (−2, 1), or u = (1, 0), v = (−1, 1).
    prompt: "Make the angle between the arrows exactly 135°.",
    check: (s) => {
      const a = angleBetween(s.u, s.v);
      return a.kind === "angle" && a.exact && a.deg === 135;
    },
  },
];
