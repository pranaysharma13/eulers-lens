// Pure math for the functions concept. 2x + 1, x², √x and 1/x come from the shared catalog;
// the circle x² + y² = 4 is a relation, not a function, so it lives here.

import { exactSqrt, fraction, scaledTex, scaledText, toScaled } from "@/lib/math/exact";
import { CATALOG, inDomain, type RealFunction } from "@/lib/math/functions";
import { fmt, texNum } from "@/lib/format";

export type FnChoice = "linear" | "square" | "sqrt" | "reciprocal" | "circle";

export interface FnState {
  fn: FnChoice;
  /** The input, on a 0.05 grid in [−X_LIMIT, X_LIMIT]. */
  x: number;
  /** Trace dots sit at every multiple of 0.5 in [traceLo, traceHi] where the rule has an output. */
  traceLo: number;
  traceHi: number;
  showTrace: boolean;
  showGraph: boolean;
  showVLine: boolean;
  /** x² only: also marks −x, the other input with the same output. */
  showTwin: boolean;
}

export type FnControl = "fn" | "x" | "trace" | "graph" | "vline";

export const X_LIMIT = 4;
export const X_STEP = 0.05;
export const DOT_STEP = 0.5;
/** Circle radius: x² + y² = R² with R = 2. */
export const R = 2;

export interface Choice {
  id: FnChoice;
  label: string;
  /** TeX of the rule, e.g. "f(x) = 2x + 1" or "x^2 + y^2 = 4". */
  ruleTex: string;
  /** null for the circle (a relation, not a function). */
  fn: RealFunction | null;
  viewBox: { x: [number, number]; y: [number, number] };
  yStep: number;
  /** Intervals of x where the curve is drawn (never outside the domain, never across x = 0 for 1/x). */
  pieces: [number, number][];
}

const VX: [number, number] = [-4.6, 4.6];

export const CHOICES: Record<FnChoice, Choice> = {
  linear: { id: "linear", label: "f(x) = 2x + 1", ruleTex: `f(x) = ${CATALOG.linear.tex}`, fn: CATALOG.linear, viewBox: { x: VX, y: [-8, 10] }, yStep: 2, pieces: [VX] },
  square: { id: "square", label: "f(x) = x²", ruleTex: `f(x) = ${CATALOG.square.tex}`, fn: CATALOG.square, viewBox: { x: VX, y: [-2, 17] }, yStep: 2, pieces: [VX] },
  sqrt: { id: "sqrt", label: "f(x) = √x", ruleTex: `f(x) = ${CATALOG.sqrt.tex}`, fn: CATALOG.sqrt, viewBox: { x: VX, y: [-1.5, 3] }, yStep: 0.5, pieces: [[0, VX[1]]] },
  // |1/x| ≤ 5 on the plane, so each branch is drawn for 0.2 ≤ |x| (it leaves the view there).
  reciprocal: { id: "reciprocal", label: "f(x) = 1/x", ruleTex: `f(x) = ${CATALOG.reciprocal.tex}`, fn: CATALOG.reciprocal, viewBox: { x: VX, y: [-5, 5] }, yStep: 1, pieces: [[VX[0], -0.19], [0.19, VX[1]]] },
  circle: { id: "circle", label: "Circle x² + y² = 4 (not a function)", ruleTex: "x^2 + y^2 = 4", fn: null, viewBox: { x: VX, y: [-3.5, 3.5] }, yStep: 1, pieces: [] },
};

export const CHOICE_IDS: readonly FnChoice[] = ["linear", "square", "sqrt", "reciprocal", "circle"];

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function roundTo(x: number, step: number): number {
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  const r = Number((Math.round(x / step) * step).toFixed(decimals));
  return r === 0 ? 0 : r;
}

export const snapX = (x: number) => roundTo(clamp(x, -X_LIMIT, X_LIMIT), X_STEP);

/** All outputs the rule gives for x: none, one, or (circle) two. */
export function outputsOf(fn: FnChoice, x: number): number[] {
  const c = CHOICES[fn];
  if (c.fn) return inDomain(c.fn, x) ? [c.fn.f(x)] : [];
  const y2 = R * R - x * x;
  if (Math.abs(x) > R) return [];
  if (Math.abs(x) === R) return [0];
  const y = Math.sqrt(y2);
  return [y, -y];
}

export type Output =
  | { kind: "none"; reason: string }
  | {
      kind: "one" | "two";
      /** The output (for "two", the positive one; the other is its negative). */
      value: number;
      /** The whole working, e.g. "2 \\cdot 3 + 1 = 7" or "\\sqrt{2} \\approx 1.414". */
      tex: string;
      /** The result only, starting with its exact form: "7", "\\sqrt{2} \\approx 1.414", "\\pm\\sqrt{3} \\approx \\pm 1.732". */
      result: string;
      /** Plain text of result: "7", "√2 ≈ 1.414", "±√3 ≈ ±1.732". */
      text: string;
    };

