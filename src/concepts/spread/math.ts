// Pure math for the spread page. No React, so Node can check it.
// Trips are whole minutes, so sums, variances and standard deviations are exact.

import { fmt } from "@/lib/format";
import { fraction, sqrtOfFraction, type Fraction, type FractionSqrt } from "@/lib/math/exact";

export type Row = "A" | "B";

export interface SpreadState {
  /** Bus A's trips before the shift and stretch, in minutes. */
  a: readonly number[];
  b: readonly number[];
  /** Bus A as drawn: 20 + stretch·(x − 20) + shift. */
  shift: number;
  stretch: number;
  /** The upper row's name: bus C appears for one step. */
  upper: "A" | "C";
  showB: boolean;
  showRange: boolean;
  showDistances: boolean;
  showSquares: boolean;
  /** The square with the average area; its side is the standard deviation. */
  showSd: boolean;
}

export type SpreadControl = "dragA" | "dragB" | "shift" | "stretch" | "count" | "range" | "distances" | "squares" | "sd" | "lower" | "presets";

export const RANGE: [number, number] = [10, 30];
export const PIVOT = 20;
export const MAX_SHIFT = 8;
export const MAX_STRETCH = 5;
export const MAX_TRIPS = 8;

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
/** Float noise from the stretch in animation frames. */
const round2 = (x: number) => Math.round(x * 100) / 100;

/** Bus A's trips as drawn. */
export const shownA = (s: SpreadState): number[] => s.a.map((x) => round2(PIVOT + s.stretch * (x - PIVOT) + s.shift));

/** A number ready to show. `rel` goes with `decimal`; `moving` marks a value read in the middle of an animation. */
export interface Shown {
  value: number;
  text: string;
  decimal: string;
  rel: "=" | "≈";
  full: string;
  moving?: true;
}

interface StatsBase<F extends Shown, R extends Shown> {
  n: number;
  mean: F;
  variance: F;
  sd: R;
  range: number;
  /** The average distance from the mean, ignoring signs. */
  average: F;
}
export type ExactStats = StatsBase<Fraction, FractionSqrt> & { exact: true };
/** Whole minutes give exact statistics. Between them (only while an animation runs) they are rounded and say "≈". */
export type Stats = ExactStats | (StatsBase<Shown, Shown> & { exact: false });

const rangeOf = (xs: readonly number[]) => round2(Math.max(...xs) - Math.min(...xs));

/** For whole minutes only. */
export function exactStats(xs: readonly number[]): ExactStats {
  const n = xs.length;
  const S = xs.reduce((p, x) => p + x, 0);
  const Q = xs.reduce((p, x) => p + x * x, 0);
  // Variance = Q/n − (S/n)² = (nQ − S²)/n².
  const V = n * Q - S * S;
  return {
    n,
    exact: true,
    mean: fraction(S, n)!,
    variance: fraction(V, n * n)!,
    sd: sqrtOfFraction(V, n * n),
    range: rangeOf(xs),
    average: fraction(xs.reduce((p, x) => p + Math.abs(n * x - S), 0), n * n)!,
  };
}

function moving(value: number): Shown {
  const { text } = fmt(value);
  return { value, text: `≈ ${text}`, decimal: text, rel: "≈", full: `≈ ${text}`, moving: true };
}

export function statsOf(xs: readonly number[]): Stats {
  if (xs.every(Number.isInteger)) return exactStats(xs);
  const n = xs.length;
  const { mean, sd } = shape(xs);
  const average = xs.reduce((p, x) => p + Math.abs(x - mean), 0) / n;
  return { n, exact: false, mean: moving(mean), variance: moving(sd * sd), sd: moving(sd), range: rangeOf(xs), average: moving(average) };
}

/** Mean and standard deviation as plain numbers, for drawing (also between whole minutes). */
export function shape(xs: readonly number[]): { mean: number; sd: number } {
  const mean = xs.reduce((p, x) => p + x, 0) / xs.length;
  return { mean, sd: Math.sqrt(xs.reduce((p, x) => p + (x - mean) ** 2, 0) / xs.length) };
}

/** "= 5√2 ≈ 7.071", "= 2", "= 3/2 = 1.5"; "≈ 21.5" while the dots are moving. */
export const eqFull = (f: Shown) => (f.moving ? f.full : `= ${f.full}`);

/** The signed distance x − mean: "−2", "+1/3", "0"; "≈ +1.5" while the dots are moving. */
export function distanceText(x: number, s: Stats): string {
  const d = s.exact ? fraction(x * s.mean.den - s.mean.num, s.mean.den)! : moving(x - s.mean.value);
  const sign = d.value > 0 && d.decimal !== "0" ? "+" : "";
  return s.exact ? `${sign}${d.text}` : `≈ ${sign}${d.decimal}`;
}
/** The area of the square on that distance: "4", "1/9"; "≈ 2.25" while the dots are moving. */
export function areaText(x: number, s: Stats): string {
  return s.exact ? fraction((x * s.mean.den - s.mean.num) ** 2, s.mean.den ** 2)!.text : moving((x - s.mean.value) ** 2).text;
}

