// Pure math for the solving equations page. No React, so Node can check it.
//
// The equation is a·x + b = c·x + d with whole numbers a, b, c, d. The weight tried for one box is a decimal with at most two
// places, or the solution itself as an exact fraction. So the weight of each pan is always an exact fraction, and the scale is
// level only when the two are truly equal.

import type { StepKeyframe } from "@/lib/concepts/types";
import { compareFractions, fraction, subFractions, type Fraction } from "@/lib/math/exact";

export type View = "scale" | "lines";
/** The part of the plane in view when the two sides are drawn as lines. */
export type Frame = "question" | "pair" | "wide";

export interface EqState {
  view: View;
  a: number;
  b: number;
  c: number;
  d: number;
  /** The weight tried for one box, in kg. */
  x: number;
  /** Is a weight being tried? If not, the box is unknown and the scale is level, because the equation says so. */
  trying: boolean;
  /** The box weighs exactly the solution. */
  solved: boolean;
  /** Dividing: how far the pans have been split into equal groups, 0 to 1. */
  share: number;
  frame: Frame;
}

export type EqControl = "coef" | "x" | "solve" | "pair" | "replay" | "take" | "share" | "balloon";

export const BOXES = 6;
export const WEIGHTS = 20;
export const TRY = [-10, 10] as const;

export const FRAMES: Record<Frame, { x: [number, number]; y: [number, number]; every: { x: number; y: number } }> = {
  question: { x: [-0.9, 7.4], y: [-3, 26], every: { x: 1, y: 5 } },
  pair: { x: [-3.4, 4.4], y: [-4.5, 14.5], every: { x: 1, y: 2 } },
  wide: { x: [-10.6, 10.6], y: [-32, 32], every: { x: 2, y: 10 } },
};

export type Solution = { kind: "one"; x: Fraction } | { kind: "none" } | { kind: "every" };

export function solve({ a, b, c, d }: Pick<EqState, "a" | "b" | "c" | "d">): Solution {
  if (a !== c) return { kind: "one", x: fraction(d - b, a - c)! };
  return b === d ? { kind: "every" } : { kind: "none" };
}

/** The weight of one box right now, exactly. */
export function boxOf(s: EqState): Fraction {
  const sol = solve(s);
  return s.solved && sol.kind === "one" ? sol.x : fraction(Math.round(s.x * 100), 100)!;
}

/** What n boxes and a weight of k weigh together. */
export const panOf = (n: number, k: number, x: Fraction): Fraction => fraction(n * x.num + k * x.den, x.den)!;

/** "1.25", "−2", "5/6": a decimal when it ends within four digits, otherwise the fraction. */
export const show = (f: Fraction) => (f.terminates ? f.decimal : f.text);
const n = (k: number) => (k < 0 ? `−${-k}` : String(k));

/** "3x + 4", "2x − 3", "x", "19". */
export function side(boxes: number, k: number): string {
  if (boxes === 0) return n(k);
  const x = boxes === 1 ? "x" : `${boxes}x`;
  return k === 0 ? x : `${x} ${k < 0 ? "−" : "+"} ${Math.abs(k)}`;
}
export const equation = (s: Pick<EqState, "a" | "b" | "c" | "d">) => `${side(s.a, s.b)} = ${side(s.c, s.d)}`;

/** "3 × 5 + 4 = 19": one pan with a weight for the box put in. */
export function filled(boxes: number, k: number, x: Fraction): string {
  const total = show(panOf(boxes, k, x));
  if (boxes === 0) return total;
  const first = `${boxes} × ${x.num < 0 ? `(${show(x)})` : show(x)}`;
  return `${k === 0 ? first : `${first} ${k < 0 ? "−" : "+"} ${Math.abs(k)}`} = ${total}`;
}

export interface Weighing {
  x: Fraction;
  left: Fraction;
  right: Fraction;
  /** −1: the left pan is heavier; 0: level; 1: the right pan is heavier. */
  heavier: -1 | 0 | 1;
  difference: Fraction;
}

