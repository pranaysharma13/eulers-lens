// Pure math for the quadratics page: y = a(x − h)² + k. No React, so Node can check it.
//
// a, h and k are whole numbers of hundredths (the controls use 0.25 and 0.5 grids; animation frames
// use 0.01), so every value below is computed from integers and shown exactly when it is exact.

import { fraction, gcd, scaledTex, scaledText, simplifySqrt, toScaled, type Fraction } from "@/lib/math/exact";

export interface QuadState {
  a: number;
  h: number;
  k: number;
  showRoots: boolean;
  showAxis: boolean;
  showStandard: boolean;
  showFormula: boolean;
  /** Two points at equal distance d on either side of the axis (the symmetry pair). */
  showPair: boolean;
  d: number;
}

export type QuadControl = "a" | "h" | "k" | "vertex" | "roots" | "axis" | "standard" | "formula" | "pair" | "dragPair";

export const A_RANGE: [number, number] = [-3, 3];
export const A_STEP = 0.25;
export const HK_RANGE: [number, number] = [-5, 5];
export const HK_STEP = 0.5;
export const D_RANGE: [number, number] = [0.5, 5];
export const VIEW = { x: [-7, 7] as [number, number], y: [-6.5, 6.5] as [number, number] };

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function roundTo(x: number, step: number): number {
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  const r = Number((Math.round(x / step) * step).toFixed(decimals));
  return r === 0 ? 0 : r;
}

/** Hundredths as an integer (the state is always on the 0.01 grid). */
export function hund(x: number): number {
  const n = toScaled(x, 2);
  if (n === null) throw new Error("quadratics: value off the 0.01 grid");
  return n;
}

export const f = (s: Pick<QuadState, "a" | "h" | "k">, x: number) => s.a * (x - s.h) ** 2 + s.k;

/** An exact decimal n / 10^digits, as text and TeX. */
const num = (n: number, digits: number) => ({ text: scaledText(n, digits), tex: scaledTex(n, digits), value: n / 10 ** digits });

/** Standard form ax² + bx + c: b = −2ah, c = ah² + k. Discriminant D = b² − 4ac = −4ak. All exact. */
export function standardForm(s: Pick<QuadState, "a" | "h" | "k">) {
  const A = hund(s.a);
  const H = hund(s.h);
  const K = hund(s.k);
  return {
    a: num(A, 2),
    b: num(-2 * A * H, 4),
    c: num(A * H * H + K * 10000, 6),
    D: num(-4 * A * K, 4),
  };
}

/** The sign of D = −4ak: which case we are in. */
export function rootCount(s: Pick<QuadState, "a" | "k">): 0 | 1 | 2 {
  const AK = hund(s.a) * hund(s.k);
  return AK < 0 ? 2 : AK === 0 ? 1 : 0;
}

export interface Roots {
  count: 0 | 1 | 2;
  /** Exact roots, smaller first (count 2 or 1). For a surd they are approximate floats. */
  values: number[];
  /** True when the roots are rational (shown exactly). */
  rational: boolean;
  /** "1 ± 2", "1 ± √2", "±√2/2" (count 2); "2" (count 1). */
  pmText: string;
  pmTex: string;
  /** Each root as text, exact ("−1", "3", "2/3 ≈ 0.6667") or "1 + √2 ≈ 2.414". */
  each: { text: string; tex: string }[];
  /** √(−k/a) written exactly: "2", "√2", "√2/2", "3√2/2" (count 2 only). */
  offsetText: string;
  offsetTex: string;
}

/**
 * Roots of a(x − h)² + k = 0: (x − h)² = −k/a, so x = h ± √(−k/a) when −k/a > 0.
 * −k/a = p/q in lowest terms, √(p/q) = √(pq)/q = (s/q)√m with pq = s²m and m square-free.
 */
export function roots(s: Pick<QuadState, "a" | "h" | "k">): Roots {
  const A = hund(s.a);
  const H = hund(s.h);
  const K = hund(s.k);
  const count = rootCount(s);
  const hText = scaledText(H, 2);
  const hTex = scaledTex(H, 2);
  if (count === 0) return { count, values: [], rational: true, pmText: "", pmTex: "", each: [], offsetText: "", offsetTex: "" };
  if (count === 1) return { count, values: [H / 100], rational: true, pmText: hText, pmTex: hTex, each: [{ text: hText, tex: hTex }], offsetText: "0", offsetTex: "0" };

  // −k/a = −K/A (the hundredths cancel). Reduce to p/q with p, q > 0.
  let p = -K;
  let q = A;
  if (q < 0) {
    p = -p;
    q = -q;
  }
  const g = gcd(p, q);
  p /= g;
  q /= g;
  const { k: sOut, m } = simplifySqrt(p * q);
  // offset = (sOut / q)·√m, with sOut/q reduced.
  const g2 = gcd(sOut, q);
  const on = sOut / g2;
  const od = q / g2;
  const offsetValue = (on / od) * Math.sqrt(m);

  if (m === 1) {
    // Rational roots h ± on/od = (H·od ∓ 100·on) / (100·od).
    const lo = fraction(H * od - 100 * on, 100 * od)!;
    const hi = fraction(H * od + 100 * on, 100 * od)!;
    const off = fraction(on, od)!;
    const offText = off.text;
    const offTex = off.tex;
    const pm = H === 0 ? { text: `±${offText}`, tex: `\\pm ${offTex}` } : { text: `${hText} ± ${offText}`, tex: `${hTex} \\pm ${offTex}` };
    return {
      count,
      values: [lo.value, hi.value],
      rational: true,
      pmText: pm.text,
      pmTex: pm.tex,
      each: [lo, hi].map((r: Fraction) => ({ text: r.full, tex: r.fullTex })),
      offsetText: offText,
      offsetTex: offTex,
    };
  }

  // Irrational: (on/od)√m.
  const coefText = on === 1 ? "" : String(on);
  const offText = `${coefText}√${m}${od === 1 ? "" : `/${od}`}`;
  const offTex = od === 1 ? `${coefText}\\sqrt{${m}}` : `\\frac{${coefText}\\sqrt{${m}}}{${od}}`;
  const pm = H === 0 ? { text: `±${offText}`, tex: `\\pm ${offTex}` } : { text: `${hText} ± ${offText}`, tex: `${hTex} \\pm ${offTex}` };
  const lo = H / 100 - offsetValue;
  const hi = H / 100 + offsetValue;
  const dec = (x: number) => decimal4(x);
  const one = (sign: "−" | "+", v: number) => {
    const head = H === 0 ? (sign === "−" ? `−${offText}` : offText) : `${hText} ${sign} ${offText}`;
    const headTex = H === 0 ? (sign === "−" ? `-${offTex}` : offTex) : `${hTex} ${sign === "−" ? "-" : "+"} ${offTex}`;
    return { text: `${head} ≈ ${dec(v)}`, tex: `${headTex} \\approx ${dec(v).replace("−", "-")}` };
  };
  return {
    count,
    values: [lo, hi],
    rational: false,
    pmText: pm.text,
    pmTex: pm.tex,
    each: [one("−", lo), one("+", hi)],
    offsetText: offText,
    offsetTex: offTex,
  };
}

