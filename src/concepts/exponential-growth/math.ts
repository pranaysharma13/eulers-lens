// Pure math for the exponential growth page. No React, so Node can check it.
//
// The start is 0.01, 1 or 100 and the factor is a whole number of hundredths, so every value after a whole number of steps is an
// exact fraction. It is worked out with whole numbers (BigInt) and shown with "=" only when the text is the exact value.

import type { StepKeyframe } from "@/lib/concepts/types";
import { fraction, fractionBig, scaledText } from "@/lib/math/exact";

export type View = "bars" | "chain" | "half";
export type Unit = "days" | "years" | "steps";

export interface GrowthState {
  view: View;
  start: number;
  factor: number;
  /** Steps taken so far. Only an animation stops between two whole numbers; the next bar is then on its way up. */
  n: number;
  /** The first step that has a bar. It moves below 0 when the picture goes backward. */
  lo: number;
  /** The steps in view. */
  from: number;
  to: number;
  /** What the straight line adds at each step; 0 for no line. */
  line: number;
  /** The value at the top of the picture; 0 lets it follow the tallest bar in round jumps. */
  top: number;
  /** A dashed line at this height; 0 for none. */
  goal: number;
  /** Draw the smooth curve through the bars. */
  curve: boolean;
  unit: Unit;
  /** Dollars and cents. */
  money: boolean;
  /** Doublings in the first and in the second group. */
  split: number;
  rest: number;
  /** The factor tried for half a step, and whether it is exactly √2. */
  half: number;
  root: boolean;
}

export type GrowthControl = "n" | "lo" | "groups" | "half" | "rate" | "start" | "factor" | "line";

export const MAX_STEPS = 30;
export const FACTORS = [0.1, 4] as const;
export const FACTOR_STEP = 0.05;
export const PRESETS: readonly { factor: number; label: string }[] = [
  { factor: 0.5, label: "1/2" },
  { factor: 1.05, label: "1.05" },
  { factor: 1.1, label: "1.1" },
  { factor: 2, label: "2" },
  { factor: 3, label: "3" },
];
export const STARTS = [0.01, 1, 100] as const;
export const LINES = [0, 1, 10, 1000] as const;
/** The story's yearly rates, in percent. */
export const RATES = [4, 8] as const;
export const HALF = [1.3, 1.5] as const;

const B0 = BigInt(0);
const B10 = BigInt(10);
const B100 = BigInt(100);
const pow10 = (k: number) => B10 ** BigInt(k);

/** Whole steps only: a step that is still running doesn't count. */
export const stepsDone = (s: Pick<GrowthState, "n">) => Math.floor(s.n + 1e-9);
export const firstShown = (s: Pick<GrowthState, "lo">) => Math.ceil(s.lo - 1e-9);
export const hundredths = (v: number) => Math.round(v * 100);

export interface Big {
  num: bigint;
  den: bigint;
}

/** start · factorⁿ for a whole n, exactly. */
export function valueAt({ start, factor }: Pick<GrowthState, "start" | "factor">, n: number): Big {
  const s = BigInt(hundredths(start));
  const f = BigInt(hundredths(factor));
  const k = BigInt(Math.abs(n));
  return n >= 0 ? { num: s * f ** k, den: B100 * B100 ** k } : { num: s * B100 ** k, den: B100 * f ** k };
}
/** What the straight line has added after n steps. It starts at 0. */
export const lineAt = ({ line }: Pick<GrowthState, "line">, n: number): Big => ({ num: BigInt(line * n), den: BigInt(1) });
export const toNumber = (v: Big) => fractionBig(v.num, v.den).value;
/** −1, 0 or 1: is a smaller than, equal to or bigger than b? */
export const compareBig = (a: Big, b: Big) => {
  const d = a.num * b.den - b.num * a.den;
  return d < B0 ? -1 : d > B0 ? 1 : 0;
};

/** "1342177.28" → "1,342,177.28". Four digits stay as they are, as in the text: "1000". */
export function group(text: string): string {
  const [int, frac] = text.split(".");
  return (int.length > 4 ? int.replace(/\B(?=(\d{3})+$)/g, ",") : int) + (frac ? `.${frac}` : "");
}

const SUPERS: Record<string, string> = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
/** 12 → "¹²", −3 → "⁻³" */
export const sup = (n: number) => [...String(n)].map((c) => SUPERS[c]).join("");

export interface Amount {
  text: string;
  /** "=" only when the text is the exact value. */
  rel: "=" | "≈";
}

/** A positive number as text: every digit when it is short, else 4 digits, and as "1.153 × 10²⁰" when it is very large or small. */
export function amount({ num, den }: Big): Amount {
  if (num === B0) return { text: "0", rel: "=" };
  const scaled = num * pow10(4);
  if (scaled % den === B0 && scaled / den < pow10(12)) return { text: group(scaledText(Number(scaled / den), 4)), rel: "=" };
  const v = toNumber({ num, den });
  if (v >= 0.001 && v < 999_950) {
    const f = fractionBig(num, den);
    return { text: group(f.decimal), rel: f.rel };
  }
  // The exponent e with 10^e ≤ value < 10^(e + 1), then the first four digits.
  let e = Math.floor(Math.log10(v));
  const digits = (at: number) => (at <= 3 ? { n: num * pow10(3 - at), d: den } : { n: num, d: den * pow10(at - 3) });
  while (digits(e).n < pow10(3) * digits(e).d) e--;
  while (digits(e).n >= pow10(4) * digits(e).d) e++;
  const { n, d } = digits(e);
  let m = (n + d / BigInt(2)) / d;
  const exact = m * d === n;
  if (m === pow10(4)) {
    m = pow10(3);
    e++;
  }
  return { text: `${scaledText(Number(m), 3)} × 10${sup(e)}`, rel: exact ? "=" : "≈" };
}

