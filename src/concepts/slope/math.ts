// Pure math for the slope concept. Exact fractions come from src/lib/math/exact.ts.

import { fraction, scaledTex, scaledText, toScaled, type Fraction } from "@/lib/math/exact";
import { texNum } from "@/lib/format";

export type Vec = [number, number];
export type SlopeMode = "points" | "mb";

export interface SlopeState {
  mode: SlopeMode;
  p1: Vec;
  p2: Vec;
  /** Slope and intercept for the m and b mode, on a 0.05 grid. */
  m: number;
  b: number;
  /** false: points snap to 0.5 (default); true: to 0.01. */
  fine: boolean;
  showTriangle: boolean;
  showEquation: boolean;
  /** A second road drawn faintly for comparison, or null. */
  other: RoadId | null;
}

/** The two roads of the opening question. Both start at (0, 0). */
export type RoadId = "one" | "two";
export const ROADS: Record<RoadId, { label: string; end: Vec }> = {
  one: { label: "road one", end: [4, 3] },
  two: { label: "road two", end: [8, 5] },
};

export type SlopeControl = "dragP1" | "dragP2" | "mode" | "m" | "b" | "triangle" | "equation" | "road" | "fine";

export const VIEW = { x: [-5, 10] as [number, number], y: [-5, 9] as [number, number] };
export const X_RANGE: [number, number] = [-4, 9];
export const Y_RANGE: [number, number] = [-4, 8];
export const MB_RANGE: [number, number] = [-5, 5];
export const MB_STEP = 0.05;

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function roundTo(x: number, step: number): number {
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  const r = Number((Math.round(x / step) * step).toFixed(decimals));
  return r === 0 ? 0 : r;
}

export function snapPoint([x, y]: Vec, fine: boolean): Vec {
  const st = fine ? 0.01 : 0.5;
  return [roundTo(clamp(x, X_RANGE[0], X_RANGE[1]), st), roundTo(clamp(y, Y_RANGE[0], Y_RANGE[1]), st)];
}

/** An exact decimal for a value on the 0.01 grid ("−2.5"), as text and TeX. */
export function dec(v: number): { text: string; tex: string } {
  const k = toScaled(v);
  if (k === null) return { text: String(v), tex: texNum(v) };
  return { text: scaledText(k, 2), tex: scaledTex(k, 2) };
}

export type TwoPoints =
  /** A line with slope m = rise/run and intercept b = y₁ − m·x₁ = (x₂y₁ − x₁y₂)/(x₂ − x₁). */
  | { kind: "line"; rise: number; run: number; m: Fraction; b: Fraction }
  /** x₁ = x₂, y₁ ≠ y₂: the run is 0, so the slope is undefined (the line x = x₁). */
  | { kind: "vertical"; rise: number; x: number }
  /** P₁ = P₂: one point fixes no line. */
  | { kind: "same" };

/** Exact slope and intercept through P₁ and P₂ (coordinates are hundredths). Never divides by zero. */
export function twoPoints(p1: Vec, p2: Vec): TwoPoints {
  const X1 = toScaled(p1[0]);
  const Y1 = toScaled(p1[1]);
  const X2 = toScaled(p2[0]);
  const Y2 = toScaled(p2[1]);
  if (X1 === null || Y1 === null || X2 === null || Y2 === null) throw new Error("slope: points must be on the 0.01 grid");
  const runN = X2 - X1;
  const riseN = Y2 - Y1;
  if (runN === 0 && riseN === 0) return { kind: "same" };
  if (runN === 0) return { kind: "vertical", rise: riseN / 100, x: p1[0] };
  // m = riseN / runN; b = (X2·Y1 − X1·Y2) / (100·runN) (all integers).
  const m = fraction(riseN, runN)!;
  const b = fraction(X2 * Y1 - X1 * Y2, 100 * runN)!;
  return { kind: "line", rise: riseN / 100, run: runN / 100, m, b };
}

/** The mode's line as (m, b), or null when there is none or it is vertical. */
export function lineOf(s: SlopeState): { m: number; b: number } | null {
  if (s.mode === "mb") return { m: s.m, b: s.b };
  const t = twoPoints(s.p1, s.p2);
  return t.kind === "line" ? { m: t.m.value, b: t.b.value } : null;
}

/** A coefficient for y = mx + b: a terminating value as its decimal (0.75), otherwise the exact fraction (2/3). */
function coef(f: Fraction): { text: string; tex: string; one: boolean } {
  const abs = f.num < 0 ? fraction(-f.num, f.den)! : f;
  if (abs.terminates) return { text: abs.decimal, tex: abs.decimal, one: abs.num === 1 && abs.den === 1 };
  return { text: `(${abs.text})`, tex: abs.tex, one: false };
}

/** "y = 0.75x + 0.25", "y = −x + 3", "y = 2", "y = (2/3)x − 1/3" as text and TeX. */
export function equation(m: Fraction, b: Fraction): { text: string; tex: string } {
  const mc = coef(m);
  const bc = coef(b);
  const mNeg = m.num < 0;
  let text = "y = ";
  let tex = "y = ";
  if (m.num !== 0) {
    text += `${mNeg ? "−" : ""}${mc.one ? "" : mc.text}x`;
    tex += `${mNeg ? "-" : ""}${mc.one ? "" : mc.tex}x`;
    if (b.num !== 0) {
      text += ` ${b.num < 0 ? "−" : "+"} ${bc.text.replace(/^\((.*)\)$/, "$1")}`;
      tex += ` ${b.num < 0 ? "-" : "+"} ${bc.tex}`;
    }
  } else {
    text += b.num === 0 ? "0" : `${b.num < 0 ? "−" : ""}${bc.text.replace(/^\((.*)\)$/, "$1")}`;
    tex += b.num === 0 ? "0" : `${b.num < 0 ? "-" : ""}${bc.tex}`;
  }
  return { text, tex };
}

/** m and b of the m and b mode as fractions (they are on the 0.05 grid, so always exact decimals). */
export const mbFractions = (s: SlopeState): { m: Fraction; b: Fraction } => ({ m: fraction(s.m, 1)!, b: fraction(s.b, 1)! });

export function normalize(next: SlopeState): SlopeState {
  const mb = (v: number) => roundTo(clamp(v, MB_RANGE[0], MB_RANGE[1]), MB_STEP);
  return { ...next, p1: snapPoint(next.p1, next.fine), p2: snapPoint(next.p2, next.fine), m: mb(next.m), b: mb(next.b) };
}

/** Points move in straight lines on the 0.01 grid; m and b move on their 0.05 grid. Every frame is exact. */
export function interpolate(from: SlopeState, to: SlopeState, t: number): SlopeState {
  const lerp = (a: number, c: number) => a + (c - a) * t;
  const r = (v: number) => roundTo(v, 0.01);
  const lv = (a: Vec, c: Vec): Vec => [r(lerp(a[0], c[0])), r(lerp(a[1], c[1]))];
  const g = (v: number) => roundTo(v, MB_STEP);
  return { ...to, p1: lv(from.p1, to.p1), p2: lv(from.p2, to.p2), m: g(lerp(from.m, to.m)), b: g(lerp(from.b, to.b)) };
}