export function weigh(s: EqState): Weighing {
  const x = boxOf(s);
  const left = panOf(s.a, s.b, x);
  const right = panOf(s.c, s.d, x);
  const heavier = compareFractions(right, left) as -1 | 0 | 1;
  return { x, left, right, heavier, difference: heavier >= 0 ? subFractions(right, left) : subFractions(left, right) };
}

/** "Level: both sides weigh 19 kg." */
export function verdict(s: EqState): string {
  const w = weigh(s);
  if (w.heavier === 0) return `Level: both sides weigh ${show(w.left)} kg.`;
  return `The ${w.heavier < 0 ? "left" : "right"} side is ${show(w.difference)} kg heavier.`;
}

export function solutionText(s: EqState): string {
  const sol = solve(s);
  return sol.kind === "one" ? `x = ${sol.x.full}` : sol.kind === "none" ? "no solution" : "every number";
}

/** Can the right pan be split into as many equal groups as there are boxes on the left? */
export const canShare = ({ a, b, c, d }: EqState) => a > 1 && b === 0 && c === 0 && d !== 0 && d % a === 0;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v)) + 0;

export function normalize(next: EqState): EqState {
  const s: EqState = {
    ...next,
    a: clamp(Math.round(next.a), 0, BOXES),
    b: clamp(Math.round(next.b), -WEIGHTS, WEIGHTS),
    c: clamp(Math.round(next.c), 0, BOXES),
    d: clamp(Math.round(next.d), -WEIGHTS, WEIGHTS),
    x: clamp(Math.round(next.x * 100) / 100, TRY[0], TRY[1]),
    share: clamp(next.share, 0, 1),
  };
  return s.solved && solve(s).kind !== "one" ? { ...s, solved: false } : s;
}

/**
 * Boxes and weights leave one by one, with the same rounding on both sides: when a step takes the same off each pan, the
 * equation has the same solution in every frame.
 */
export function interpolate(from: EqState, to: EqState, t: number): EqState {
  const lerp = (p: number, q: number) => p + (q - p) * t;
  const part = (p: number, q: number) => p + Math.sign(q - p) * Math.floor(Math.abs(q - p) * t + 1e-9);
  return normalize({ ...to, a: part(from.a, to.a), b: part(from.b, to.b), c: part(from.c, to.c), d: part(from.d, to.d), x: lerp(from.x, to.x), share: lerp(from.share, to.share) });
}

export const PAIRS = {
  apart: { a: 2, b: 3, c: 2, d: 5 },
  same: { a: 2, b: 2, c: 2, d: 2 },
} as const;

type Keyframes = readonly StepKeyframe<EqState>[];
/** 5x + 2 = 2x + 14: two boxes off each pan, then 2 kg, then three equal groups. */
export const TAKE_BOXES: Keyframes = [
  { to: { a: 5, b: 2, c: 2, d: 14, share: 0 }, durationMs: 0, holdMs: 1000 },
  { to: { a: 3, c: 0 }, durationMs: 1400, holdMs: 1000 },
  { to: { b: 0, d: 12 }, durationMs: 1000, holdMs: 700 },
  { to: { share: 1 }, durationMs: 900, holdMs: 700 },
  { to: { a: 1, d: 4, share: 0 }, durationMs: 0 },
];
/** Splits both pans into as many equal groups as there are boxes, and keeps one of each. */
export const splitUp = ({ a, d }: Pick<EqState, "a" | "d">): Keyframes => [
  { to: { share: 1 }, durationMs: 1000, holdMs: 700 },
  { to: { a: 1, d: d / a, share: 0 }, durationMs: 0 },
];

export const initialState: EqState = { view: "scale", a: 2, b: 3, c: 1, d: 9, x: 2, trying: true, solved: false, share: 0, frame: "wide" };