export function normalize(next: SpreadState): SpreadState {
  const trips = (xs: readonly number[]) => {
    const t = xs.map((x) => clamp(Math.round(x), RANGE[0], RANGE[1]));
    return t.every((x, i) => x === xs[i]) ? xs : t;
  };
  const a = trips(next.a);
  // The stretch stops where a trip would leave 10 to 30 minutes, and then so does the shift.
  const far = Math.max(...a.map((x) => Math.abs(x - PIVOT)));
  let stretch = clamp(Math.round(next.stretch), 0, MAX_STRETCH);
  while (stretch * far > PIVOT - RANGE[0]) stretch--;
  const drawn = a.map((x) => PIVOT + stretch * (x - PIVOT));
  const shift = clamp(Math.round(next.shift), Math.max(-MAX_SHIFT, RANGE[0] - Math.min(...drawn)), Math.min(MAX_SHIFT, RANGE[1] - Math.max(...drawn)));
  return { ...next, a, b: trips(next.b), stretch, shift: shift === 0 ? 0 : shift };
}

export function interpolate(from: SpreadState, to: SpreadState, t: number): SpreadState {
  const lerp = (x: number, y: number) => round2(x + (y - x) * t);
  const rows = (x: readonly number[], y: readonly number[]) => (x.length === y.length ? y.map((v, i) => lerp(x[i], v)) : y);
  return { ...to, a: rows(from.a, to.a), b: rows(from.b, to.b), shift: lerp(from.shift, to.shift), stretch: lerp(from.stretch, to.stretch) };
}

export const BUS_A = [18, 19, 20, 21, 22] as const;
export const BUS_B = [10, 15, 20, 25, 30] as const;
export const BUS_C = [10, 20, 20, 20, 30] as const;

export const initialState: SpreadState = {
  a: BUS_A,
  b: BUS_B,
  shift: 0,
  stretch: 1,
  upper: "A",
  showB: true,
  showRange: false,
  showDistances: false,
  showSquares: true,
  showSd: true,
};

export const PRESETS: readonly { id: string; label: string; to: Pick<SpreadState, "a" | "b"> }[] = [
  { id: "buses", label: "The two buses", to: { a: BUS_A, b: BUS_B } },
  { id: "one-late", label: "One very late trip", to: { a: [18, 18, 18, 18, 28], b: BUS_B } },
  { id: "two-groups", label: "Two groups", to: { a: [15, 15, 15, 25, 25, 25], b: BUS_B } },
];

// ---------- the picture ----------

export interface View {
  x: [number, number];
  y: [number, number];
}

/** height / width of the picture. */
export const VIEW_RATIO = 0.74;

/** A view that fits the dots and, when drawn, their squares, in a few fixed sizes so it doesn't change on every move. */
export function viewFor(s: SpreadState): View {
  const A = shownA(s);
  const reach = (xs: readonly number[]) => {
    const { mean } = shape(xs);
    return Math.max(...xs.map((x) => Math.abs(x - mean)));
  };
  const rungs = (need: number, ladder: readonly number[]) => ladder.find((r) => r >= need - 1e-9) ?? need;
  if (!s.showB) {
    // One bus on its own: come closer when its trips are close together.
    const spread = Math.max(...A.map((x) => Math.abs(x - PIVOT)));
    const half = rungs(Math.max(spread + 1.6, s.showSquares ? reach(A) + 1.6 : 0), [3.6, 6, 9, 12, 16, 20]);
    const h = 2 * half * VIEW_RATIO;
    return { x: [PIVOT - half, PIVOT + half], y: [-0.28 * h, 0.72 * h] };
  }
  // Two buses: the larger squares on each side, in a few sizes, plus a strip above for bus A's name and SD, and one below
  // for bus B's and the numbers of the line. The strips are fixed shares of the width, because their text doesn't scale.
  const size = (xs: readonly number[]) => (s.showSquares ? rungs(reach(xs), [2.2, 5, 10, 16]) : 2.2);
  const [up, down] = [size(A), size(s.b)];
  const [above, below] = [0.075, 0.14];
  const width = Math.max(24, (up + down) / (VIEW_RATIO - above - below));
  const spare = (width * (VIEW_RATIO - above - below) - up - down) / 2;
  return { x: [PIVOT - width / 2, PIVOT + width / 2], y: [-down - below * width - spare, up + above * width + spare] };
}
