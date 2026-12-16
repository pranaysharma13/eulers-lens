// Pure math for the derivative concept. No imports, so Node can run it directly.

export type FnId = "square" | "cubic" | "sin" | "exp";

export interface FnSpec {
  id: FnId;
  label: string;
  f: (x: number) => number;
  /** Exact derivative. */
  df: (x: number) => number;
  /** TeX for f(x) and f′(x). */
  tex: string;
  dtex: string;
  /** f′(a) written in terms of a, as TeX (for "f′(a) = 2a = 3"). */
  dtexA: string;
  /** f′(a) with a number substituted for a, as TeX. */
  dtexAt: (n: string) => string;
  /** Allowed range for a (P's x-coordinate). */
  aRange: [number, number];
  /** |h| ≤ hMax. */
  hMax: number;
  viewBox: { x: [number, number]; y: [number, number] };
  /** Gridline spacing on the y-axis. */
  yStep: number;
  /** y-range of the f′ trace panel (covers f′ over aRange). */
  traceY: [number, number];
  traceYStep: number;
}

export const FUNCTIONS: Record<FnId, FnSpec> = {
  square: {
    id: "square",
    label: "x²",
    f: (x) => x * x,
    df: (x) => 2 * x,
    tex: "x^2",
    dtex: "2x",
    dtexA: "2a",
    dtexAt: (n) => `2(${n})`,
    aRange: [-1.5, 1.5],
    hMax: 2,
    viewBox: { x: [-3.7, 3.7], y: [-1, 12.8] },
    yStep: 2,
    traceY: [-3.6, 3.6],
    traceYStep: 1,
  },
  cubic: {
    id: "cubic",
    label: "x³ − 3x",
    f: (x) => x * x * x - 3 * x,
    df: (x) => 3 * x * x - 3,
    tex: "x^3 - 3x",
    dtex: "3x^2 - 3",
    dtexA: "3a^2 - 3",
    dtexAt: (n) => `3(${n})^2 - 3`,
    aRange: [-1.75, 1.75],
    hMax: 0.75,
    viewBox: { x: [-2.7, 2.7], y: [-9, 9] },
    yStep: 2,
    traceY: [-3.8, 7],
    traceYStep: 2,
  },
  sin: {
    id: "sin",
    label: "sin x",
    f: Math.sin,
    df: Math.cos,
    tex: "\\sin x",
    dtex: "\\cos x",
    dtexA: "\\cos a",
    dtexAt: (n) => `\\cos(${n})`,
    // Multiples of 0.01 only (not ±π), so a is always shown exactly.
    aRange: [-3.14, 3.14],
    hMax: 2,
    viewBox: { x: [-5.4, 5.4], y: [-1.6, 1.6] },
    yStep: 0.5,
    traceY: [-1.3, 1.3],
    traceYStep: 0.5,
  },
  exp: {
    id: "exp",
    label: "eˣ",
    f: Math.exp,
    df: Math.exp,
    tex: "e^x",
    dtex: "e^x",
    dtexA: "e^a",
    dtexAt: (n) => `e^{${n}}`,
    aRange: [-3, 1],
    hMax: 1.5,
    viewBox: { x: [-4.7, 2.7], y: [-0.6, 12.8] },
    yStep: 2,
    traceY: [-0.4, 3.2],
    traceYStep: 1,
  },
};

export const FN_IDS: readonly FnId[] = ["square", "cubic", "sin", "exp"];

/** Smallest |h|. At h = 0 the secant formula is 0/0, so h snaps to ±H_MIN instead. */
export const H_MIN = 0.001;

export interface DerivState {
  fn: FnId;
  a: number;
  h: number;
  showSecant: boolean;
  showTangent: boolean;
  showTriangle: boolean;
  showTrace: boolean;
  /** Traced interval of the f′ panel; derived by normalize(). */
  traceLo: number;
  traceHi: number;
}

/** Controls a guided step can enable. */
export type DerivControl = "function" | "point" | "h" | "secant" | "tangent" | "triangle" | "trace";

/** Key fields: everything except the trace bounds, which normalize() derives. */
export type DerivKey = Exclude<keyof DerivState, "traceLo" | "traceHi">;

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** Round to a multiple of `step`, without float noise (e.g. 0.01 → 1.23, not 1.2300000001). */
export function roundTo(x: number, step: number): number {
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  return Number((Math.round(x / step) * step).toFixed(decimals));
}

/** Snap a dragged x to 0.01 and keep it in the function's a-range. */
export function snapA(fn: FnId, x: number): number {
  const [lo, hi] = FUNCTIONS[fn].aRange;
  return clamp(roundTo(x, 0.01), lo, hi);
}

export function secantSlope(fn: FnId, a: number, h: number): number {
  const { f } = FUNCTIONS[fn];
  return (f(a + h) - f(a)) / h;
}

export function normalize(next: DerivState, prev: DerivState): DerivState {
  const spec = FUNCTIONS[next.fn];
  const a = clamp(next.a, spec.aRange[0], spec.aRange[1]);
  let h = clamp(next.h, -spec.hMax, spec.hMax);
  if (Math.abs(h) < H_MIN) {
    // Keep the sign h had before, so the secant doesn't flip sides.
    const sign = Math.sign(prev.h) || Math.sign(h) || 1;
    h = sign * H_MIN;
  }
  let traceLo = next.traceLo;
  let traceHi = next.traceHi;
  const reset = !next.showTrace || next.fn !== prev.fn || (next.showTrace && !prev.showTrace);
  if (reset) {
    traceLo = a;
    traceHi = a;
  } else {
    traceLo = Math.min(traceLo, a);
    traceHi = Math.max(traceHi, a);
  }
  return { ...next, a, h, traceLo, traceHi };
}

export function interpolate(from: DerivState, to: DerivState, t: number): DerivState {
  const spec = FUNCTIONS[to.fn];
  const a = clamp(from.a + (to.a - from.a) * t, spec.aRange[0], spec.aRange[1]);
  // Geometric when the sign is unchanged, so the approach to 0.001 is visible
  // instead of happening in the last frame. Linear otherwise.
  const sameSign = from.h !== 0 && Math.sign(from.h) === Math.sign(to.h);
  const hRaw = sameSign ? from.h * (to.h / from.h) ** t : from.h + (to.h - from.h) * t;
  const h = clamp(hRaw, -spec.hMax, spec.hMax);
  const tracing = to.showTrace && from.showTrace && from.fn === to.fn;
  return {
    ...to, // discrete fields take the target value immediately
    a,
    h,
    traceLo: tracing ? Math.min(from.traceLo, a) : to.traceLo,
    traceHi: tracing ? Math.max(from.traceHi, a) : to.traceHi,
  };
}
