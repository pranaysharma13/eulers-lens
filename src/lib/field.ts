// Pure math shared by the pages about vector fields: arrows in the plane, routes through them, and the work along a route.
// No React, so Node can check it.

import { fmt } from "@/lib/format";
import { tidy } from "@/lib/math/terms";

export type Point = readonly [number, number];
export type Field = (x: number, y: number) => Point;

export const cross = (a: Point, b: Point) => a[0] * b[1] - a[1] * b[0];
export const dist = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const mix = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
export const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const snap = (v: number, step: number) => tidy(Math.round(v / step) * step);
/** The nearest place on a grid inside a box. */
export const snapTo = ([x, y]: Point, step: number, [X, Y]: Point): Point => [clamp(snap(x, step), -X, X), clamp(snap(y, step), -Y, Y)];

// ---------- fields (Px + Qy type): (x, y) → (ax + by, cx + dy) ----------

export type Matrix = readonly [number, number, number, number];
export const linear = ([a, b, c, d]: Matrix): Field => (x, y) => [a * x + b * y, c * x + d * y];
export const WHIRL: Matrix = [0, -1, 1, 0];

/** Where a drop is after t seconds in the flow of a linear field: exp(tM) applied to the start, in closed form. */
export function linearFlow([a, b, c, d]: Matrix, t: number): (p: Point) => Point {
  const m = (a + d) / 2;
  const [p, q] = [(a - d) / 2, m * m - (a * d - b * c)];
  const w = Math.sqrt(Math.abs(q));
  // exp(tM) = e^{mt} (C·I + S·(M − mI)), with C and S from cosh and sinh, cos and sin, or 1 and t.
  const [C, S] = w * Math.abs(t) < 1e-9 ? [1, t] : q > 0 ? [Math.cosh(w * t), Math.sinh(w * t) / w] : [Math.cos(w * t), Math.sin(w * t) / w];
  const e = Math.exp(m * t);
  return ([x, y]) => [e * (C * x + S * (p * x + b * y)), e * (C * y + S * (c * x - p * y))];
}

// ---------- routes ----------

export type Piece = { kind: "leg"; a: Point; b: Point } | { kind: "arc"; c: Point; r: number; from: number; to: number };
export const lengthOf = (q: Piece) => (q.kind === "leg" ? dist(q.a, q.b) : q.r * Math.abs(q.to - q.from));
export const routeLength = (route: readonly Piece[]) => route.reduce((s, q) => s + lengthOf(q), 0);

/** Half a circle from a to b. turn = 1: counterclockwise. */
export function halfCircle(a: Point, b: Point, turn: 1 | -1): Piece {
  const c = mix(a, b, 0.5);
  const from = Math.atan2(a[1] - c[1], a[0] - c[0]);
  return { kind: "arc", c, r: dist(a, b) / 2, from, to: from + turn * Math.PI };
}
/** Once around the origin, counterclockwise. */
export function lapAround(a: Point): Piece {
  const from = Math.atan2(a[1], a[0]);
  return { kind: "arc", c: [0, 0], r: Math.hypot(...a), from, to: from + 2 * Math.PI };
}

/** The first part of a piece, up to the fraction k of its length. */
const cut = (q: Piece, k: number): Piece => (q.kind === "leg" ? { ...q, b: k >= 1 ? q.b : mix(q.a, q.b, k) } : { ...q, to: k >= 1 ? q.to : q.from + (q.to - q.from) * k });
export const endOf = (q: Piece): Point => (q.kind === "leg" ? q.b : [q.c[0] + q.r * Math.cos(q.to), q.c[1] + q.r * Math.sin(q.to)]);
/** The direction of travel on a piece, at its end `at` (an arc turns, a leg doesn't). */
const headingOf = (whole: Piece, at: Piece): Point => {
  if (whole.kind === "leg") {
    const len = dist(whole.a, whole.b) || 1;
    return [(whole.b[0] - whole.a[0]) / len, (whole.b[1] - whole.a[1]) / len];
  }
  const [t, turn] = [at.kind === "arc" ? at.to : whole.to, Math.sign(whole.to - whole.from)];
  return [-turn * Math.sin(t), turn * Math.cos(t)];
};