/** Dollars, to the cent: "$20,971.52", "$21,000". */
export function money(cents: bigint): string {
  const c = Number(cents % B100);
  return `$${group(String(cents / B100))}${c ? `.${String(c).padStart(2, "0")}` : ""}`;
}
export const centsOf = (v: Big) => (v.num * B100) / v.den;

/** The value of one bar as text, in dollars when the picture is about money. */
export function valueText(s: GrowthState, n: number): Amount {
  const v = valueAt(s, n);
  return s.money ? { text: money(centsOf(v)), rel: "=" } : amount(v);
}
export const lineText = (s: GrowthState, n: number) => (s.money ? money(centsOf(lineAt(s, n))) : group(String(s.line * n)));

/** 2ⁿ as a whole number or a fraction: "8", "1/8". */
export const powerOfTwo = (n: number) => (n >= 0 ? String(2 ** n) : `1/${2 ** -n}`);

export const decimal = (v: number) => scaledText(Math.round(v * 1000), 3);

/** "1 × 1.05³⁰": the start and the factor with its exponent. */
export const product = (s: GrowthState, n: number) => `${decimal(s.start)} × ${decimal(s.factor)}${sup(n)}`;

export interface Pace {
  word: "doubles" | "halves";
  /** Steps, on the smooth curve. */
  steps: number;
  rel: "=" | "≈";
}
/** How long the smooth curve takes to double, or to halve. null when nothing changes. */
export function pace(factor: number): Pace | null {
  const h = hundredths(factor);
  if (h === 100) return null;
  // The only factors on a grid of hundredths that are whole powers of 2, or roots of them: 1/4, 1/2, 2 and 4.
  const exact: Record<number, number> = { 25: 0.5, 50: 1, 200: 1, 400: 0.5 };
  return { word: h > 100 ? "doubles" : "halves", steps: exact[h] ?? Math.abs(Math.log(2) / Math.log(h / 100)), rel: exact[h] ? "=" : "≈" };
}

/** The first whole step at which the value is at least twice the start (factor above 1). */
export function firstDouble(factor: number): number {
  const f = BigInt(hundredths(factor));
  for (let n = 1; ; n++) if (f ** BigInt(n) >= BigInt(2) * B100 ** BigInt(n)) return n;
}

/** The smallest of 1, 2, 5, 10, 20, 50, … (or 0.1, 0.05, …) that is at least v. */
export function roundUp(v: number): Big {
  let e = Math.floor(Math.log10(v)) - 1;
  for (;;) {
    for (const m of [1, 2, 5]) if (m * 10 ** e >= v * (1 - 1e-12)) return e >= 0 ? { num: BigInt(m) * pow10(e), den: BigInt(1) } : { num: BigInt(m), den: pow10(-e) };
    e++;
  }
}

/** The value at the top of the picture. */
export function topOf(s: GrowthState): Big {
  if (s.top > 0) return { num: BigInt(hundredths(s.top)), den: B100 };
  const n = stepsDone(s);
  return roundUp(Math.max(s.start, toNumber(valueAt(s, n)), s.line * n));
}

/** g · g for the factor tried for half a step. */
export const squareOfHalf = (s: Pick<GrowthState, "half">) => {
  const k = Math.round(s.half * 1000);
  return fraction(k * k, 1_000_000)!;
};
export const halfText = (s: Pick<GrowthState, "half" | "root">) => (s.root ? "√2" : decimal(s.half));

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v)) + 0;

export function normalize(next: GrowthState): GrowthState {
  return {
    ...next,
    factor: hundredths(clamp(next.factor, FACTORS[0], FACTORS[1])) / 100,
    n: clamp(next.n, 0, MAX_STEPS),
    half: next.root ? Math.SQRT2 : Math.round(clamp(next.half, HALF[0], HALF[1]) * 1000) / 1000,
  };
}

export function interpolate(from: GrowthState, to: GrowthState, t: number): GrowthState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  // √2 is reached only at the very end; on the way there the factor is an ordinary decimal.
  return normalize({ ...to, n: lerp(from.n, to.n), lo: lerp(from.lo, to.lo), half: lerp(from.half, to.half), root: from.root && to.root });
}

/** 1.5 is too much for half a step. The right factor is √2. */
export const FIND_HALF: readonly StepKeyframe<GrowthState>[] = [
  { to: { half: 1.5, root: false }, durationMs: 0, holdMs: 1200 },
  { to: { half: Math.SQRT2, root: true }, durationMs: 2600 },
];

export const initialState: GrowthState = {
  view: "bars",
  start: 1,
  factor: 1.5,
  n: 10,
  lo: 0,
  from: 0,
  to: MAX_STEPS,
  line: 0,
  top: 0,
  goal: 0,
  curve: true,
  unit: "steps",
  money: false,
  split: 3,
  rest: 4,
  half: 1.5,
  root: false,
};
