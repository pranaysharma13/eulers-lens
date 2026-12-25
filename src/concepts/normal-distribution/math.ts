// Pure math for the normal curve page. No React, so Node can check it.
//
// Heights are in centimeters. Bounds sit on a grid of 0.2 cm. While something moves, the mean and the standard deviation pass
// through tenths and the bounds stay on their grid, so every setting on screen is the true one. Areas come from normal.ts and are
// always rounded ("≈"), except two that are exact: half the area on each side of the mean, and no area over a single height.

import { fmt, rel } from "@/lib/format";
import { choose } from "@/lib/math/exact";
import { normalCdf, normalPdf } from "@/lib/math/normal";
import { roundedShare } from "@/lib/share";

/** The curve of heights, coin-flip bars under their curve, or a crowd with one tall person in it. */
export type NormalView = "curve" | "flips" | "crowd";
export type Side = "between" | "above" | "below";

export interface NormalState {
  view: NormalView;
  /** Coin flips behind the bars. */
  n: number;
  mu: number;
  sigma: number;
  side: Side;
  /** "above" uses lo, "below" uses hi, "between" uses both. */
  lo: number;
  hi: number;
  /** Bounds held at this many standard deviations on both sides of the mean, or null when they are free. */
  lock: number | null;
  shade: boolean;
  /** Write the shaded area. */
  value: boolean;
  /** The second scale: standard deviations from the mean. */
  zAxis: boolean;
  /** 0 = 130 to 210 cm, 1 = 110 to 230 cm with room for a taller curve. */
  wide: number;
  /** The crowd picture: "taller than" this many centimeters. */
  cut: 190 | 200 | 210;
}

export type NormalControl = "view" | "flips" | "shape" | "bounds" | "side" | "sds" | "cut";

export const MU = [160, 180] as const;
export const SIGMA = [5, 15] as const;
export const GRID = 0.2;
const LIMITS = [112, 228] as const;

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
/** On the 0.2 cm grid, without float noise (189.6, not 189.60000000000002). */
export const snap = (v: number) => Math.round(v * 5) / 5;

/** The bounds can go nearly to the edges of the picture. */
export const boundRange = (s: NormalState): readonly [number, number] => (s.wide === 1 ? LIMITS : [132, 208]);

// ---------- areas ----------

/** P(X > x) without losing digits in the far tail. */
const upper = (x: number, mu: number, sigma: number) => normalCdf(-(x - mu) / sigma);

export interface Area {
  value: number;
  /** "≈ 68.27%", "= 50%", "under 0.01%". */
  text: string;
}

export function areaOf(s: Pick<NormalState, "mu" | "sigma" | "side" | "lo" | "hi" | "lock">): Area {
  const { mu, sigma, side, lo, hi, lock } = s;
  if (side !== "between") {
    const bound = side === "above" ? lo : hi;
    if (Math.abs(bound - mu) < 1e-9) return { value: 0.5, text: "= 50%" };
    const value = side === "above" ? upper(lo, mu, sigma) : normalCdf((hi - mu) / sigma);
    return { value, text: roundedShare(value) };
  }
  if (lock === null && Math.abs(hi - lo) < 1e-9) return { value: 0, text: "= 0%" };
  // Subtract in the tail that holds both bounds, where the numbers are small and keep their digits.
  const value = lock !== null ? normalCdf(lock) - normalCdf(-lock) : lo > mu ? upper(lo, mu, sigma) - upper(hi, mu, sigma) : normalCdf((hi - mu) / sigma) - normalCdf((lo - mu) / sigma);
  return { value, text: roundedShare(value) };
}

/** "about 1 in 44" for a share under a tenth; null otherwise. */
export function oneIn(v: number): string | null {
  if (v <= 0 || v >= 0.1) return null;
  if (v < 1e-6) return "less than 1 in a million";
  return `about 1 in ${withCommas(Math.round(1 / v))}`;
}
export const withCommas = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");

export const cm = (v: number) => fmt(v).text;

