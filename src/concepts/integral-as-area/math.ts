// Pure math for the integral-as-area concept. f and its antiderivative F come from the
// shared catalog (src/lib/math/functions.ts); intervals and view ranges stay here.

import { CATALOG, integral, type RealFunction } from "@/lib/math/functions";

export type IntFnId = "square" | "sin" | "squareMinusOne" | "exp";

export interface IntFn extends RealFunction {
  /** The default interval [a0, b0]. */
  a0: number;
  b0: number;
  /** The exact integral over the default interval, in symbolic form (TeX and text). */
  exactTex: string;
  exactText: string;
  /** Allowed range for the bounds a and b. */
  boundRange: [number, number];
  viewBox: { x: [number, number]; y: [number, number] };
  xStep: number;
  yStep: number;
}

export const INT_FUNCTIONS: Record<IntFnId, IntFn> = {
  square: {
    ...CATALOG.square,
    a0: 0,
    b0: 2,
    exactTex: "\\frac{8}{3}",
    exactText: "8/3",
    boundRange: [-2, 2.2],
    viewBox: { x: [-2.6, 2.8], y: [-0.9, 5.3] },
    xStep: 1,
    yStep: 1,
  },
  sin: {
    ...CATALOG.sin,
    a0: 0,
    b0: Math.PI,
    exactTex: "2",
    exactText: "2",
    boundRange: [-3.14, 6.28],
    viewBox: { x: [-3.9, 7], y: [-1.6, 1.6] },
    xStep: 1,
    yStep: 0.5,
  },
  squareMinusOne: {
    ...CATALOG.squareMinusOne,
    a0: 0,
    b0: 2,
    exactTex: "\\frac{2}{3}",
    exactText: "2/3",
    boundRange: [-2, 2],
    viewBox: { x: [-2.6, 2.6], y: [-1.7, 3.6] },
    xStep: 1,
    yStep: 1,
  },
  exp: {
    ...CATALOG.exp,
    a0: 0,
    b0: 1,
    exactTex: "e - 1",
    exactText: "e − 1",
    boundRange: [-2, 1.5],
    viewBox: { x: [-2.6, 2.1], y: [-0.9, 4.9] },
    xStep: 1,
    yStep: 1,
  },
};

export const INT_FN_IDS: readonly IntFnId[] = ["square", "sin", "squareMinusOne", "exp"];

export type Rule = "left" | "right" | "mid" | "trap";
export const RULES: readonly { id: Rule; label: string }[] = [
  { id: "left", label: "Left" },
  { id: "right", label: "Right" },
  { id: "mid", label: "Midpoint" },
  // Each strip's top is the straight line between its two corners on the curve. Only in Explore.
  { id: "trap", label: "Trapezoid" },
];

export const N_RANGE: [number, number] = [1, 200];
/** Smallest b − a, so the interval never collapses. */
export const MIN_WIDTH = 0.1;

export interface IntegralState {
  fn: IntFnId;
  a: number;
  b: number;
  /** Number of rectangles: an integer from 1 to 200. */
  n: number;
  rule: Rule;
  showRects: boolean;
  showExact: boolean;
  /** A dashed box around the region: [a, b] wide, from min(0, min f) to max(0, max f) tall. */
  showBox: boolean;
  /** The blocks between the left and the right sum, for a rising f. `slide` is how far they have moved into the last strip, 0 to 1. */
  showGap: boolean;
  slide: number;
  /** The flat rectangle with the same signed area. Its height is the average of f. */
  showLevel: boolean;
}

export type IntegralControl = "function" | "bounds" | "n" | "rule" | "rects" | "exact" | "box" | "animate" | "slide" | "level";

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function roundTo(x: number, step: number): number {
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  const r = Number((Math.round(x / step) * step).toFixed(decimals));
  return r === 0 ? 0 : r;
}

/** A dragged bound: snapped to 0.01 and kept in range. */
export function snapBound(fn: IntFnId, x: number): number {
  const [lo, hi] = INT_FUNCTIONS[fn].boundRange;
  return clamp(roundTo(x, 0.01), lo, hi);
}

export const dxOf = (a: number, b: number, n: number) => (b - a) / n;

/** Sample point x_i* of rectangle i (0-based): left end, right end or midpoint. */
export function samplePoint(a: number, b: number, n: number, i: number, rule: Exclude<Rule, "trap">): number {
  const offset = rule === "left" ? 0 : rule === "right" ? 1 : 0.5;
  return a + ((i + offset) * (b - a)) / n;
}

/** Riemann sum Σ f(x_i*)·Δx over n equal pieces of [a, b]. */
export function riemannSum(fn: IntFnId, a: number, b: number, n: number, rule: Rule): number {
  const { f } = INT_FUNCTIONS[fn];
  // A trapezoid is as big as the average of the left and the right rectangle.
  if (rule === "trap") return (riemannSum(fn, a, b, n, "left") + riemannSum(fn, a, b, n, "right")) / 2;
  let s = 0;
  for (let i = 0; i < n; i++) s += f(samplePoint(a, b, n, i, rule));
  return s * dxOf(a, b, n);
}

