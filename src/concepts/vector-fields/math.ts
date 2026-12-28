// Pure math for the vector fields page. No React, so Node can check it.
//
// Water: one unit of the map is 1 m. Where the water flows at 1 m/s it pushes a toy boat with 1 N (a simple model), so work is in joules.
// The hill is the oval hill of the gradient page, h = 12 − x² − 2y² meters. Its arrows are gradients, and their total is meters of height.

import { WHIRL, clamp, cross, halfCircle, lapAround, linear, placeAt, routeLength, same, upTo, valueOf, type Field, type Matrix, type Piece, type PiNumber, type Point } from "@/lib/field";
import { num, pair, tidy } from "@/lib/math/terms";

export type FieldId = "whirl" | "hill" | "source" | "shear";
export type RouteId = "straight" | "corner" | "ccw" | "cw" | "lap";
export interface FieldsState {
  field: FieldId;
  route: RouteId;
  from: Point;
  to: Point;
  /** The corner of a bent route. */
  corner: Point;
  /** How far along the route you are, 0 to 1. */
  s: number;
  /** Leaves that drift with the water. */
  leaves: boolean;
  /** How far the leaves have drifted, in laps of the whirlpool. */
  laps: number;
  /** The push where you are, split into along and sideways. */
  push: boolean;
  /** The graph of the push along the route. */
  graph: boolean;
  /** The other routes of the step. */
  others: "none" | "halves" | "detour";
  /** Totals are told. */
  tell: boolean;
  /** Triangles between the route and the middle. */
  wedges: boolean;
  /** The work so far, drawn as a height above the lap. */
  stairs: boolean;
}
export type FieldsControl = "leaves" | "place" | "routes" | "corner" | "field" | "stairs" | "all";

export const MATRIX: Record<FieldId, Matrix> = { whirl: WHIRL, hill: [-2, 0, 0, -4], source: [1, 0, 0, 1], shear: [0, 1, 0, 0] };
export const FIELDS: Record<FieldId, Field> = { whirl: linear(MATRIX.whirl), hill: linear(MATRIX.hill), source: linear(MATRIX.source), shear: linear(MATRIX.shear) };
export const FIELD_IDS: readonly FieldId[] = ["whirl", "hill", "source", "shear"];
export const FIELD_NAME: Record<FieldId, string> = { whirl: "Whirlpool", hill: "Oval hill", source: "Source", shear: "Shear flow" };
export const FIELD_TEX: Record<FieldId, string> = { whirl: "(-y,\\, x)", hill: "(-2x,\\, -4y)", source: "(x,\\, y)", shear: "(y,\\, 0)" };
/** Length on the map of an arrow of strength 1. */
export const SCALE: Record<FieldId, number> = { whirl: 0.22, hill: 0.06, source: 0.22, shear: 0.24 };
export const ROUTE_NAME: Record<RouteId, string> = { straight: "Straight", corner: "With a corner", ccw: "Half circle ↺", cw: "Half circle ↻", lap: "One lap" };
export const ROUTE_SAID: Record<RouteId, string> = { straight: "Straight", corner: "With a corner", ccw: "Half circle, counterclockwise", cw: "Half circle, clockwise", lap: "One lap around the middle, counterclockwise" };

/** What the total is: joules in water, meters of height on the hill. */
export const unitOf = (id: FieldId) => (id === "hill" ? "m" : "J");
export const heightAt = ([x, y]: Point) => tidy(12 - x * x - 2 * y * y);
/** Fields that are the gradient of a height. Their work is a difference, on every route. */
const HEIGHT: Partial<Record<FieldId, (p: Point) => number>> = { hill: heightAt, source: ([x, y]) => (x * x + y * y) / 2 };
export const isGradient = (id: FieldId) => HEIGHT[id] !== undefined;

export const START: Point = [1, 0];
export const GOAL: Point = [-1, 0];
export const REACH: Point = [3, 2];

type Trip = Pick<FieldsState, "route" | "from" | "to" | "corner">;
export function routeOf({ route, from, to, corner }: Trip): Piece[] {
  if (route === "lap") return [lapAround(from)];
  if (route === "ccw" || route === "cw") return [halfCircle(from, to, route === "ccw" ? 1 : -1)];
  return route === "corner" ? [{ kind: "leg", a: from, b: corner }, { kind: "leg", a: corner, b: to }] : [{ kind: "leg", a: from, b: to }];
}

