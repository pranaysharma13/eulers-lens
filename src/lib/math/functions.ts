// Shared catalog of real functions with exact f, f′ and an antiderivative F.
// Pure, no imports, so Node can run it directly. Concepts keep their own view ranges.

export type FnId = "square" | "squareMinusOne" | "cubic" | "sin" | "exp" | "linear" | "sqrt" | "reciprocal";

export interface RealFunction {
  id: FnId;
  /** Plain-text label, e.g. "x² − 1". */
  label: string;
  f: (x: number) => number;
  /** Exact derivative f′. */
  df: (x: number) => number;
  /** An antiderivative: F′ = f. */
  F: (x: number) => number;
  /** TeX for f(x), f′(x) and F(x). */
  tex: string;
  dtex: string;
  Ftex: string;
  /** Where f is defined (and f, f′, F may be used). Omitted: every real x. */
  domain?: (x: number) => boolean;
}

export const CATALOG: Record<FnId, RealFunction> = {
  square: {
    id: "square",
    label: "x²",
    f: (x) => x * x,
    df: (x) => 2 * x,
    F: (x) => (x * x * x) / 3,
    tex: "x^2",
    dtex: "2x",
    Ftex: "\\frac{x^3}{3}",
  },
  squareMinusOne: {
    id: "squareMinusOne",
    label: "x² − 1",
    f: (x) => x * x - 1,
    df: (x) => 2 * x,
    F: (x) => (x * x * x) / 3 - x,
    tex: "x^2 - 1",
    dtex: "2x",
    Ftex: "\\frac{x^3}{3} - x",
  },
  cubic: {
    id: "cubic",
    label: "x³ − 3x",
    f: (x) => x * x * x - 3 * x,
    df: (x) => 3 * x * x - 3,
    F: (x) => (x * x * x * x) / 4 - (3 * x * x) / 2,
    tex: "x^3 - 3x",
    dtex: "3x^2 - 3",
    Ftex: "\\frac{x^4}{4} - \\frac{3x^2}{2}",
  },
  sin: {
    id: "sin",
    label: "sin x",
    f: Math.sin,
    df: Math.cos,
    F: (x) => -Math.cos(x),
    tex: "\\sin x",
    dtex: "\\cos x",
    Ftex: "-\\cos x",
  },
  exp: {
    id: "exp",
    label: "eˣ",
    f: Math.exp,
    df: Math.exp,
    F: Math.exp,
    tex: "e^x",
    dtex: "e^x",
    Ftex: "e^x",
  },
  linear: {
    id: "linear",
    label: "2x + 1",
    f: (x) => 2 * x + 1,
    df: () => 2,
    F: (x) => x * x + x,
    tex: "2x + 1",
    dtex: "2",
    Ftex: "x^2 + x",
  },
  sqrt: {
    id: "sqrt",
    label: "√x",
    f: Math.sqrt,
    // f′ exists for x > 0 only (at x = 0 the tangent is vertical).
    df: (x) => 1 / (2 * Math.sqrt(x)),
    F: (x) => (2 / 3) * x * Math.sqrt(x),
    tex: "\\sqrt{x}",
    dtex: "\\frac{1}{2\\sqrt{x}}",
    Ftex: "\\frac{2}{3}x^{3/2}",
    domain: (x) => x >= 0,
  },
  reciprocal: {
    id: "reciprocal",
    label: "1/x",
    f: (x) => 1 / x,
    df: (x) => -1 / (x * x),
    // An antiderivative on each side of 0 (never integrate across x = 0).
    F: (x) => Math.log(Math.abs(x)),
    tex: "\\frac{1}{x}",
    dtex: "-\\frac{1}{x^2}",
    Ftex: "\\ln|x|",
    domain: (x) => x !== 0,
  },
};

/** True when x is in f's domain (every x when the function has no domain rule). */
export function inDomain(fn: RealFunction, x: number): boolean {
  return Number.isFinite(x) && (fn.domain ? fn.domain(x) : true);
}

/** Exact signed integral of f over [a, b], from the antiderivative: F(b) − F(a). */
export function integral(id: FnId, a: number, b: number): number {
  const { F } = CATALOG[id];
  return F(b) - F(a);
}

/**
 * Splits [a, b] into pieces where f keeps one sign (for shading signed area).
 * Roots are located by sampling and bisection; this is for drawing only, the
 * numbers shown always come from F.
 */
export function signPieces(f: (x: number) => number, a: number, b: number, samples = 400): { lo: number; hi: number; sign: 1 | -1 }[] {
  if (!(b > a)) return [];
  const xs: number[] = [a];
  let prevX = a;
  let prevY = f(a);
  for (let i = 1; i <= samples; i++) {
    const x = a + ((b - a) * i) / samples;
    const y = f(x);
    if ((prevY < 0 && y > 0) || (prevY > 0 && y < 0)) {
      let lo = prevX;
      let hi = x;
      for (let k = 0; k < 60; k++) {
        const mid = (lo + hi) / 2;
        const ym = f(mid);
        if ((prevY < 0 && ym < 0) || (prevY > 0 && ym > 0)) lo = mid;
        else hi = mid;
      }
      xs.push((lo + hi) / 2);
    }
    if (y !== 0) {
      prevX = x;
      prevY = y;
    }
  }
  xs.push(b);
  const pieces: { lo: number; hi: number; sign: 1 | -1 }[] = [];
  for (let i = 0; i + 1 < xs.length; i++) {
    const lo = xs[i];
    const hi = xs[i + 1];
    if (hi - lo <= 0) continue;
    pieces.push({ lo, hi, sign: f((lo + hi) / 2) < 0 ? -1 : 1 });
  }
  return pieces;
}
