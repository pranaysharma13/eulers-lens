// Pure math for the summits, valleys and passes page. No React, so Node can check it.
//
// Three kinds of ground: ax² + bxy + cy² with whole numbers from −4 to 4, the landscape x³ − 3x + y² (a valley and a pass), and
// x³ − 3x + y³ − 3y (four flat spots). Places sit on a half grid and directions on steps of 15°.

import { num, pair, tidy } from "@/lib/math/terms";
import type { Camera } from "@/lib/project3d";
import type { Height, Point, Rect } from "@/lib/surface";

export type ShapeId = "quad" | "lake" | "four";
export interface CriticalState {
  shape: ShapeId;
  a: number;
  b: number;
  c: number;
  /** Where you stand. */
  p: Point;
  /** "axes": two cuts through p, along x and along y. "one": a cut in direction dir. */
  cut: "none" | "axes" | "one";
  /** Direction of the cut, in degrees counterclockwise from east. */
  dir: number;
  /** Only the cuts are shown, not the ground. */
  hide: boolean;
  /** The tangent plane at p. */
  plane: boolean;
  /** The graph of the bend in every direction. */
  bend: boolean;
  /** The caption shows the number D. */
  test: boolean;
  /** Water in the valley of the lake landscape, up to height `water`. */
  lake: boolean;
  water: number;
  yaw: number;
  pitch: number;
}
export type CriticalControl = "shape" | "shapes" | "coefs" | "b" | "p" | "cut" | "dir" | "plane" | "water" | "view" | "spin";

export const SHAPES: Record<ShapeId, { name: string; rect: Rect; /** Cells of the drawing: 0.1 wide, so every flat spot is a corner of one. */ cells: number; x: number; y: number }> = {
  quad: { name: "ax² + bxy + cy²", rect: { x0: -2, x1: 2, y0: -2, y1: 2 }, cells: 40, x: 1.5, y: 1.5 },
  lake: { name: "Valley with a pass", rect: { x0: -2.2, x1: 2.2, y0: -2.2, y1: 2.2 }, cells: 44, x: 2, y: 2 },
  four: { name: "Four flat spots", rect: { x0: -2.1, x1: 2.1, y0: -2.1, y1: 2.1 }, cells: 42, x: 2, y: 2 },
};
export const SHAPE_IDS = Object.keys(SHAPES) as ShapeId[];
type Ground = Pick<CriticalState, "shape" | "a" | "b" | "c">;

export function groundOf({ shape, a, b, c }: Ground): Height {
  if (shape === "lake") return (x, y) => x ** 3 - 3 * x + y * y;
  if (shape === "four") return (x, y) => x ** 3 - 3 * x + y ** 3 - 3 * y;
  return (x, y) => a * x * x + b * x * y + c * y * y;
}
export const heightAt = (s: Ground, [x, y]: Point) => tidy(groundOf(s)(x, y));
export function gradientAt({ shape, a, b, c }: Ground, [x, y]: Point): Point {
  if (shape === "quad") return [tidy(2 * a * x + b * y), tidy(b * x + 2 * c * y)];
  return [tidy(3 * x * x - 3), shape === "lake" ? tidy(2 * y) : tidy(3 * y * y - 3)];
}
export interface Second {
  xx: number;
  xy: number;
  yy: number;
  /** f_xx · f_yy − f_xy² */
  D: number;
}
export function secondAt({ shape, a, b, c }: Ground, [x, y]: Point): Second {
  const [xx, xy, yy] = shape === "quad" ? [2 * a, b, 2 * c] : [6 * x, 0, shape === "lake" ? 2 : 6 * y];
  return { xx: tidy(xx), xy: tidy(xy), yy: tidy(yy), D: tidy(xx * yy - xy * xy) };
}

export type Kind = "slope" | "valley" | "summit" | "pass" | "trough" | "ridge" | "flat" | "open";
export function kindAt(s: Ground, p: Point): Kind {
  const [gx, gy] = gradientAt(s, p);
  if (gx !== 0 || gy !== 0) return "slope";
  const { xx, yy, D } = secondAt(s, p);
  if (D < 0) return "pass";
  if (D > 0) return xx > 0 ? "valley" : "summit";
  // D = 0 decides nothing in general. For ax² + bxy + cy² the shape is known anyway: it is ± a square, or level everywhere.
  if (s.shape !== "quad") return "open";
  return xx > 0 || yy > 0 ? "trough" : xx < 0 || yy < 0 ? "ridge" : "flat";
}
export const KIND: Record<Kind, string> = { slope: "not a flat spot", valley: "bottom of a valley", summit: "a summit", pass: "a pass", trough: "a valley with a flat floor", ridge: "a level ridge", flat: "level everywhere", open: "the test can’t decide" };

const rad = (d: number) => (d * Math.PI) / 180;
/** cos and sin without noise where they are 0, ±1/2 or ±1. */
const clean = (v: number) => (tidy(v) % 0.5 === 0 ? tidy(v) : v);
export const unit = (d: number): Point => [clean(Math.cos(rad(d))), clean(Math.sin(rad(d)))];
/** Second derivative of the height along direction dir. The cut is bend/2 · s² up to second order, and exactly that for ax² + bxy + cy². */
export function bendOf({ xx, xy, yy }: Pick<Second, "xx" | "xy" | "yy">, dir: number): number {
  const [c, s] = unit(2 * dir);
  return tidy((xx + yy) / 2 + ((xx - yy) / 2) * c + xy * s);
}

const NAMES: Record<number, string> = { 0: "east", 45: "northeast", 90: "north", 135: "northwest", 180: "west", 225: "southwest", 270: "south", 315: "southeast", 360: "east" };
export const dirText = (deg: number) => NAMES[deg] ?? `${num(tidy(deg))}°`;

