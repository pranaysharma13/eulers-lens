// Pure math for the complex numbers page. No React, so Node can check it.
//
// z and w sit on a grid of halves, so sums, products and powers are exact. While something turns, only the turning arrow is in
// between; every number on screen belongs to z, w or a finished product.

import { complexText, mul, power, type Complex } from "@/lib/math/complex";

export type Op = "add" | "mul" | "pow";
/** How far the picture reaches from 0 in each direction. "powers" is an off-center window for the powers of 1 + i. */
export type Zoom = 5 | 20 | 50 | "powers";

export interface ComplexState {
  op: Op;
  z: Complex;
  w: Complex;
  /** How many times z has been multiplied by w: 0, 1 or 2, and in between while the arrow turns. */
  turn: number;
  /** Powers: how far along the spiral 1, z, z², … (0 to 8). */
  n: number;
  /** Write lengths and angles into the picture. */
  polar: boolean;
  /** Show w·z as (real part of w)·z plus (imaginary part of w)·iz. */
  parts: boolean;
  /** The square grid after multiplying every point by w. */
  grid: boolean;
  zoom: Zoom;
}

export type ComplexControl = "dragZ" | "dragW" | "op" | "times" | "n" | "polar" | "parts" | "grid" | "zoom" | "play";

export const N_MAX = 8;
const half = (x: number) => Math.min(5, Math.max(-5, Math.round(x * 2) / 2)) + 0;
export const snapHalf = ([a, b]: Complex): Complex => [half(a), half(b)];

export function viewOf(zoom: Zoom): { x: [number, number]; y: [number, number] } {
  if (zoom === "powers") return { x: [-11.5, 18.5], y: [-15, 15] };
  // z and w can sit at ±5, so the smallest picture is a little larger: a point on its edge can't be grabbed.
  const r = zoom === 5 ? 5.4 : zoom;
  return { x: [-r, r], y: [-r, r] };
}
export const inView = ([a, b]: Complex, zoom: Zoom) => {
  const v = viewOf(zoom);
  return a >= v.x[0] && a <= v.x[1] && b >= v.y[0] && b <= v.y[1];
};

/** The angle in radians in (−π, π]: the short way round. 0 for the number 0. */
export const shortAngle = ([a, b]: Complex) => (a === 0 && b === 0 ? 0 : b === 0 && a < 0 ? Math.PI : Math.atan2(b, a));

/** z after being multiplied by w `turn` times: the angle and the length both move evenly from one product to the next. */
export function turned(z: Complex, w: Complex, turn: number): Complex {
  const done = Math.floor(turn);
  const from = mul(z, power(w, done));
  const k = turn - done;
  if (k === 0) return from;
  const r = Math.hypot(...from) * (1 + k * (Math.hypot(...w) - 1));
  const a = shortAngle(from) + k * shortAngle(w);
  return [r * Math.cos(a), r * Math.sin(a)];
}

/** The point at place s on the spiral through 1, z, z², … */
export function onSpiral(z: Complex, s: number): Complex {
  if (Number.isInteger(s)) return power(z, s);
  const r = Math.hypot(...z) ** s;
  const a = s * shortAngle(z);
  return [r * Math.cos(a), r * Math.sin(a)];
}

/** "3 + i" */
export const zText = (z: Complex) => complexText(z).text;
/** A number that needs brackets inside a product: "(3 + i)", but "2i" and "−1" → "2i", "(−1)". */
export const bracket = (z: Complex) => (/[ −]/.test(zText(z)) ? `(${zText(z)})` : zText(z));

export function normalize(next: ComplexState): ComplexState {
  return { ...next, z: snapHalf(next.z), w: snapHalf(next.w), turn: Math.min(2, Math.max(0, next.turn)), n: Math.min(N_MAX, Math.max(0, next.n)) };
}

/** z and w jump along the grid of halves; the turning arrow and the spiral move smoothly. */
export function interpolate(from: ComplexState, to: ComplexState, t: number): ComplexState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  const slide = (p: Complex, q: Complex): Complex => snapHalf([lerp(p[0], q[0]), lerp(p[1], q[1])]);
  return { ...to, z: slide(from.z, to.z), w: slide(from.w, to.w), turn: lerp(from.turn, to.turn), n: lerp(from.n, to.n) };
}

export const initialState: ComplexState = { op: "mul", z: [3, 1], w: [0.5, 1], turn: 1, n: 8, polar: false, parts: false, grid: false, zoom: 5 };
