// Pure math for the gradient descent page. No React, so Node can check it.
//
// Every valley here is a bowl, x² or x² + a·y², so one step only multiplies: x by 1 − 2η and y by 1 − 2aη. Step sizes are whole
// hundredths and starts sit on a half grid, so every position is a plain decimal and "=" is right whenever all its digits fit.

import { fmt } from "@/lib/format";

export type Point = readonly [number, number];
/** "one": one direction, height x². "valley": x² + a·y² from above. "factors": what one step leaves of x and y. "fit": a line through data. */
export type View = "one" | "valley" | "factors" | "fit";
export type Stretch = 1 | 4 | 9;

export interface DescentState {
  view: View;
  /** The valley's height is x² + a·y². */
  a: Stretch;
  /** The start in the valley, and in one direction. */
  start: Point;
  start1: number;
  /** The step size η. */
  eta: number;
  /** Steps walked so far. A fraction is a step under way. */
  n: number;
  /** 1: only the ground around the walker is visible. */
  fog: number;
  /** One direction only. 0: close to the bottom. 1: the whole valley. */
  wide: number;
}

export type DescentControl = "valley" | "eta" | "n" | "start" | "play";

export const N_MAX = 30;
export const ETA_MAX = { one: 1.2, valley: 0.6, factors: 0.3, fit: 0.3 } as const;
export const X_MAX = 4.5;
export const Y_MAX = 2.5;
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const clean = (v: number) => (v === 0 ? 0 : v);
const half = (v: number, max: number) => clean(clamp(Math.round(2 * v) / 2, -max, max));
export const snapStart = ([x, y]: Point): [number, number] => [half(x, X_MAX), half(y, Y_MAX)];
export const snapStart1 = (x: number) => half(x, 3);

// ---------- the walk ----------

/** What one step leaves of a coordinate whose part of the height is c·x². */
export const factor = (eta: number, c: number) => {
  // On the grid of hundredths this is a plain decimal; rounding removes float noise like −0.6000000000000001.
  const f = 1 - 2 * c * eta;
  const r = Math.round(f * 1e6) / 1e6;
  return clean(Math.abs(f - r) < 1e-9 ? r : f);
};
export const heightAt = (a: number, [x, y]: Point) => x * x + a * y * y;
export const gradientAt = (a: number, [x, y]: Point): Point => [clean(2 * x), clean(2 * a * y)];

/** Position after k whole steps in the valley x² + a·y². */
export function walkTo(s: Pick<DescentState, "a" | "start" | "eta">, k: number): Point {
  return [clean(s.start[0] * factor(s.eta, 1) ** k), clean(s.start[1] * factor(s.eta, s.a) ** k)];
}
export const walkTo1 = (s: Pick<DescentState, "start1" | "eta">, k: number) => clean(s.start1 * factor(s.eta, 1) ** k);

/** Whole steps done. */
export const stepsDone = (s: Pick<DescentState, "n">) => Math.floor(s.n + 1e-9);
/** The height after k steps, in either view. */
export const heightAfter = (s: DescentState, k: number) => (s.view === "one" ? walkTo1(s, k) ** 2 : heightAt(s.a, walkTo(s, k)));

/** The step size that shrinks both directions of x² + a·y² equally: 1/(1 + a). */
export const bestStep = (a: Stretch) => 1 / (1 + a);

// ---------- values as text ----------

