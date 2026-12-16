// Shared catalog of real functions with exact f, f′ and an antiderivative F.
// Pure, no imports, so Node can run it directly. Concepts keep their own view ranges.

export type FnId = "square" | "squareMinusOne" | "cubic" | "sin" | "exp";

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
};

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
