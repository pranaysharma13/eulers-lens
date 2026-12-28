import type { Challenge } from "@/lib/concepts/types";
import { same } from "@/lib/field";
import { GOAL, START, heightAt, totalWork, type FieldsState } from "./math";

const crossing = (s: FieldsState) => s.route !== "lap" && same(s.from, START) && same(s.to, GOAL);
const worth = (s: FieldsState, v: number) => {
  const t = totalWork(s);
  return t.pi === 0 && t.rest === v;
};

export const challenges: readonly Challenge<FieldsState>[] = [
  {
    id: "minus-three",
    // A corner at height b gives 2b, so b = −1.5.
    prompt: "Whirlpool, from (1, 0) to (−1, 0): bend the route so that the water takes exactly 3 J from the boat (work −3 J).",
    check: (s) => s.field === "whirl" && crossing(s) && worth(s, -3),
  },
  {
    id: "shear-one",
    // In the shear flow a corner at height b gives −b.
    prompt: "Shear flow (y, 0), from (1, 0) to (−1, 0): find a route on which the work is exactly 1 J.",
    check: (s) => s.field === "shear" && crossing(s) && worth(s, 1),
  },
  {
    id: "to-the-summit",
    // x² + 2y² = 4.5 on the half grid: (0, ±1.5) and (±2, ±0.5).
    prompt: "Oval hill: put the goal on the summit (0, 0), and find a start from which every route gains exactly 4.5 m.",
    check: (s) => s.field === "hill" && s.route !== "lap" && same(s.to, [0, 0]) && heightAt(s.from) === 7.5,
  },
];