/** TeX for x substituted into a formula: negatives in parentheses. */
const sub = (x: number) => (x < 0 ? `(${texNum(x)})` : texNum(x));
const minus = (s: string) => s.replace(/−/g, "-");
const plain = (s: string) => s.replace(/-/g, "−");

/**
 * The exact output. x is on the 0.05 grid, so x = X/100 with X a whole number, and every output here
 * is an exact decimal, a fraction or a surd (with a ≈ decimal when it does not terminate).
 */
export function outputOf(fn: FnChoice, x: number): Output {
  const X = toScaled(x);
  if (X === null) return { kind: "none", reason: "off the input grid" };
  switch (fn) {
    case "linear": {
      const t = scaledTex(2 * X + 100, 2);
      return { kind: "one", value: 2 * x + 1, tex: `2 \\cdot ${sub(x)} + 1 = ${t}`, result: t, text: scaledText(2 * X + 100, 2) };
    }
    case "square": {
      const t = scaledTex(X * X, 4);
      return { kind: "one", value: x * x, tex: `${sub(x)}^2 = ${t}`, result: t, text: scaledText(X * X, 4) };
    }
    case "sqrt": {
      if (X < 0) return { kind: "none", reason: "√x needs x ≥ 0: no real number squared gives a negative." };
      const r = exactSqrt(X, 1);
      if (r.exact) return { kind: "one", value: r.value, tex: `${r.radicalTex} = ${r.simplifiedTex}`, result: `${r.simplifiedTex}`, text: `${r.simplified}` };
      const d = fmt(r.value).text;
      const form = r.simplifiedTex ?? r.radicalTex;
      const formText = r.simplified ?? r.radical;
      const result = `${form} \\approx ${minus(d)}`;
      return { kind: "one", value: r.value, tex: r.simplifiedTex ? `${r.radicalTex} = ${result}` : result, result, text: `${formText} ≈ ${d}` };
    }
    case "reciprocal": {
      if (X === 0) return { kind: "none", reason: "1/x needs x ≠ 0: you can't divide by zero." };
      const f = fraction(1, x);
      if (!f) return { kind: "none", reason: "off the input grid" };
      const head = `\\frac{1}{${sub(x)}}`;
      // When the input is a whole number, 1/x is already the reduced fraction: don't write it twice.
      const whole = X % 100 === 0;
      const result = f.fullTex;
      const tex = whole && f.den !== 1 ? result : `${head} = ${result}`;
      return { kind: "one", value: f.value, tex, result, text: f.full };
    }
    case "circle": {
      // y² = 4 − x² = (40000 − X²)/10⁴
      const n = R * R * 10000 - X * X;
      if (n < 0) return { kind: "none", reason: "No point of the circle has this x, because |x| > 2." };
      const head = `y = \\pm\\sqrt{4 - ${sub(x)}^2}`;
      if (n === 0) return { kind: "one", value: 0, tex: `${head} = 0`, result: "0", text: "0" };
      const r = exactSqrt(n, 2);
      if (r.exact) {
        const result = `\\pm ${r.simplifiedTex}`;
        return { kind: "two", value: r.value, tex: `${head} = \\pm${r.radicalTex} = ${result}`, result, text: `±${r.simplified}` };
      }
      const d = fmt(r.value).text;
      const form = r.simplifiedTex ?? r.radicalTex;
      const formText = r.simplified ?? r.radical;
      const result = `\\pm ${form} \\approx \\pm ${minus(d)}`;
      const mid = r.simplifiedTex ? `\\pm${r.radicalTex} = ` : "";
      return { kind: "two", value: r.value, tex: `${head} = ${mid}${result}`, result, text: `±${formText} ≈ ±${plain(d)}` };
    }
  }
}

/** x values of the trace dots: multiples of 0.5 in [lo, hi] (the caller drops inputs with no output). */
export function dotXs(lo: number, hi: number): number[] {
  const out: number[] = [];
  for (let k = Math.ceil(lo / DOT_STEP - 1e-9); k * DOT_STEP <= hi + 1e-9; k++) out.push(k * DOT_STEP === 0 ? 0 : k * DOT_STEP);
  return out;
}

export function normalize(next: FnState): FnState {
  const x = snapX(next.x);
  let lo = snapX(next.traceLo);
  let hi = snapX(next.traceHi);
  if (lo > hi) [lo, hi] = [hi, lo];
  // While tracing, the traced range always includes the current input (moving x leaves dots behind).
  if (next.showTrace) {
    lo = Math.min(lo, x);
    hi = Math.max(hi, x);
  }
  return { ...next, x, traceLo: lo, traceHi: hi };
}

/** x and the trace bounds move on the 0.05 grid, so every in-between input is shown exactly. */
export function interpolate(from: FnState, to: FnState, t: number): FnState {
  const r = (v: number) => roundTo(v, X_STEP);
  const lerp = (a: number, b: number) => a + (b - a) * t;
  return { ...to, x: r(lerp(from.x, to.x)), traceLo: r(lerp(from.traceLo, to.traceLo)), traceHi: r(lerp(from.traceHi, to.traceHi)) };
}
