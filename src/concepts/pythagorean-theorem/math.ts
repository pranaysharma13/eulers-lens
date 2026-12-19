// Pure math for the Pythagorean theorem page. No React, so Node can check it.
//
// Legs a and b are whole numbers of hundredths (the sliders use a 0.5 grid; animation frames use 0.01),
// and the angle C is a whole number of degrees. c² = a² + b² − 2ab·cos C is computed from integers
// whenever cos C is rational (C = 60°, 90°, 120°), so those values are exact.

import { exactSqrt, exactTrig, scaledTex, scaledText, toScaled, type ExactSqrt } from "@/lib/math/exact";

export type Vec = [number, number];
export type PyMode = "triangle" | "proof" | "distance";

export interface PyState {
  mode: PyMode;
  /** Legs, on the 0.5 grid in [0.5, 12]. */
  a: number;
  b: number;
  /** The angle between the legs, whole degrees in [30, 150]. 90 = a right triangle. */
  C: number;
  /** Proof arrangement: 0 = four triangles around a tilted square, 1 = slid into the corners. */
  t: number;
  /** Distance mode: two points on the 0.5 grid. */
  p: Vec;
  q: Vec;
  showSquares: boolean;
  /** Unit squares inside each square whose side is a whole number. */
  showUnits: boolean;
}

export type PyControl = "mode" | "a" | "b" | "C" | "t" | "squares" | "units" | "dragP" | "dragQ";

export const LEG_RANGE: [number, number] = [0.5, 12];
export const LEG_STEP = 0.5;
export const C_RANGE: [number, number] = [30, 150];
export const PT_RANGE: [number, number] = [-6, 6];
export const DIST_VIEW = { x: [-7, 7] as [number, number], y: [-7, 7] as [number, number] };

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function roundTo(x: number, step: number): number {
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  const r = Number((Math.round(x / step) * step).toFixed(decimals));
  return r === 0 ? 0 : r;
}

export function hund(x: number): number {
  const n = toScaled(x, 2);
  if (n === null) throw new Error("pythagorean-theorem: value off the 0.01 grid");
  return n;
}

/** 4 significant figures, Unicode minus, never exponent notation (the values here are ≥ 0.01). */
export function decimal4(x: number): string {
  if (Math.abs(x) < 1e-12) return "0";
  return String(Number(x.toPrecision(4))).replace("-", "−");
}

/** A length shown exactly: "5", "√13 ≈ 3.606", "2√2 ≈ 2.828", "√0.5 ≈ 0.7071". */
export function lengthText(r: ExactSqrt): { text: string; tex: string; exact: boolean } {
  if (r.exact) return { text: r.simplified!, tex: r.simplifiedTex!, exact: true };
  const head = r.simplified ?? r.radical;
  const headTex = r.simplifiedTex ?? r.radicalTex;
  const d = decimal4(r.value);
  return { text: `${head} ≈ ${d}`, tex: `${headTex} \\approx ${d.replace("−", "-")}`, exact: false };
}

export interface Hypotenuse {
  /** c² as text/TeX: exact ("25", "13", "25 − 12√2 ≈ 8.029") or ≈ a decimal. */
  c2Text: string;
  c2Tex: string;
  c2Value: number;
  /** True when c² is shown as an exact number (C = 60°, 90° or 120°). */
  c2Exact: boolean;
  c: { text: string; tex: string; exact: boolean; value: number };
  /** a² + b², exact. */
  sumText: string;
  sumValue: number;
  /** How c² compares with a² + b²: by the sign of cos C, which is exact for whole degrees. */
  compare: "<" | "=" | ">";
  /** cos C: exact text when C is a multiple of 30° or 45°, else ≈ a decimal. */
  cosText: string;
  cosTex: string;
}

/** c² = a² + b² − 2ab·cos C. */
export function hypotenuse(a: number, b: number, C: number): Hypotenuse {
  const A = hund(a);
  const B = hund(b);
  const sumN = A * A + B * B; // a² + b² in units of 10^−4
  const abN = A * B; // ab in units of 10^−4
  const sumText = scaledText(sumN, 4);
  const compare = C < 90 ? "<" : C > 90 ? ">" : "=";
  const trig = exactTrig(C);
  const cosVal = Math.cos((C * Math.PI) / 180);
  const cosText = trig ? trig.cos.text : `≈ ${decimal4(cosVal)}`;
  const cosTex = trig ? trig.cos.tex : `\\approx ${decimal4(cosVal).replace("−", "-")}`;

  // Rational cos C: 0 at 90°, ±1/2 at 60° and 120°. Then c² = (A² + B² − 2AB·cos C)/10^4 is exact.
  const rationalTwoCos: Record<number, number> = { 60: 1, 90: 0, 120: -1 };
  if (C in rationalTwoCos) {
    const N = sumN - rationalTwoCos[C] * abN;
    const c = exactSqrt(N, 2);
    const lt = lengthText(c);
    return {
      c2Text: scaledText(N, 4),
      c2Tex: scaledTex(N, 4),
      c2Value: N / 1e4,
      c2Exact: true,
      c: { ...lt, value: c.value },
      sumText,
      sumValue: sumN / 1e4,
      compare,
      cosText,
      cosTex,
    };
  }

  const c2 = sumN / 1e4 - 2 * a * b * cosVal;
  const c = Math.sqrt(c2);
  // At 30°, 45°, 135° and 150°, 2·cos C = ∓√3 or ∓√2, so c² = a² + b² ∓ ab·√r exactly.
  const surd: Record<number, [number, "−" | "+"]> = { 30: [3, "−"], 45: [2, "−"], 135: [2, "+"], 150: [3, "+"] };
  let c2Text = `≈ ${decimal4(c2)}`;
  let c2Tex = `\\approx ${decimal4(c2)}`;
  if (C in surd) {
    const [r, sign] = surd[C];
    const abText = abN === 10000 ? "" : scaledText(abN, 4);
    const abTex = abN === 10000 ? "" : scaledTex(abN, 4);
    c2Text = `${sumText} ${sign} ${abText}√${r} ≈ ${decimal4(c2)}`;
    c2Tex = `${scaledTex(sumN, 4)} ${sign === "−" ? "-" : "+"} ${abTex}\\sqrt{${r}} \\approx ${decimal4(c2)}`;
  }
  const d = decimal4(c);
  return {
    c2Text,
    c2Tex,
    c2Value: c2,
    c2Exact: false,
    c: { text: `≈ ${d}`, tex: `\\approx ${d}`, exact: false, value: c },
    sumText,
    sumValue: sumN / 1e4,
    compare,
    cosText,
    cosTex,
  };
}