/** 4 significant figures, Unicode minus, never exponent notation (values here are far from tiny). */
export function decimal4(x: number): string {
  if (Math.abs(x) < 1e-12) return "0";
  return String(Number(x.toPrecision(4))).replace("-", "−");
}

/** "y = 2(x − 1)² − 4", "y = −(x + 2)²", "y = 0.5x² + 1" as text and TeX. */
export function vertexForm(s: Pick<QuadState, "a" | "h" | "k">): { text: string; tex: string } {
  const A = hund(s.a);
  const H = hund(s.h);
  const K = hund(s.k);
  const aAbs = scaledText(Math.abs(A), 2);
  const aPart = A === 100 ? "" : A === -100 ? "−" : `${A < 0 ? "−" : ""}${aAbs}`;
  const aTex = A === 100 ? "" : A === -100 ? "-" : `${A < 0 ? "-" : ""}${aAbs}`;
  const sq = H === 0 ? "x²" : `(x ${H > 0 ? "−" : "+"} ${scaledText(Math.abs(H), 2)})²`;
  const sqTex = H === 0 ? "x^2" : `(x ${H > 0 ? "-" : "+"} ${scaledTex(Math.abs(H), 2)})^2`;
  const kPart = K === 0 ? "" : ` ${K > 0 ? "+" : "−"} ${scaledText(Math.abs(K), 2)}`;
  const kTex = K === 0 ? "" : ` ${K > 0 ? "+" : "-"} ${scaledTex(Math.abs(K), 2)}`;
  return { text: `y = ${aPart}${sq}${kPart}`, tex: `y = ${aTex}${sqTex}${kTex}` };
}

/** "y = x² − 2x − 3" (terms with a zero coefficient left out). */
export function standardText(s: Pick<QuadState, "a" | "h" | "k">): { text: string; tex: string } {
  const sf = standardForm(s);
  const A = hund(s.a);
  const B = -2 * A * hund(s.h); // 10^4
  const C = A * hund(s.h) ** 2 + hund(s.k) * 10000; // 10^6
  const absText = (n: number, d: number) => scaledText(Math.abs(n), d);
  const absTex = (n: number, d: number) => scaledTex(Math.abs(n), d);
  let text = `y = ${A === 100 ? "" : A === -100 ? "−" : sf.a.text}x²`;
  let tex = `y = ${A === 100 ? "" : A === -100 ? "-" : sf.a.tex}x^2`;
  if (B !== 0) {
    const one = Math.abs(B) === 10000;
    text += ` ${B > 0 ? "+" : "−"} ${one ? "" : absText(B, 4)}x`;
    tex += ` ${B > 0 ? "+" : "-"} ${one ? "" : absTex(B, 4)}x`;
  }
  if (C !== 0) {
    text += ` ${C > 0 ? "+" : "−"} ${absText(C, 6)}`;
    tex += ` ${C > 0 ? "+" : "-"} ${absTex(C, 6)}`;
  }
  return { text, tex };
}

/** a skips 0: moving onto 0 continues past it, in the direction the value was moving. */
function snapA(next: number, prev: number): number {
  const r = roundTo(clamp(next, A_RANGE[0], A_RANGE[1]), A_STEP);
  if (r !== 0) return r;
  return prev > 0 ? -A_STEP : A_STEP;
}

export function normalize(next: QuadState, prev: QuadState): QuadState {
  const hk = (v: number) => roundTo(clamp(v, HK_RANGE[0], HK_RANGE[1]), HK_STEP);
  return {
    ...next,
    a: snapA(next.a, prev.a),
    h: hk(next.h),
    k: hk(next.k),
    d: roundTo(clamp(next.d, D_RANGE[0], D_RANGE[1]), HK_STEP),
  };
}

/** Frames stay on the 0.01 grid (so every shown value is exact), and a jumps over 0. */
export function interpolate(from: QuadState, to: QuadState, t: number): QuadState {
  const lerp = (x: number, y: number) => roundTo(x + (y - x) * t, 0.01);
  let a = lerp(from.a, to.a);
  if (a === 0) a = t < 0.5 ? Math.sign(from.a) * 0.01 : Math.sign(to.a) * 0.01;
  return { ...to, a, h: lerp(from.h, to.h), k: lerp(from.k, to.k), d: lerp(from.d, to.d) };
}
