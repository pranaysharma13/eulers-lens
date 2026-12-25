// Pure math for the mean and median page. No React, so Node can check it.
// Amounts are whole dollars (a $5 grid; animation frames use whole dollars), so every sum is exact.

import { fraction, type Fraction } from "@/lib/math/exact";

export interface MMState {
  /** What each friend has, in dollars. */
  values: readonly number[];
  /** The right end of the line: 220, or 1100 for a very rich friend. */
  axis: number;
  /** 0 = everyone has their own amount, 1 = everyone has the mean (the money pooled and split). */
  share: number;
  showMean: boolean;
  showMedian: boolean;
  /** Each dot's distance from the mean. */
  showDistances: boolean;
}

export type MMControl = "drag" | "share" | "addRemove" | "axis" | "mean" | "median" | "distances" | "presets";

export const SHORT_AXIS = 220;
export const LONG_AXIS = 1100;
export const GRID = 5;
export const MAX_FRIENDS = 12;

export const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const sorted = (xs: readonly number[]) => [...xs].sort((a, b) => a - b);

export function meanOf(values: readonly number[]): Fraction {
  return fraction(sum(values), values.length)!;
}

/** The middle value, or the average of the two middle ones. */
export function medianOf(values: readonly number[]): Fraction {
  const s = sorted(values);
  const n = s.length;
  return n % 2 === 1 ? fraction(s[(n - 1) / 2], 1)! : fraction(s[n / 2 - 1] + s[n / 2], 2)!;
}

/** Is the picture its own mirror image around the median? Then the k-th smallest and k-th largest are equally far from it. */
export function isMirrored(values: readonly number[]): boolean {
  const s = sorted(values);
  return s.every((v, i) => v + s[s.length - 1 - i] === s[0] + s[s.length - 1]);
}

/** "$38", "−$20". Exact values only. */
const money = (t: string) => (t.startsWith("−") ? `−$${t.slice(1)}` : `$${t}`);
/** "= $38", "≈ $38.67". */
export const eqMoney = (f: Fraction) => `${f.terminates || f.den === 1 ? "=" : "≈"} ${money(f.decimal)}`;
export const dollars = (v: number) => (v < 0 ? `−$${-v}` : `$${v}`);

/** The signed distance v − mean, e.g. "−$20", "+$30", "≈ +$8.33". */
export function distanceOf(v: number, values: readonly number[]): Fraction {
  return fraction(v * values.length - sum(values), values.length)!;
}
export function distanceText(f: Fraction): string {
  const t = money(f.decimal);
  return `${f.terminates || f.den === 1 ? "" : "≈ "}${f.num > 0 ? "+" : ""}${t}`;
}

/** The step of a drag: finer on the short line. */
export const dragStep = (s: MMState) => (s.axis > 2 * SHORT_AXIS ? 20 : GRID);

export function normalize(next: MMState, prev: MMState): MMState {
  // Shortening the line pulls dots back onto it; a dot past the end stretches the line instead.
  const shortened = next.axis < prev.axis && next.values === prev.values;
  const far = Math.max(...next.values) > SHORT_AXIS;
  const axis = !shortened && far ? LONG_AXIS : next.axis > SHORT_AXIS ? LONG_AXIS : SHORT_AXIS;
  const same = next.values === prev.values;
  const values = same && !shortened ? next.values : next.values.map((v) => Math.min(axis, Math.max(0, Math.round(v / GRID) * GRID)));
  return { ...next, axis, values, share: Math.min(1, Math.max(0, next.share)) };
}

export function interpolate(from: MMState, to: MMState, t: number): MMState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  return {
    ...to,
    values: from.values.length === to.values.length ? to.values.map((v, i) => Math.round(lerp(from.values[i], v))) : to.values,
    axis: Math.round(lerp(from.axis, to.axis)),
    share: Math.round(lerp(from.share, to.share) * 100) / 100,
  };
}

const nine = (last: number) => [20, 20, 20, 20, 20, 20, 20, 20, 20, last];

export const PRESETS: readonly { id: string; label: string; values: readonly number[] }[] = [
  { id: "five", label: "Five friends", values: [10, 20, 30, 40, 100] },
  { id: "ten", label: "Nine at $20, one at $200", values: nine(200) },
  { id: "three", label: "Three friends", values: [10, 20, 60] },
];

export const initialState: MMState = {
  values: PRESETS[0].values,
  axis: SHORT_AXIS,
  share: 0,
  showMean: true,
  showMedian: true,
  showDistances: false,
};
