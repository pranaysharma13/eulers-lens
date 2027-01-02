// Pure math for inequalities. No React, so Node can check it.

import { eq, num, tidy } from "@/lib/math/terms";

export type View = "distance" | "graphs" | "chart";
export type Look = "try" | "both" | "turn" | "within" | "guess" | "trap" | "signs" | "graphs" | "answer" | "free";
export type PairName = "square" | "cube" | "flip";

export interface FitState {
  look: Look;
  view: View;
  /** The number that is tried out. */
  x: number;
  /** Taken away from both sides of x + 3 > 5. */
  d: number;
  /** 0: the numbers 2 and 5. 1: after the half turn, −2 and −5. */
  turn: number;
  /** |x − a| < r */
  a: number;
  r: number;
  /** (x − p)(x − q) < 0 */
  p: number;
  q: number;
  /** Explore: which graph is compared with y = x. */
  pair: PairName;
}
export type FitControl = "view" | "pair" | "x" | "d" | "turn" | "a" | "r" | "p" | "q";

export const X_MIN = -3;
export const X_MAX = 3;
export const X_STEP = 0.25;
export const D_MAX = 5;
export const A_MAX = 4;
export const R_MIN = 0.5;
export const R_MAX = 4;
export const GRID = 0.5;
export const ROOT_MAX = 5;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v)) + 0;
export const snapTo = (v: number, step: number, lo: number, hi: number) => tidy(clamp(Math.round(v / step) * step, lo, hi));
/** The numbers that can be tried in the steps with the sign chart and the graphs are the ones near 0 and 1. */
export const xRange = (look: Look): [number, number] => (look === "signs" || look === "graphs" ? [-1, 2] : [X_MIN, X_MAX]);

/** A stretch of the number line without its ends. */
export interface Stretch {
  from: number;
  to: number;
}
/** The graphs that are compared with y = x, and where y = x lies above them. */
export const PAIRS: Record<PairName, { label: string; name: string; g: (x: number) => number; above: readonly Stretch[]; words: string }> = {
  square: { label: "x > x²", name: "x²", g: (x) => x * x, above: [{ from: 0, to: 1 }], words: "0 < x < 1" },
  cube: { label: "x > x³", name: "x³", g: (x) => x ** 3, above: [{ from: -Infinity, to: -1 }, { from: 0, to: 1 }], words: "x < −1 or 0 < x < 1" },
  flip: { label: "x > 1/x", name: "1/x", g: (x) => 1 / x, above: [{ from: -1, to: 0 }, { from: 1, to: Infinity }], words: "−1 < x < 0 or x > 1" },
};
export const PAIR_NAMES = Object.keys(PAIRS) as PairName[];
export const pairOf = (s: Pick<FitState, "look" | "pair">): PairName => (s.look === "free" ? s.pair : "square");

/** Is the number bigger than its square? */
export const fits = (x: number) => x > x * x;
export const roots = (s: Pick<FitState, "p" | "q">): [number, number] => [Math.min(s.p, s.q), Math.max(s.p, s.q)];

// ---------- texts ----------

/** "(−3)²", "0.5²" */
export const squared = (x: number) => (tidy(x) < 0 ? `(${num(x)})²` : `${num(x)}²`);
/** One sign in front speaks for all the numbers: "≈ 0.1235 > 0.0152" */
export function together(t: string): string {
  return t.includes("≈") ? `≈ ${t.replace(/≈ /g, "")}` : t;
}
/** "x − 3", "x", "x + 2" */
export const minus = (a: number) => (tidy(a) === 0 ? "x" : `x ${a < 0 ? "+" : "−"} ${num(Math.abs(a))}`);
/** "|x − 3| < 2" */
export const within = (s: Pick<FitState, "a" | "r">) => together(`|${minus(s.a)}| < ${num(s.r)}`);
/** "1 < x < 5" */
export const between = (lo: number, hi: number) => together(`${num(lo)} < x < ${num(hi)}`);
/** "x(x − 4)", "(x + 2)(x − 1)", "(x − 1)²" */
export function product(p: number, q: number): string {
  const part = (v: number) => (tidy(v) === 0 ? "x" : `(${minus(v)})`);
  if (p === q) return p === 0 ? "x²" : `${part(p)}²`;
  // A plain x comes first.
  const [u, v] = q === 0 ? [q, p] : [p, q];
  return together(part(u) + part(v));
}
/** "x + 3 − 1 > 5 − 1, so x + 2 > 4" */
export function bothSides(d: number): string {
  if (d === 0) return "x + 3 > 5";
  return together(`${minus(d - 3)} > ${num(5 - d)}`);
}
/** "0.5² = 0.25, and 0.5 > 0.25 is true." */
export const verdict = (x: number) => `${squared(x)} ${eq(x * x)}, and ${together(`${num(x)} > ${num(x * x)}`)} is ${fits(x) ? "true" : "false"}.`;
/** "positive", "negative", "zero" */
export const signWord = (v: number) => (tidy(v) === 0 ? "zero" : v > 0 ? "positive" : "negative");

// ---------- state ----------

/** Solves none of the challenges. */
export const initialState: FitState = { look: "free", view: "distance", x: 0.5, d: 0, turn: 0, a: 1, r: 2, p: -2, q: 1, pair: "square" };

export function normalize(s: FitState): FitState {
  return {
    ...s,
    x: clamp(s.x, X_MIN, X_MAX),
    d: clamp(s.d, 0, D_MAX),
    turn: clamp(s.turn, 0, 1),
    a: clamp(s.a, -A_MAX, A_MAX),
    r: clamp(s.r, R_MIN, R_MAX),
    p: clamp(s.p, -ROOT_MAX, ROOT_MAX),
    q: clamp(s.q, -ROOT_MAX, ROOT_MAX),
  };
}
export function interpolate(from: FitState, to: FitState, t: number): FitState {
  const lerp = (p: number, q: number) => (t === 1 ? q : p + (q - p) * t);
  return normalize({
    ...to,
    x: lerp(from.x, to.x),
    d: lerp(from.d, to.d),
    turn: lerp(from.turn, to.turn),
    a: lerp(from.a, to.a),
    r: lerp(from.r, to.r),
    p: lerp(from.p, to.p),
    q: lerp(from.q, to.q),
  });
}
