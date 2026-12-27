// Pure math for the gradient page. No React, so Node can check it.
//
// Two hills, h(x, y) = 12 − x² − a·y² meters, on a map with squares 10 m wide. The point sits on a grid of half squares, so its
// height, both partial derivatives and the gradient are plain decimals. A slope in some direction gets "=" only when it is one too.

import { fmt } from "@/lib/format";
import { exactSqrt, fraction, isqrt } from "@/lib/math/exact";
import type { Camera } from "@/lib/project3d";

export type Point = readonly [number, number];
export type HillId = "oval" | "round";

export interface GradientState {
  hill: HillId;
  p: Point;
  /** Where the hill is seen from. Straight from above (yaw 0, pitch 90) it is the map. */
  yaw: number;
  pitch: number;
  /** "x": cut open along the east–west line through p, so only x changes along the edge. "y": along the north–south line. */
  cut: "none" | "x" | "y";
  /** 0: the knife is at the edge of the hill. 1: it has reached p. */
  sliced: number;
  /** The gradient arrow. */
  gradient: boolean;
  /** Its two parts, along x and along y. */
  parts: boolean;
  /** The line through p with slope 0, and the right angle. */
  square: boolean;
  /** Turning on the spot: a direction arrow and the curve of all slopes. */
  turn: boolean;
  /** The direction, in degrees counterclockwise from east. */
  dir: number;
  /** The path that always follows the gradient; `walked` of it is drawn (0 to 1). */
  path: boolean;
  walked: number;
  /** The straight line to the summit. */
  straight: boolean;
  /** 0: the whole hill. 1: closer in, around the starting point (2, 1). */
  zoom: number;
}

export type GradientControl = "hill" | "view" | "spin" | "p" | "x" | "y" | "cut" | "gradient" | "turn" | "path";

export const TOP = 12;
export const A: Record<HillId, number> = { oval: 2, round: 1 };
export const HILL_NAME: Record<HillId, string> = { oval: "Oval hill", round: "Round hill" };
export const DIR_STEP = 15;
export const X_MAX = 3;
export const Y_MAX: Record<HillId, number> = { oval: 2, round: 3 };
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const clean = (v: number) => (v === 0 ? 0 : v);
export const rad = (d: number) => (d * Math.PI) / 180;

// ---------- the hill ----------

export const height = (hill: HillId, [x, y]: Point) => TOP - x * x - A[hill] * y * y;
/** (∂h/∂x, ∂h/∂y) */
export const gradientOf = (hill: HillId, [x, y]: Point): Point => [clean(-2 * x), clean(-2 * A[hill] * y)];
/** The slope at p in direction `deg`: the dot product of the gradient and the arrow of length 1. */
export const slopeToward = (hill: HillId, p: Point, deg: number) => {
  const [gx, gy] = gradientOf(hill, p);
  return gx * Math.cos(rad(deg)) + gy * Math.sin(rad(deg));
};
/** Degrees from 0 to 360, without float noise (so 225 is 225). */
const direction = (x: number, y: number) => (Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) * 1e9) / 1e9) % 360;
/** The direction of the gradient, or null at the summit. */
export const steepestDir = (hill: HillId, p: Point) => {
  const [gx, gy] = gradientOf(hill, p);
  return gx === 0 && gy === 0 ? null : direction(gx, gy);
};
export const summitDir = ([x, y]: Point) => (x === 0 && y === 0 ? null : direction(-x, -y));
export const atSummit = ([x, y]: Point) => x === 0 && y === 0;

const onHalves = (p: Point) => p.every((v) => Number.isInteger(2 * v));
const same = (a: number, b: number) => Math.abs(a - b) < 1e-9;

/** A point on the half grid, on the hill (height 0 or more). A target off the hill moves toward the axes until it is on it. */
export function snapPoint(hill: HillId, [x, y]: Point): [number, number] {
  const r = (v: number, max: number) => clean(clamp(Math.round(2 * v) / 2, -max, max));
  let q: [number, number] = [r(x, X_MAX), r(y, Y_MAX[hill])];
  while (height(hill, q) < 0) q = Math.abs(q[0]) > Math.abs(q[1]) ? [q[0] - Math.sign(q[0]) / 2, q[1]] : [q[0], q[1] - Math.sign(q[1]) / 2];
  return [clean(q[0]), clean(q[1])];
}