/** "between 160 and 180 cm", "within 1 SD of the mean", "above 190 cm". */
export function regionText(s: NormalState): string {
  if (s.side === "above") return `above ${cm(s.lo)} cm`;
  if (s.side === "below") return `below ${cm(s.hi)} cm`;
  if (s.lock !== null) return `within ${cm(s.lock)} ${s.lock === 1 ? "SD" : "SDs"} of the mean`;
  return `between ${cm(s.lo)} and ${cm(s.hi)} cm`;
}
export const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** "z = 2", "z ≈ 0.3333" */
export function zText(x: number, mu: number, sigma: number): string {
  const z = (x - mu) / sigma;
  return `z ${rel(z)} ${fmt(z).text}`;
}

/** The height of the curve at its top, 1/(σ√(2π)). Always rounded. */
export const peakOf = (sigma: number) => normalPdf(0, 0, sigma);

// ---------- coin flips under the curve ----------

/** P(k heads in n fair flips), as a float for drawing. */
export const flipChance = (n: number, k: number) => Number(choose(n, k)) / 2 ** n;
export const flipSd = (n: number) => Math.sqrt(n) / 2;
/** The biggest distance between a bar and the curve over its middle, as a share of the tallest bar. */
export function gapOf(n: number): number {
  let gap = 0;
  for (let k = 0; k <= n; k++) gap = Math.max(gap, Math.abs(flipChance(n, k) - normalPdf(k, n / 2, flipSd(n))));
  return gap / flipChance(n, n / 2);
}
export const gapText = (n: number) => `about ${fmt(100 * gapOf(n), 2).text}%`;

// ---------- the crowd ----------

/** For the town of the question: how many adults there are for each one taller than `cut`. */
export const crowdSize = (cut: number) => Math.round(1 / upper(cut, 170, 10));

// ---------- state ----------

export function normalize(next: NormalState, prev: NormalState): NormalState {
  const mu = clamp(next.mu, MU[0], MU[1]);
  const sigma = clamp(next.sigma, SIGMA[0], SIGMA[1]);
  let lo = clamp(snap(next.lo), LIMITS[0], LIMITS[1]);
  let hi = clamp(snap(next.hi), LIMITS[0], LIMITS[1]);
  if (next.lock !== null) {
    lo = mu - next.lock * sigma;
    hi = mu + next.lock * sigma;
  } else if (lo > hi) {
    // A bound stops at the other one. The bound that isn't in use just makes way.
    if (next.side === "above") hi = lo;
    else if (next.side === "below") lo = hi;
    else if (next.lo !== prev.lo) lo = hi;
    else hi = lo;
  }
  return { ...next, n: clamp(Math.round(next.n / 10) * 10, 10, 100), mu, sigma, lo, hi, wide: clamp(next.wide, 0, 1) };
}

export function interpolate(from: NormalState, to: NormalState, t: number): NormalState {
  if (from.view !== to.view) return to;
  const lerp = (a: number, b: number) => a + (b - a) * t;
  const tenth = (a: number, b: number) => Math.round(lerp(a, b) * 10) / 10;
  const [mu, sigma] = [tenth(from.mu, to.mu), tenth(from.sigma, to.sigma)];
  const lock = to.lock === null ? null : from.lock === null ? to.lock : Math.round(lerp(from.lock, to.lock) * 100) / 100;
  const free = from.lock === null && from.side === to.side;
  const lo = lock !== null ? mu - lock * sigma : free ? snap(lerp(from.lo, to.lo)) : to.lo;
  const hi = lock !== null ? mu + lock * sigma : free ? snap(lerp(from.hi, to.hi)) : to.hi;
  return { ...to, n: 10 * Math.round(lerp(from.n, to.n) / 10), mu, sigma, lock, lo, hi, wide: lerp(from.wide, to.wide) };
}

export const initialState: NormalState = { view: "curve", n: 100, mu: 170, sigma: 10, side: "above", lo: 190, hi: 200, lock: null, shade: true, value: true, zAxis: true, wide: 1, cut: 190 };
