// Pure math for the logarithms page. No React, so Node can check it.
//
// x is held as a whole number of millionths, and the slide rule's two numbers as whole numbers of tenths, so products are exact.
// Logs are shown with "=" only when they are whole numbers (see exactLog).

import type { StepKeyframe } from "@/lib/concepts/types";
import { exactLog, scaledText, type ExactLog } from "@/lib/math/exact";

export type View = "chain" | "curve" | "rulers" | "guess" | "hops" | "sum" | "slide" | "million" | "one";
export type Base = "2" | "e" | "10";

export interface LogState {
  view: View;
  /** Doublings, or factors of ten, taken so far. Only an animation stops between two whole numbers. */
  n: number;
  /** The height that is read backward on the doubling curve, in tenths. */
  h: number;
  /** 0: the marks sit as on an ordinary ruler. 1: as on a log ruler. */
  morph: number;
  /** How many factors of ten the ruler shows. */
  zoom: number;
  /** The two numbers to multiply, in tenths (10 to 100). */
  a: number;
  b: number;
  /** 0: the second length starts at 1. 1: it starts where the first one ends. */
  shift: number;
  base: Base;
  /** One number, in millionths. */
  x: number;
}

export type LogControl = "n" | "h" | "morph" | "a" | "b" | "view" | "base" | "x";

export const MICRO = 1_000_000;
export const X_RANGE = [MICRO / 100, 10_000 * MICRO] as const;
export const H_RANGE = [10, 160] as const;
export const AB_RANGE = [10, 100] as const;
export const MAX_HOPS = 10;
export const CHAIN = 5;
export const MILLION = 8;

/** The slider's stops: 0.01, 0.02, … 0.09, 0.1, 0.2, … 9000, 10,000. */
export const X_STOPS: readonly number[] = [...Array.from({ length: 6 }, (_, k) => Array.from({ length: 9 }, (_, d) => (d + 1) * 10 ** (k + 4))).flat(), X_RANGE[1]];
/** The stop closest to x, measured in factors. */
export function stopOf(x: number): number {
  let best = 0;
  X_STOPS.forEach((v, i) => {
    if (Math.abs(Math.log(v / x)) < Math.abs(Math.log(X_STOPS[best] / x)) - 1e-12) best = i;
  });
  return best;
}
/** x · num/den when that stays in range and on the grid of millionths, else null. */
export function scaleX(x: number, num: number, den: number): number | null {
  const v = (x * num) / den;
  return Number.isInteger(v) && v >= X_RANGE[0] && v <= X_RANGE[1] ? v : null;
}

/** Whole steps only: a step that is still running doesn't count. */
export const stepsDone = (s: Pick<LogState, "n">) => Math.floor(s.n + 1e-9);

/** "10000" → "10,000". Four digits stay as they are, as in the text: "1000". */
export const group = (text: string) => {
  const [int, frac] = text.split(".");
  return (int.length > 4 ? int.replace(/\B(?=(\d{3})+$)/g, ",") : int) + (frac ? `.${frac}` : "");
};
export const xText = (s: Pick<LogState, "x">) => group(scaledText(s.x, 6));
export const tenths = (v: number) => scaledText(v, 1);
/** a · b, exactly. */
export const productText = (s: Pick<LogState, "a" | "b">) => scaledText(s.a * s.b, 2);

export const BASES: Record<Base, { id: 2 | 10 | "e"; name: string; text: string; value: number }> = {
  "2": { id: 2, name: "log₂", text: "2", value: 2 },
  e: { id: "e", name: "ln", text: "e", value: Math.E },
  "10": { id: 10, name: "log₁₀", text: "10", value: 10 },
};
export const logX = (s: Pick<LogState, "x">, base: Base): ExactLog => exactLog(BASES[base].id, s.x, MICRO);
export const logTenths = (v: number): ExactLog => exactLog(10, v, 10);
export const logProduct = (s: Pick<LogState, "a" | "b">): ExactLog => exactLog(10, s.a * s.b, 100);
export const doublingsTo = (h: number): ExactLog => exactLog(2, h, 10);

/** "= 3" or "≈ 3.322" */
export const says = (l: ExactLog) => `${l.rel} ${l.text}`;
export const isSet = (v: number) => v > 1 - 1e-9;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v)) + 0;

export function normalize(s: LogState): LogState {
  return {
    ...s,
    n: clamp(s.n, 0, s.view === "chain" ? CHAIN : s.view === "million" ? MILLION : MAX_HOPS),
    h: Math.round(clamp(s.h, H_RANGE[0], H_RANGE[1])),
    morph: clamp(s.morph, 0, 1),
    zoom: clamp(s.zoom, 1, 3),
    a: Math.round(clamp(s.a, AB_RANGE[0], AB_RANGE[1])),
    b: Math.round(clamp(s.b, AB_RANGE[0], AB_RANGE[1])),
    shift: clamp(s.shift, 0, 1),
    x: Math.round(clamp(s.x, X_RANGE[0], X_RANGE[1])),
  };
}

export function interpolate(from: LogState, to: LogState, t: number): LogState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  return normalize({ ...to, n: lerp(from.n, to.n), h: lerp(from.h, to.h), morph: lerp(from.morph, to.morph), zoom: lerp(from.zoom, to.zoom), shift: lerp(from.shift, to.shift) });
}

/** Three doublings up to 8, then ten up to 1024, on a ruler that shows more. */
export const HOPS: readonly StepKeyframe<LogState>[] = [
  { to: { n: 0, zoom: 1 }, durationMs: 0, holdMs: 500 },
  { to: { n: 3 }, durationMs: 2100, holdMs: 1600 },
  { to: { zoom: 3 }, durationMs: 1200, holdMs: 300 },
  { to: { n: 10 }, durationMs: 3600 },
];
/** Puts the second length at the end of the first. */
export const SLIDE: readonly StepKeyframe<LogState>[] = [
  { to: { shift: 0 }, durationMs: 0, holdMs: 900 },
  { to: { shift: 1 }, durationMs: 2000 },
];

export const initialState: LogState = { view: "one", n: 0, h: 100, morph: 1, zoom: 1, a: 20, b: 30, shift: 1, base: "2", x: 10 * MICRO };

/** log₂ 10: the doublings in one factor of ten. */
export const DOUBLINGS_PER_TEN = Math.log2(10);