/** "0.4295", "≈ 0.02419". A plain decimal gets no sign as long as all its digits are shown. */
export function num(x: number): string {
  const f = fmt(x);
  return f.approx ? `≈ ${f.text}` : f.text;
}
export const TINY = 0.0001;
export const HUGE = 1000;
/** A coordinate. Far outside, or almost 0, only a bound or "≈ 0". */
export function coordinate(x: number): string {
  if (Math.abs(x) > HUGE) return x > 0 ? "over 1,000" : "under −1,000";
  if (x !== 0 && Math.abs(x) < TINY) return "≈ 0";
  return num(x);
}
export const pointText = ([x, y]: Point) => `(${coordinate(x)}, ${coordinate(y)})`;
/** A height is never negative: "20", "≈ 0.1845", "under 0.0001", "over 1,000". */
export function heightText(h: number): string {
  if (h > HUGE) return "over 1,000";
  if (h !== 0 && h < TINY) return "under 0.0001";
  return num(h);
}
/** The height after k steps. At step size 0.25 it comes so close to 4 that the rest is lost in rounding: still "≈ 4". */
export function heightShown(s: DescentState, k: number): string {
  const text = heightText(heightAfter(s, k));
  if (s.view === "one" || /^[≈uo]/.test(text)) return text;
  const [x, y] = walkTo(s, k);
  const parts = [x * x, s.a * y * y];
  const lost = Math.min(...parts) > 0 && Math.min(...parts) < 1e-8 * Math.max(...parts);
  return lost ? `≈ ${text}` : text;
}
export const stepsText = (k: number) => `${k} ${k === 1 ? "step" : "steps"}`;

/** What happens in the end, whatever the number of steps. */
export type Fate = "arrives" | "lands" | "bounces" | "climbs" | "bottom";
export function fateOf(s: DescentState): Fate {
  const parts = s.view === "one" ? [[s.start1, factor(s.eta, 1)]] : [[s.start[0], factor(s.eta, 1)], [s.start[1], factor(s.eta, s.a)]];
  const moving = parts.filter(([v]) => v !== 0).map(([, f]) => Math.abs(f));
  if (!moving.length) return "bottom";
  const worst = Math.max(...moving);
  return worst === 0 ? "lands" : worst < 1 ? "arrives" : worst === 1 ? "bounces" : "climbs";
}

// ---------- fitting a line ----------

/** Seven data points. Their best line (least squares) is y = 4 + x. */
export const DATA: readonly Point[] = [[-3, 0], [-2, 2], [-1, 3.5], [0, 5], [1, 6], [2, 5], [3, 6.5]];
export const BEST_LINE: Point = [4, 1];
/** Mean squared error of the best line. */
export const LEFTOVER = 9 / 14;
/** Mean squared error of the line y = b + m·x. */
export const errorOf = ([b, m]: Point) => DATA.reduce((sum, [x, y]) => sum + (y - b - m * x) ** 2, 0) / DATA.length;
/** The line after k steps from y = 0. The error is (b − 4)² + 4(m − 1)² + 9/14, the long valley with its bottom at (4, 1). */
export function lineAfter(eta: number, k: number): Point {
  const [x, y] = walkTo({ a: 4, start: [-4, -1], eta }, k);
  const tidy = (v: number) => clean(Math.round(v * 1e12) / 1e12);
  return [tidy(4 + x), tidy(1 + y)];
}
/** "y = 3.136 + 1.216x" with its sign: "y = 1.6 + 1.6x", "y ≈ 3.482 + 0.8704x". */
export function lineText([b, m]: Point): string {
  const [B, M] = [fmt(b), fmt(Math.abs(m))];
  const slope = m === 0 ? "" : `${m < 0 ? " − " : " + "}${M.text === "1" && !M.approx ? "" : M.text}x`;
  return `y ${B.approx || M.approx ? "≈" : "="} ${B.text}${slope}`;
}

// ---------- state ----------

export function normalize(next: DescentState): DescentState {
  const eta = clamp(next.eta, 0.01, ETA_MAX[next.view]);
  return { ...next, eta: Math.round(eta * 1e4) / 1e4, n: clamp(next.n, 0, N_MAX), fog: clamp(next.fog, 0, 1), wide: clamp(next.wide, 0, 1) };
}

export function interpolate(from: DescentState, to: DescentState, k: number): DescentState {
  const lerp = (a: number, b: number) => a + (b - a) * k;
  // While the step size slides, it moves in thousandths, so its number stays short.
  return { ...to, eta: Math.round(lerp(from.eta, to.eta) * 1000) / 1000, n: lerp(from.n, to.n), fog: lerp(from.fog, to.fog), wide: lerp(from.wide, to.wide) };
}

export const initialState: DescentState = { view: "valley", a: 4, start: [4, 1], start1: 2, eta: 0.1, n: 10, fog: 0, wide: 1 };
