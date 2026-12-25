// Pure math for the Fourier series page. No React, so Node can check it.
//
// Every target wave repeats after 2π and is a sum of sine waves b₁ sin x + b₂ sin 2x + …; b_k is the "amount" of sin kx.
// Amounts have exact forms such as 4/(3π). Their decimals, and every value of a sum with π in it, are always marked "≈".

import { fmt } from "@/lib/format";
import { gcd } from "@/lib/math/exact";

/** sum: the first n waves of a target. hand: six bars set by hand. average: multiply by sin kx and average. */
export type View = "sum" | "hand" | "average";
export type Target = "square" | "sawtooth" | "triangle" | "mystery" | "sine";

export interface FourierState {
  view: View;
  target: Target;
  /** How many sine waves are added. A part like 1.4 means that wave 2 is still growing (0.4 of its size). */
  n: number;
  /** 0: two and a half jumps. 1: close up at one jump (or at the top of the triangle). */
  zoom: number;
  /** The test wave sin kx. */
  k: number;
  /** The amounts of sin x to sin 6x, set by hand, on a grid of 0.1. */
  bars: readonly number[];
  /** Height of the graph when the bars are set by hand: up to 2 or up to 9. */
  reach: 2 | 9;
  /** The line at x = π/2. */
  middle: boolean;
}

export type FourierControl = "view" | "target" | "n" | "zoom" | "k" | "bars" | "reach";

export const N_MAX = 50;
export const K_MAX = 12;
export const HAND = 6;
export const BAR_MAX = 1.5;
const PI = Math.PI;
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
/** An amount on its grid of 0.1. */
export const snapBar = (v: number) => {
  const r = Math.round(clamp(v, -BAR_MAX, BAR_MAX) * 10) / 10;
  return r === 0 ? 0 : r;
};

// ---------- targets ----------

export const TARGET_NAMES: Record<Target, string> = { square: "square wave", sawtooth: "sawtooth wave", triangle: "triangle wave", mystery: "mystery wave", sine: "sin 3x" };
/** The two sine waves inside the mystery wave. */
export const MYSTERY: readonly number[] = [0, 1, 0, 0, -0.5, 0];
export const hasJump = (t: Target) => t === "square" || t === "sawtooth";

/** An exact amount or average: the value and how to write it. */
export interface Exact {
  value: number;
  /** "4/(3π)", "−8/(9π²)", "0", "0.5" */
  text: string;
  /** "= 4/(3π) ≈ 0.4244", "= 0" */
  full: string;
  /** "≈ 0.4244", "= 0" */
  short: string;
}

function exact(value: number, text: string, plain: boolean): Exact {
  if (plain) return { value, text, full: `= ${text}`, short: `= ${text}` };
  const d = `≈ ${fmt(value).text}`;
  return { value, text, full: `= ${text} ${d}`, short: d };
}

/** ± top / (bottom · π^power), reduced. */
function overPi(sign: 1 | -1, top: number, bottom: number, power: 1 | 2): Exact {
  const g = gcd(top, bottom);
  const [a, b] = [top / g, bottom / g];
  const pi = power === 1 ? "π" : "π²";
  return exact((sign * a) / (b * PI ** power), `${sign < 0 ? "−" : ""}${a}/${b === 1 ? pi : `(${b}${pi})`}`, false);
}

/** The amount of sin kx in a target; `share` = 1/2 gives the average of target · sin kx instead. */
function amountOf(t: Target, k: number, share: 1 | 0.5): Exact {
  const odd = k % 2 === 1;
  const zero = exact(0, "0", true);
  switch (t) {
    case "square":
      return odd ? overPi(1, 4 * share, k, 1) : zero;
    case "sawtooth":
      return overPi(1, 2 * share, k, 1);
    case "triangle":
      return odd ? overPi(((k - 1) / 2) % 2 === 1 ? -1 : 1, 8 * share, k * k, 2) : zero;
    case "mystery":
    case "sine": {
      const v = share * (t === "sine" ? (k === 3 ? 1 : 0) : (MYSTERY[k - 1] ?? 0));
      return exact(v, fmt(v).text, true);
    }
  }
}
export const amount = (t: Target, k: number) => amountOf(t, k, 1);
/** The average of target · sin kx over one period: half the amount, because sin² averages 1/2. */
export const average = (t: Target, k: number) => amountOf(t, k, 0.5);

const mod = (x: number) => ((x % (2 * PI)) + 2 * PI) % (2 * PI);
/** The target itself. At a jump: the value just after it (the pictures never read a value there). */
export function targetAt(t: Target, x: number): number {
  const m = mod(x);
  switch (t) {
    case "square":
      return m < PI ? 1 : -1;
    case "sawtooth":
      return 1 - m / PI;
    case "triangle":
      return m < PI / 2 ? (2 * m) / PI : m < 1.5 * PI ? 2 - (2 * m) / PI : (2 * m) / PI - 4;
    case "sine":
      return Math.sin(3 * x);
    case "mystery":
      return handSum(MYSTERY)(x);
  }
}