/** The part of a route that is done at the fraction k of its length (0 to 1). */
export function upTo(route: readonly Piece[], k: number): Piece[] {
  if (k >= 1) return route.filter((q) => lengthOf(q) > 0);
  let left = k * routeLength(route);
  const out: Piece[] = [];
  for (const q of route) {
    const len = lengthOf(q);
    if (len === 0) continue;
    out.push(cut(q, Math.min(1, left / len)));
    left -= len;
    if (left <= 0) break;
  }
  return out;
}
/** Place and direction at the fraction k of the route. */
export function placeAt(route: readonly Piece[], k: number): { p: Point; dir: Point } {
  const done = upTo(route, k);
  const q = done[done.length - 1];
  const whole = route.find((w) => (w.kind === "leg" && q.kind === "leg" ? w.a === q.a : w.kind === "arc" && q.kind === "arc" && w.from === q.from))!;
  return { p: endOf(q), dir: headingOf(whole, q) };
}
/** Points along a piece, to draw it. */
export const pointsOf = (q: Piece, n = 48): Point[] => (q.kind === "leg" ? [q.a, q.b] : Array.from({ length: n + 1 }, (_, i) => endOf(cut(q, i / n))));

// ---------- numbers of the form p·π + q ----------

export interface PiNumber {
  pi: number;
  rest: number;
}
export const valueOf = ({ pi, rest }: PiNumber) => pi * Math.PI + rest;
/** A decimal that ends, written out. */
const plain = (v: number) => fmt(tidy(v), 12).text;
/** "π", "−0.5π", "2π + 3", "−4" */
export function piText({ pi, rest }: PiNumber): string {
  const p = tidy(pi);
  if (p === 0) return plain(rest);
  const head = Math.abs(p) === 1 ? `${p < 0 ? "−" : ""}π` : `${plain(p)}π`;
  return tidy(rest) === 0 ? head : `${head} ${rest < 0 ? "−" : "+"} ${plain(Math.abs(rest))}`;
}
/** "π ≈ 3.142", "−4" */
export const piFull = (v: PiNumber): string => (tidy(v.pi) === 0 ? piText(v) : `${piText(v)} ≈ ${fmt(valueOf(v)).text}`);

// ---------- polygons ----------

/** What the side from a to b adds, seen from o: half of a cross product, the signed area of the triangle o, a, b. */
export const wedge = (a: Point, b: Point, o: Point = [0, 0]) => tidy(cross([a[0] - o[0], a[1] - o[1]], [b[0] - o[0], b[1] - o[1]]) / 2);
export const sidesOf = (pts: readonly Point[]) => pts.map((p, i) => [p, pts[(i + 1) % pts.length]] as const);
/** Positive if the corners go around counterclockwise. */
export const signedArea = (pts: readonly Point[]) => tidy(sidesOf(pts).reduce((s, [a, b]) => s + cross(a, b) / 2, 0));

/** The part of a polygon inside one square of the grid (Sutherland–Hodgman). */
export function clipToSquare(pts: readonly Point[], x0: number, y0: number, size: number): Point[] {
  let out: Point[] = [...pts];
  for (const [axis, v, sign] of [[0, x0, 1], [0, x0 + size, -1], [1, y0, 1], [1, y0 + size, -1]] as const) {
    const next: Point[] = [];
    out.forEach((p, i) => {
      const q = out[(i + 1) % out.length];
      const [a, b] = [sign * (p[axis] - v), sign * (q[axis] - v)];
      if (a >= 0) next.push(p);
      if ((a > 0 && b < 0) || (a < 0 && b > 0)) next.push(mix(p, q, a / (a - b)));
    });
    out = next;
    if (out.length === 0) break;
  }
  return out;
}

/** Do two sides of the closed walk touch anywhere except at a shared corner of neighbors? */
export function crossesItself(pts: readonly Point[]): boolean {
  const sides = sidesOf(pts);
  const n = sides.length;
  const turn = (a: Point, b: Point, c: Point) => Math.sign(tidy(cross([b[0] - a[0], b[1] - a[1]], [c[0] - a[0], c[1] - a[1]])));
  const on = (a: Point, b: Point, p: Point) => turn(a, b, p) === 0 && Math.min(a[0], b[0]) <= p[0] && p[0] <= Math.max(a[0], b[0]) && Math.min(a[1], b[1]) <= p[1] && p[1] <= Math.max(a[1], b[1]);
  for (let i = 0; i < n; i++) {
    const [a, b] = sides[i];
    if (same(a, b)) return true;
    // A side that folds back over its neighbor.
    const c = sides[(i + 1) % n][1];
    if (turn(a, b, c) === 0 && (a[0] - b[0]) * (c[0] - b[0]) + (a[1] - b[1]) * (c[1] - b[1]) > 0) return true;
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      const [p, q] = sides[j];
      if ((turn(a, b, p) !== turn(a, b, q) && turn(p, q, a) !== turn(p, q, b)) || on(a, b, p) || on(a, b, q) || on(p, q, a) || on(p, q, b)) return true;
    }
  }
  return false;
}
