// Pure math for the coordinate plane concept.

import { scaledText, toScaled } from "@/lib/math/exact";

export type Vec = [number, number];

export interface CoordState {
  p: Vec;
  q: Vec;
  /** The "find the point" target (shown only when showTarget is on). */
  target: Vec;
  /** false: points snap to 0.5 (default); true: to 0.01. */
  fine: boolean;
  showGuides: boolean;
  showQuadrants: boolean;
  showReflections: boolean;
  showQ: boolean;
  showMidpoint: boolean;
  showTarget: boolean;
}

export type CoordControl = "dragP" | "dragQ" | "guides" | "quadrants" | "reflections" | "q" | "midpoint" | "fine";

/** Points stay in [−LIMIT, LIMIT]²; the plane shows [−VIEW, VIEW]². */
export const LIMIT = 5;
export const VIEW = 6;

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function roundTo(x: number, step: number): number {
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  const r = Number((Math.round(x / step) * step).toFixed(decimals));
  return r === 0 ? 0 : r;
}

export const gridStep = (fine: boolean) => (fine ? 0.01 : 0.5);

export function snapPoint([x, y]: Vec, fine: boolean): Vec {
  const st = gridStep(fine);
  return [roundTo(clamp(x, -LIMIT, LIMIT), st), roundTo(clamp(y, -LIMIT, LIMIT), st)];
}

export type Place =
  | { kind: "quadrant"; name: "I" | "II" | "III" | "IV"; signs: string }
  | { kind: "origin" }
  | { kind: "x-axis" }
  | { kind: "y-axis" };

/** I (+, +), II (−, +), III (−, −), IV (+, −). A point with x = 0 or y = 0 is on an axis and in no quadrant. */
export function placeOf([x, y]: Vec): Place {
  if (x === 0 && y === 0) return { kind: "origin" };
  if (y === 0) return { kind: "x-axis" };
  if (x === 0) return { kind: "y-axis" };
  if (x > 0 && y > 0) return { kind: "quadrant", name: "I", signs: "(+, +)" };
  if (x < 0 && y > 0) return { kind: "quadrant", name: "II", signs: "(−, +)" };
  if (x < 0) return { kind: "quadrant", name: "III", signs: "(−, −)" };
  return { kind: "quadrant", name: "IV", signs: "(+, −)" };
}

/** Plain-English place: "in quadrant II (−, +)" or "on the x-axis, so in no quadrant". */
export function placeText(p: Vec): string {
  const pl = placeOf(p);
  if (pl.kind === "quadrant") return `in quadrant ${pl.name} ${pl.signs}`;
  if (pl.kind === "origin") return "at the origin, so in no quadrant";
  return `on the ${pl.kind}, so in no quadrant`;
}

/** Reflections of P. −0 is avoided so 0 stays "0". */
const neg = (v: number) => (v === 0 ? 0 : -v);
export const reflectX = ([x, y]: Vec): Vec => [x, neg(y)];
export const reflectY = ([x, y]: Vec): Vec => [neg(x), y];
export const reflectO = ([x, y]: Vec): Vec => [neg(x), neg(y)];

/** Midpoint ((x₁ + x₂)/2, (y₁ + y₂)/2). */
export const midpoint = (p: Vec, q: Vec): Vec => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

/**
 * Midpoint coordinates as exact text. Inputs are hundredths, so each coordinate is a whole number of
 * thousandths: (X₁ + X₂)/200 = 5(X₁ + X₂)/1000. Falls back to null off the grid.
 */
export function midpointText(p: Vec, q: Vec): [string, string] | null {
  const P = p.map((v) => toScaled(v));
  const Q = q.map((v) => toScaled(v));
  if ([...P, ...Q].some((v) => v === null)) return null;
  const [px, py] = P as number[];
  const [qx, qy] = Q as number[];
  return [scaledText(5 * (px + qx), 3), scaledText(5 * (py + qy), 3)];
}

export const samePoint = (a: Vec, b: Vec) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;

export function normalize(next: CoordState): CoordState {
  return {
    ...next,
    p: snapPoint(next.p, next.fine),
    q: snapPoint(next.q, next.fine),
    // The target is a fixed address; it is never moved by the grid setting.
    target: [clamp(next.target[0], -LIMIT, LIMIT), clamp(next.target[1], -LIMIT, LIMIT)],
  };
}

/** Points move in straight lines, rounded to 0.01 so every in-between address is shown exactly. */
export function interpolate(from: CoordState, to: CoordState, t: number): CoordState {
  const r = (x: number) => roundTo(x, 0.01);
  const lerp = (a: number, b: number) => a + (b - a) * t;
  const lv = (a: Vec, b: Vec): Vec => [r(lerp(a[0], b[0])), r(lerp(a[1], b[1]))];
  return { ...to, p: lv(from.p, to.p), q: lv(from.q, to.q), target: lv(from.target, to.target) };
}