// ---------- sums ----------

/** The number k of the j-th wave that a target really uses: 1, 3, 5, … or 1, 2, 3, … */
export const waveNumber = (t: Target, j: number) => (t === "sawtooth" ? j : 2 * j - 1);
/** The amounts drawn for n waves, the last one in part when n isn't whole. */
export function amountsUsed(t: Target, n: number): { k: number; b: number }[] {
  return Array.from({ length: Math.ceil(n - 1e-9) }, (_, i) => {
    const k = waveNumber(t, i + 1);
    return { k, b: amount(t, k).value * Math.min(1, n - i) };
  });
}
export function sumOf(t: Target, n: number): (x: number) => number {
  const used = amountsUsed(t, n);
  return (x) => {
    let s = 0;
    for (const { k, b } of used) s += b * Math.sin(k * x);
    return s;
  };
}
export const handSum = (bars: readonly number[]) => (x: number) => bars.reduce((s, b, i) => (b === 0 ? s : s + b * Math.sin((i + 1) * x)), 0);

export const isWhole = (n: number) => Math.abs(n - Math.round(n)) < 1e-9;
/** Where the sum of n waves is highest: the first bump after the jump, or the top of the triangle. */
export function peakAt(t: Target, n: number): number {
  if (t === "square") return PI / (2 * n);
  if (t === "sawtooth") return PI / (n + 1);
  return PI / 2;
}
export const peak = (t: Target, n: number) => sumOf(t, n)(peakAt(t, n));
/** (2/π) ∫₀^π sin u / u du: the height that the first bump settles at beside a jump from −1 to 1. */
export const BUMP_LIMIT = 1.1789797444721675;

/** The highest point as a share of the jump from −1 to 1: "≈ 8.991%". */
export const overshootText = (t: Target, n: number) => `≈ ${fmt(((peak(t, n) - 1) / 2) * 100).text}%`;

/** 1 − 1/3 + 1/5 − … with n terms. */
export const oddSeries = (n: number) => Array.from({ length: n }, (_, j) => (j % 2 ? -1 : 1) / (2 * j + 1)).reduce((a, b) => a + b, 0);

/** The hand-made sum at x = π/2, where sin x, sin 3x and sin 5x are 1, −1 and 1 and the others are 0. */
export const handMiddle = (bars: readonly number[]) => Math.round((bars[0] - bars[2] + bars[4]) * 10) / 10;
/** The largest height the hand-made sum reaches (drawing only). */
export function handHeight(bars: readonly number[]): number {
  const f = handSum(bars);
  let m = 0;
  for (let i = 0; i <= 240; i++) m = Math.max(m, Math.abs(f((2 * PI * i) / 240)));
  return m;
}
export const matchesMystery = (bars: readonly number[]) => MYSTERY.every((b, i) => Math.abs(b - bars[i]) < 1e-9);

// ---------- text ----------

/** "≈ 1.18" for a value that contains π. */
export const about = (x: number) => `≈ ${fmt(x).text}`;
export const sinName = (k: number) => `sin ${k === 1 ? "" : k}x`;
export const waves = (n: number) => `${n} sine ${n === 1 ? "wave" : "waves"}`;
/** "0.5", "≈ 0.4632" while a bar is moving. */
export const num = (x: number) => {
  const f = fmt(x);
  return f.approx ? `≈ ${f.text}` : f.text;
};

// ---------- state ----------

export function normalize(next: FourierState): FourierState {
  // The mystery wave would show its own answer when it is added up, and sin 3x is one wave already.
  const target = (next.view === "sum" && (next.target === "mystery" || next.target === "sine")) || (next.view === "hand" && next.target === "sine") ? "square" : next.target;
  return { ...next, target, n: clamp(next.n, 1, N_MAX), k: clamp(next.k, 1, K_MAX), zoom: clamp(next.zoom, 0, 1), bars: next.bars.map((b) => clamp(b, -BAR_MAX, BAR_MAX)) };
}

export function interpolate(from: FourierState, to: FourierState, t: number): FourierState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  // One more wave grows in slowly. Many more arrive one by one, so the picture always shows whole waves.
  const n = Math.abs(to.n - from.n) <= 1 ? lerp(from.n, to.n) : Math.round(lerp(from.n, to.n));
  return { ...to, n, k: Math.round(lerp(from.k, to.k)), zoom: lerp(from.zoom, to.zoom), bars: to.bars.map((b, i) => lerp(from.bars[i], b)) };
}

export const initialState: FourierState = { view: "sum", target: "square", n: 3, zoom: 0, k: 1, bars: [1, 0, 0, 0, 0, 0], reach: 2, middle: false };