// ---------- values as text ----------

export interface Value {
  value: number;
  /** "5.657" */
  text: string;
  /** "= 4", "≈ 5.657" */
  full: string;
  exact: boolean;
}
export function valueOf(value: number, exact: boolean): Value {
  const f = fmt(value);
  const ok = exact && !f.approx;
  return { value, text: f.text, full: `${ok ? "=" : "≈"} ${f.text}`, exact: ok };
}
/** "4", "≈ 5.657" */
export const plainText = (v: Value) => (v.exact ? v.text : v.full);
/** A number that is a plain decimal, or a rounded one while something moves. */
export const num = (x: number) => plainText(valueOf(x, true));
export const pointText = ([x, y]: Point) => `(${num(x)}, ${num(y)})`;

/** The gradient's length, the steepest slope: "4√2 ≈ 5.657", "5". Exact text only on the half grid. */
export function lengthOf(hill: HillId, p: Point): Value & { long: string } {
  const [gx, gy] = gradientOf(hill, p);
  if (!onHalves(p)) {
    const v = valueOf(Math.hypot(gx, gy), false);
    return { ...v, long: v.full };
  }
  const s = exactSqrt(gx * gx + gy * gy, 0);
  const v = valueOf(s.value, s.exact);
  return { ...v, long: s.exact ? s.simplified! : `${s.simplified ?? s.radical} ${v.full}` };
}

/** Parts of cos or sin at multiples of 30° and 45°: [rational, times √2, times √3], all exact. */
function trigParts(deg: number): readonly [number, number, number] | null {
  const d = ((Math.round(deg) % 360) + 360) % 360;
  if (!same(deg, Math.round(deg)) || (d % 30 !== 0 && d % 45 !== 0)) return null;
  const c = Math.cos(rad(d));
  if (d % 90 === 0) return [Math.round(c), 0, 0];
  if (d % 45 === 0) return [0, Math.sign(c) / 2, 0];
  return d % 60 === 0 ? [Math.sign(c) / 2, 0, 0] : [0, 0, Math.sign(c) / 2];
}

/** The slope in the chosen direction, "=" only where it is a plain decimal. */
export function slopeValue(hill: HillId, p: Point, deg: number): Value {
  const raw = slopeToward(hill, p, deg);
  if (!onHalves(p)) return valueOf(raw, false);
  const [gx, gy] = gradientOf(hill, p);
  if (gx === 0 && gy === 0) return valueOf(0, true);
  const [c, s] = [trigParts(deg), trigParts(deg - 90)];
  if (c && s) {
    const part = (i: 0 | 1 | 2) => gx * c[i] + gy * s[i];
    if (part(1) === 0 && part(2) === 0) return valueOf(clean(part(0)), true);
    return valueOf(raw, false);
  }
  const steepest = steepestDir(hill, p)!;
  if (same(deg, steepest)) return lengthOf(hill, p);
  const top = summitDir(p)!;
  if (same(deg, top)) {
    // (2x² + 2a·y²) / |p|, a fraction when |p| is one.
    const [i, j] = [2 * p[0], 2 * p[1]];
    const n = i * i + j * j;
    if (isqrt(n) ** 2 === n) {
      const f = fraction(i * i + A[hill] * j * j, isqrt(n))!;
      return valueOf(f.value, f.terminates);
    }
  }
  return valueOf(raw, false);
}

const COMPASS = ["east", "northeast", "north", "northwest", "west", "southwest", "south", "southeast"] as const;
/** "southwest", "165°", "≈ 206.6°" */
export function dirText(deg: number): string {
  const d = ((deg % 360) + 360) % 360;
  return d % 45 === 0 ? COMPASS[d / 45] : `${num(d)}°`;
}
/** "10 − x²", the height along the cut through p in terms of the one letter that changes. */
export function cutFormula(hill: HillId, cut: "x" | "y", p: Point): string {
  if (cut === "x") return `${num(TOP - A[hill] * p[1] * p[1])} − x²`;
  return `${num(TOP - p[0] * p[0])} − ${A[hill] === 1 ? "" : A[hill]}y²`;
}