/** Work along one piece, from formulas: exact for legs between grid points, and p·π + q for whole half circles. */
function pieceWork(id: FieldId, q: Piece): PiNumber {
  const [a, b] = q.kind === "leg" ? [q.a, q.b] : [q.from, q.to].map((t): Point => [q.c[0] + q.r * Math.cos(t), q.c[1] + q.r * Math.sin(t)]);
  const h = HEIGHT[id];
  if (h) return { pi: 0, rest: h(b) - h(a) };
  if (q.kind === "leg") return { pi: 0, rest: id === "whirl" ? cross(a, b) : ((a[1] + b[1]) / 2) * (b[0] - a[0]) };
  const turns = (q.to - q.from) / Math.PI;
  const chord: Point = [b[0] - a[0], b[1] - a[1]];
  if (id === "whirl") return { pi: q.r * q.r * turns, rest: cross(q.c, chord) };
  return { pi: (-q.r * q.r * turns) / 2, rest: q.c[1] * chord[0] + (q.r * q.r * (Math.sin(2 * q.to) - Math.sin(2 * q.from))) / 4 };
}
const add = (parts: readonly PiNumber[]): PiNumber => ({ pi: tidy(parts.reduce((s, v) => s + v.pi, 0)), rest: tidy(parts.reduce((s, v) => s + v.rest, 0)) });

export const totalWork = (s: Pick<FieldsState, "field"> & Trip): PiNumber => add(routeOf(s).map((q) => pieceWork(s.field, q)));
export const workSoFar = (s: FieldsState): number => (s.s >= 1 ? valueOf(totalWork(s)) : tidy(valueOf(add(upTo(routeOf(s), s.s).map((q) => pieceWork(s.field, q))))));
export const lengthOfRoute = (s: Trip) => routeLength(routeOf(s));

/** Where you are, which way you go, the push there, and its part along the route. */
export function hereOf(s: FieldsState): { p: Point; dir: Point; push: Point; along: number } {
  const { p, dir } = placeAt(routeOf(s), s.s);
  const push = FIELDS[s.field](p[0], p[1]);
  return { p, dir, push, along: tidy(push[0] * dir[0] + push[1] * dir[1]) };
}
/** Values for the graph, each piece on its own, so a corner is a jump and not a slope. */
export function graphOf(s: FieldsState): { k: number; v: number }[][] {
  const route = routeOf(s).filter((q) => (q.kind === "leg" ? !same(q.a, q.b) : q.r > 0));
  const total = routeLength(route);
  let before = 0;
  return route.map((q) => {
    const len = routeLength([q]);
    const n = q.kind === "leg" ? 1 : 60;
    const pts = Array.from({ length: n + 1 }, (_, i) => {
      const { p, dir } = placeAt([q], i / n);
      const [P, Q] = FIELDS[s.field](p[0], p[1]);
      return { k: (before + (len * i) / n) / total, v: tidy(P * dir[0] + Q * dir[1]) };
    });
    before += len;
    return pts;
  });
}

// ---------- state ----------

export const pointText = ([x, y]: Point) => pair(x, y);
export const lengthText = (s: Trip) => num(lengthOfRoute(s));

export function normalize(next: FieldsState, prev?: FieldsState): FieldsState {
  const s = { ...next, s: clamp(next.s, 0, 1), laps: clamp(next.laps, 0, 1) };
  // Start and goal are two places. A lap needs a start away from the middle.
  if (s.route !== "lap" && same(s.from, s.to)) return prev && !same(prev.from, prev.to) ? { ...s, from: prev.from, to: prev.to } : { ...s, from: START, to: GOAL };
  if (s.route === "lap" && same(s.from, [0, 0])) return { ...s, from: prev && !same(prev.from, [0, 0]) ? prev.from : START };
  // A bent route of length 0 can't happen: start and goal differ.
  return s;
}
export function interpolate(from: FieldsState, to: FieldsState, k: number): FieldsState {
  const grid = (a: number, b: number, step: number) => (a === b ? b : tidy(Math.round((a + (b - a) * k) / step) * step));
  return {
    ...to,
    s: grid(from.s, to.s, 0.005),
    laps: grid(from.laps, to.laps, 0.005),
    // Moving a corner sideways keeps its height exactly.
    corner: [grid(from.corner[0], to.corner[0], 0.05), grid(from.corner[1], to.corner[1], 0.05)],
  };
}
export const initialState: FieldsState = {
  field: "whirl",
  route: "corner",
  from: START,
  to: GOAL,
  corner: [0.5, 1],
  s: 1,
  leaves: false,
  laps: 0,
  push: true,
  graph: true,
  others: "none",
  tell: true,
  wedges: false,
  stairs: false,
};