/** Distance between two points on the 0.01 grid, exactly: √(Δx² + Δy²). */
export function distance(p: Vec, q: Vec) {
  const DX = hund(q[0]) - hund(p[0]);
  const DY = hund(q[1]) - hund(p[1]);
  const N = DX * DX + DY * DY;
  const r = exactSqrt(N, 2);
  return {
    dx: DX / 100,
    dy: DY / 100,
    dx2Text: scaledText(DX * DX, 4),
    dy2Text: scaledText(DY * DY, 4),
    sumText: scaledText(N, 4),
    sumN: N,
    d: { ...lengthText(r), value: r.value },
  };
}

// ---------- geometry ----------

/** Triangle with C at the origin, leg a along the positive x-axis, leg b at angle C. */
export function triangle(a: number, b: number, C: number): { O: Vec; B: Vec; A: Vec } {
  const rad = (C * Math.PI) / 180;
  // At 90° use exact coordinates, so the picture has no float wobble.
  const A: Vec = C === 90 ? [0, b] : [b * Math.cos(rad), b * Math.sin(rad)];
  return { O: [0, 0], B: [a, 0], A };
}

const add = (u: Vec, v: Vec): Vec => [u[0] + v[0], u[1] + v[1]];
const sub = (u: Vec, v: Vec): Vec => [u[0] - v[0], u[1] - v[1]];

/**
 * The squares on the three sides, drawn outward. O → B → A is counterclockwise, so the outside of
 * each directed edge is on its right: the edge vector rotated by −90°, (x, y) → (y, −x).
 */
export function squares(a: number, b: number, C: number): { onA: Vec[]; onB: Vec[]; onC: Vec[] } {
  const { O, B, A } = triangle(a, b, C);
  const out = (P: Vec, Q: Vec): Vec[] => {
    const e = sub(Q, P);
    const n: Vec = [e[1], -e[0]];
    return [P, Q, add(Q, n), add(P, n)];
  };
  return { onA: out(O, B), onB: out(A, O), onC: out(B, A) };
}

/** The four triangles of the rearrangement proof in the (a + b) square, slid by t ∈ [0, 1]. */
export function proofTriangles(a: number, b: number, t: number): Vec[][] {
  const s = a + b;
  const T1: Vec[] = [[0, 0], [a, 0], [0, b]];
  const T2: Vec[] = [[a, 0], [s, 0], [s, a]];
  const T3: Vec[] = [[s, a], [s, s], [s - a, s]];
  const T4: Vec[] = [[s - a, s], [0, s], [0, b]];
  // Pure translations: T1 stays, T2 moves up by b, T3 moves by (−b, −a), T4 moves right by a.
  const shift = (T: Vec[], d: Vec) => T.map((P) => add(P, [d[0] * t, d[1] * t]));
  return [T1, shift(T2, [0, b]), shift(T3, [-b, -a]), shift(T4, [a, 0])];
}

/** The tilted square left uncovered at t = 0 (side c). */
export function proofInnerSquare(a: number, b: number): Vec[] {
  const s = a + b;
  return [[a, 0], [s, a], [s - a, s], [0, b]];
}

// ---------- state rules ----------

export function snapPoint([x, y]: Vec): Vec {
  return [roundTo(clamp(x, PT_RANGE[0], PT_RANGE[1]), 0.5), roundTo(clamp(y, PT_RANGE[0], PT_RANGE[1]), 0.5)];
}

export function normalize(next: PyState): PyState {
  const leg = (v: number) => roundTo(clamp(v, LEG_RANGE[0], LEG_RANGE[1]), LEG_STEP);
  return {
    ...next,
    a: leg(next.a),
    b: leg(next.b),
    C: Math.round(clamp(next.C, C_RANGE[0], C_RANGE[1])),
    t: roundTo(clamp(next.t, 0, 1), 0.01),
    p: snapPoint(next.p),
    q: snapPoint(next.q),
  };
}

/** Frames stay on exact grids: legs and points on 0.01, C on whole degrees, t on 0.01. */
export function interpolate(from: PyState, to: PyState, t: number): PyState {
  const lerp = (x: number, y: number) => x + (y - x) * t;
  const r = (v: number) => roundTo(v, 0.01);
  const lv = (u: Vec, v: Vec): Vec => [r(lerp(u[0], v[0])), r(lerp(u[1], v[1]))];
  return {
    ...to,
    a: r(lerp(from.a, to.a)),
    b: r(lerp(from.b, to.b)),
    C: Math.round(lerp(from.C, to.C)),
    t: r(lerp(from.t, to.t)),
    p: lv(from.p, to.p),
    q: lv(from.q, to.q),
  };
}

/** Is x a whole number of units (on the 0.01 grid)? */
export const isWhole = (x: number) => hund(x) % 100 === 0;