// ---------- the steepest path ----------

/** Always following the gradient from p: y = C·x² on the oval hill, a straight line on the round one. */
export function pathAt(hill: HillId, [x0, y0]: Point, walked: number): Point {
  const s = 1 - walked;
  // Along x = 0 the hill is steepest straight along the axis.
  if (x0 === 0) return [0, y0 * s];
  return [x0 * s, y0 * s ** A[hill]];
}
/** "y = x²/4", "x = 0" */
export function pathFormula(hill: HillId, [x0, y0]: Point): string {
  if (x0 === 0 && y0 === 0) return "";
  if (x0 === 0) return "x = 0";
  if (y0 === 0) return "y = 0";
  const c = hill === "oval" ? fraction(4 * y0, 4 * x0 * x0)! : fraction(2 * y0, 2 * x0)!;
  const power = hill === "oval" ? "x²" : "x";
  const n = Math.abs(c.num);
  return `y = ${c.num < 0 ? "−" : ""}${n === 1 ? "" : n}${power}${c.den === 1 ? "" : `/${c.den}`}`;
}

// ---------- the camera ----------

export const isMap = (s: Pick<GradientState, "yaw" | "pitch">) => s.pitch === 90 && s.yaw === 0;
export const VIEWS = [
  { id: "map", label: "Map", yaw: 0, pitch: 90 },
  { id: "three", label: "3D", yaw: -40, pitch: 34 },
  { id: "south", label: "From the south", yaw: 0, pitch: 0 },
  { id: "east", label: "From the east", yaw: -90, pitch: 0 },
] as const;
export const viewIndex = (s: Camera) => VIEWS.findIndex((v) => v.yaw === s.yaw && v.pitch === s.pitch);
/** Seen by turning the hill, never quite from above: that is the map's place. */
export const PITCH_MAX = 85;

// ---------- state ----------

export function normalize(next: GradientState): GradientState {
  let yaw = next.yaw % 360;
  if (yaw > 180) yaw -= 360;
  if (yaw <= -180) yaw += 360;
  const dir = next.dir < 0 || next.dir > 360 ? ((next.dir % 360) + 360) % 360 : next.dir;
  const p = height(next.hill, next.p) < 0 ? snapPoint(next.hill, next.p) : next.p;
  return { ...next, p, yaw: clean(yaw), pitch: clamp(next.pitch, 0, 90), dir, sliced: clamp(next.sliced, 0, 1), walked: clamp(next.walked, 0, 1), zoom: clamp(next.zoom, 0, 1) };
}

export function interpolate(from: GradientState, to: GradientState, k: number): GradientState {
  const lerp = (a: number, b: number) => a + (b - a) * k;
  // Moving numbers go in short decimals, so the texts beside them stay readable.
  const short = (a: number, b: number, per: number) => clean(Math.round(lerp(a, b) * per) / per);
  return {
    ...to,
    p: [short(from.p[0], to.p[0], 100), short(from.p[1], to.p[1], 100)],
    yaw: lerp(from.yaw, to.yaw),
    pitch: lerp(from.pitch, to.pitch),
    sliced: from.cut === to.cut ? lerp(from.sliced, to.sliced) : to.sliced,
    dir: short(from.dir, to.dir, 1),
    walked: short(from.walked, to.walked, 200),
    zoom: lerp(from.zoom, to.zoom),
  };
}

export const START: Point = [2, 1];
export const initialState: GradientState = {
  hill: "oval",
  p: START,
  yaw: 0,
  pitch: 90,
  cut: "none",
  sliced: 1,
  gradient: true,
  parts: false,
  square: false,
  turn: false,
  dir: 180,
  path: false,
  walked: 1,
  straight: false,
  zoom: 0,
};