/** Exact signed area, F(b) − F(a). */
export const exactIntegral = (fn: IntFnId, a: number, b: number) => integral(fn, a, b);

/** The average height of f on [a, b]: the signed area divided by the width. */
export const averageOf = (fn: IntFnId, a: number, b: number) => exactIntegral(fn, a, b) / (b - a);

/** Errors (sum − exact) with n and with 2n strips, and how many times smaller the second is. null when there is no error to compare. */
export function errorsOf(s: Pick<IntegralState, "fn" | "a" | "b" | "n" | "rule">): { one: number; two: number; factor: number | null } {
  const exact = exactIntegral(s.fn, s.a, s.b);
  const quiet = (v: number) => (Math.abs(v) < 1e-12 ? 0 : v);
  const one = quiet(riemannSum(s.fn, s.a, s.b, s.n, s.rule) - exact);
  const two = quiet(riemannSum(s.fn, s.a, s.b, 2 * s.n, s.rule) - exact);
  return { one, two, factor: one === 0 || two === 0 ? null : Math.abs(one / two) };
}

/** The gap between the right and the left sum: one column, as wide as a strip and as tall as f's whole rise. */
export const gapOf = (s: Pick<IntegralState, "fn" | "a" | "b" | "n">) => {
  const { f } = INT_FUNCTIONS[s.fn];
  return { width: dxOf(s.a, s.b, s.n), height: f(s.b) - f(s.a), area: dxOf(s.a, s.b, s.n) * (f(s.b) - f(s.a)) };
};

/** True when [a, b] is the function's default interval, where the exact symbolic value is known. */
export const isDefaultInterval = (s: Pick<IntegralState, "fn" | "a" | "b">) =>
  s.a === INT_FUNCTIONS[s.fn].a0 && s.b === INT_FUNCTIONS[s.fn].b0;

/** A bound as text and TeX: π is shown exactly, other values through the caller's formatter. */
export function boundSymbol(x: number): { text: string; tex: string } | null {
  if (x === Math.PI) return { text: "π", tex: "\\pi" };
  return null;
}

/** Is there a whole number k with x0 + 2πk in [a, b]? (Where sin x is 1 or −1.) */
function hitsPeriodic(x0: number, a: number, b: number): boolean {
  const k = Math.ceil((a - x0) / (2 * Math.PI));
  return x0 + 2 * Math.PI * k <= b;
}

/** The exact smallest and largest value of f on [a, b] (each catalog function's shape is known). */
export function extremes(fn: IntFnId, a: number, b: number): [number, number] {
  const { f } = INT_FUNCTIONS[fn];
  const fa = f(a);
  const fb = f(b);
  switch (fn) {
    case "square":
    case "squareMinusOne": // convex, lowest at x = 0
      return [a <= 0 && 0 <= b ? f(0) : Math.min(fa, fb), Math.max(fa, fb)];
    case "exp": // increasing
      return [fa, fb];
    case "sin":
      return [
        hitsPeriodic(-Math.PI / 2, a, b) ? -1 : Math.min(fa, fb),
        hitsPeriodic(Math.PI / 2, a, b) ? 1 : Math.max(fa, fb),
      ];
  }
}

/** The box around the region: y from min(0, min f) to max(0, max f). */
export function boxOf(fn: IntFnId, a: number, b: number): { y0: number; y1: number; area: number } {
  const [lo, hi] = extremes(fn, a, b);
  const y0 = Math.min(0, lo);
  const y1 = Math.max(0, hi);
  return { y0, y1, area: (b - a) * (y1 - y0) };
}

export function normalize(next: IntegralState, prev: IntegralState): IntegralState {
  const [lo, hi] = INT_FUNCTIONS[next.fn].boundRange;
  let a = clamp(next.a, lo, hi - MIN_WIDTH);
  let b = clamp(next.b, lo + MIN_WIDTH, hi);
  if (b - a < MIN_WIDTH) {
    // Keep the bound that just moved and push the other one.
    if (b !== prev.b && a === prev.a) a = b - MIN_WIDTH;
    else b = a + MIN_WIDTH;
    a = roundTo(a, 1e-9);
    b = roundTo(b, 1e-9);
  }
  const n = clamp(Math.round(next.n), N_RANGE[0], N_RANGE[1]);
  return { ...next, a, b, n, slide: clamp(next.slide, 0, 1) };
}

/** Bounds linear; n geometric and rounded, so every frame shows a whole number of rectangles. */
export function interpolate(from: IntegralState, to: IntegralState, t: number): IntegralState {
  const n = Math.round(from.n * (to.n / from.n) ** t);
  return {
    ...to,
    a: from.fn === to.fn ? from.a + (to.a - from.a) * t : to.a,
    b: from.fn === to.fn ? from.b + (to.b - from.b) * t : to.b,
    n: clamp(n, N_RANGE[0], N_RANGE[1]),
    slide: from.slide + (to.slide - from.slide) * t,
  };
}