/** "to the northwest", "toward 120°" */
export function toward(deg: number, start = false): string {
  const t = dirText(deg);
  return /[a-z]/.test(t) ? `${start ? "To" : "to"} the ${t}` : `${start ? "Toward" : "toward"} ${t}`;
}

/** "x² + 4xy + y²" */
export function quadText({ a, b, c }: Pick<CriticalState, "a" | "b" | "c">): string {
  let out = "";
  for (const [v, t] of [[a, "x²"], [b, "xy"], [c, "y²"]] as const) {
    if (v === 0) continue;
    const size = Math.abs(v) === 1 ? "" : num(Math.abs(v));
    out += out === "" ? `${v < 0 ? "−" : ""}${size}${t}` : ` ${v < 0 ? "−" : "+"} ${size}${t}`;
  }
  return out || "0";
}
export const formulaText = (s: Ground) => (s.shape === "quad" ? quadText(s) : s.shape === "lake" ? "x³ − 3x + y²" : "x³ − 3x + y³ − 3y");
/** "D = 2 · 2 − 4² = −12" */
export function testText({ xx, xy, yy, D }: Second): string {
  const wrap = (v: number) => (v < 0 ? `(${num(v)})` : num(v));
  return `D = ${num(xx)} · ${wrap(yy)} − ${wrap(xy)}² = ${num(D)}`;
}

// ---------- the flat floor when D = 0 ----------

/** Direction of the line on which ax² + bxy + cy² with D = 0 is level. */
export function floorDir(s: CriticalState): number | null {
  const k = kindAt(s, [0, 0]);
  if (s.shape !== "quad" || (k !== "trough" && k !== "ridge")) return null;
  // The shape is ±(√|a| x ± √|c| y)², which is 0 along (−b, 2a), or along the x-axis when a = 0.
  const d = s.a !== 0 ? (Math.atan2(2 * s.a, -s.b) * 180) / Math.PI : 0;
  return (d + 360) % 180;
}

// ---------- the lake ----------

export const PASS: Point = [-1, 0];
export const PASS_HEIGHT = 2;
export const VALLEY: Point = [1, 0];
export const VALLEY_HEIGHT = -2;
/** The shore of the lake at water level w (−2 to 2) around the valley: y² = w + 3x − x³ with x ≥ −1. */
export function shoreOf(w: number, n = 48): Point[] {
  const g = (x: number) => w + 3 * x - x ** 3;
  const root = (lo: number, hi: number) => {
    // g(lo) and g(hi) have different signs (or one is 0).
    const up = g(hi) > g(lo);
    for (let i = 0; i < 60; i++) {
      const m = (lo + hi) / 2;
      if (g(m) >= 0 === up) hi = m;
      else lo = m;
    }
    return (lo + hi) / 2;
  };
  if (w <= VALLEY_HEIGHT) return [];
  const [x0, x1] = [w >= PASS_HEIGHT ? -1 : root(-1, 1), root(1, 2)];
  // Closer together at both ends, where the shore turns.
  const north = Array.from({ length: n + 1 }, (_, i): Point => {
    const x = (x0 + x1) / 2 - ((x1 - x0) / 2) * Math.cos((i * Math.PI) / n);
    return [x, Math.sqrt(Math.max(0, g(x)))];
  });
  return [...north, ...north.slice(1, -1).reverse().map(([x, y]): Point => [x, -y])];
}

// ---------- the camera ----------

/** From here, a cut to the northwest runs across the picture when b > 0, and one to the northeast when b < 0. */
export const threeD = ({ shape, b }: Pick<CriticalState, "shape" | "b">): Camera => (shape === "lake" ? { yaw: -24, pitch: 42 } : shape === "four" ? { yaw: -30, pitch: 48 } : { yaw: b > 0 ? 35 : -35, pitch: 42 });

// ---------- state ----------

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export function snapPoint(shape: ShapeId, [x, y]: Point): Point {
  const s = SHAPES[shape];
  return [tidy(clamp(Math.round(x * 2) / 2, -s.x, s.x)), tidy(clamp(Math.round(y * 2) / 2, -s.y, s.y))];
}
export function normalize(next: CriticalState): CriticalState {
  return { ...next, p: snapPoint(next.shape, next.p), lake: next.lake && next.shape === "lake", water: clamp(next.water, VALLEY_HEIGHT, PASS_HEIGHT), pitch: next.pitch >= 90 ? 90 : clamp(next.pitch, 20, 90) };
}
export function interpolate(from: CriticalState, to: CriticalState, k: number): CriticalState {
  const lerp = (a: number, b: number) => a + (b - a) * k;
  const short = (a: number, b: number, digits = 2) => (a === b ? b : tidy(Math.round(lerp(a, b) * 10 ** digits) / 10 ** digits));
  const same = from.shape === to.shape;
  return {
    ...to,
    a: same ? short(from.a, to.a) : to.a,
    b: same ? short(from.b, to.b) : to.b,
    c: same ? short(from.c, to.c) : to.c,
    dir: short(from.dir, to.dir, 0),
    water: short(from.water, to.water),
    yaw: lerp(from.yaw, to.yaw),
    pitch: lerp(from.pitch, to.pitch),
  };
}
export const initialState: CriticalState = {
  shape: "quad",
  a: 1,
  b: 4,
  c: 1,
  p: [0, 0],
  cut: "axes",
  dir: 135,
  hide: false,
  plane: false,
  bend: false,
  test: true,
  lake: false,
  water: 0,
  yaw: 35,
  pitch: 42,
};
export const pointText = ([x, y]: Point) => pair(x, y);
