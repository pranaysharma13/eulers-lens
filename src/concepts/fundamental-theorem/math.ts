// Pure math for the fundamental-theorem concept. f and its antiderivative F come from the
// shared catalog (src/lib/math/functions.ts); ranges stay here.

import { CATALOG, type RealFunction } from "@/lib/math/functions";

export type FtcFnId = "square" | "squareMinusOne" | "sin" | "exp";

export interface FtcFn extends RealFunction {
  /** Range for both the start a and the moving end x (with a ≤ x). */
  range: [number, number];
  /** x-range shared by both panels, and the top panel's y-range. */
  viewX: [number, number];
  viewY: [number, number];
  xStep: number;
  yStep: number;
}

export const FTC_FUNCTIONS: Record<FtcFnId, FtcFn> = {
  // viewX ends past range[1] + DX_RANGE[1], and viewY tops sit above the largest f on
  // [range[0], range[1] + DX_RANGE[1]], so the strip [x, x + Δx] always fits in the top panel.
  square: { ...CATALOG.square, range: [-2, 2.2], viewX: [-2.6, 2.8], viewY: [-0.9, 7.8], xStep: 1, yStep: 1 },
  squareMinusOne: { ...CATALOG.squareMinusOne, range: [-2, 2.2], viewX: [-2.6, 2.8], viewY: [-1.6, 6.8], xStep: 1, yStep: 1 },
  sin: { ...CATALOG.sin, range: [-3.14, 6.28], viewX: [-3.8, 7], viewY: [-1.6, 1.6], xStep: 1, yStep: 0.5 },
  exp: { ...CATALOG.exp, range: [-2, 1.5], viewX: [-2.6, 2.1], viewY: [-0.9, 7.9], xStep: 1, yStep: 1 },
};

export const FTC_FN_IDS: readonly FtcFnId[] = ["square", "squareMinusOne", "sin", "exp"];

/** Strip width: Δx ≥ 0.001, never 0; at most 0.5 so the strip stays inside both panels. */
export const DX_RANGE: [number, number] = [0.001, 0.5];

/** Step for the central-difference estimate of A′(x). */
export const SLOPE_H = 0.001;

/**
 * Numerical slope of A at x: the central difference (A(x + h) − A(x − h)) / 2h. It is an estimate
 * (error about h²·f″/6), computed from A itself rather than from f, so it shows A′(x) ≈ f(x) independently.
 */
export function slopeOfA(fn: FtcFnId, a: number, x: number, h = SLOPE_H): number {
  return (accum(fn, a, x + h) - accum(fn, a, x - h)) / (2 * h);
}

export interface FtcState {
  fn: FtcFnId;
  /** Fixed start of the area. */
  a: number;
  /** Moving end (a ≤ x). */
  x: number;
  /** Strip width Δx. */
  dx: number;
  showStrip: boolean;
  showTangent: boolean;
  showTrace: boolean;
  /** The lower panel shows the whole stack F + C, with the curve for this C picked out. */
  showStack: boolean;
  C: number;
  /** Traced interval of A in the lower panel; derived by normalize(). */
  traceLo: number;
  traceHi: number;
}

export type FtcKey = Exclude<keyof FtcState, "traceLo" | "traceHi">;
export type FtcControl = "function" | "x" | "a" | "dx" | "strip" | "tangent" | "trace" | "stack";

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function roundTo(x: number, step: number): number {
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  const r = Number((Math.round(x / step) * step).toFixed(decimals));
  return r === 0 ? 0 : r;
}

/** A(x) = ∫ₐˣ f(t) dt = F(x) − F(a), exactly from the antiderivative. */
export function accum(fn: FtcFnId, a: number, x: number): number {
  const { F } = FTC_FUNCTIONS[fn];
  return F(x) - F(a);
}

/** The constants C that can be picked, and the faint curves of the stack. */
export const C_RANGE: [number, number] = [-2, 2];
export const C_STEP = 0.5;
export const STACK: readonly number[] = [-3, -2, -1, 0, 1, 2, 3];
/** On x², the picked curve should go through this point: −1/3 + C = 2/3. */
export const MARK: readonly [number, number] = [-1, 2 / 3];

/** ΔA = A(x + Δx) − A(x): the exact area of the strip [x, x + Δx]. */
export const deltaA = (fn: FtcFnId, a: number, x: number, dx: number) => accum(fn, a, x + dx) - accum(fn, a, x);

/** A dragged value: snapped to 0.01 and kept in range. */
export function snapIn(fn: FtcFnId, v: number, lo?: number): number {
  const [rlo, rhi] = FTC_FUNCTIONS[fn].range;
  return clamp(roundTo(v, 0.01), lo ?? rlo, rhi);
}

/** y-range of the lower panel: A over [a, end of range + largest Δx], padded, always including 0. */
export function accumViewY(fn: FtcFnId, a: number): [number, number] {
  const hi = FTC_FUNCTIONS[fn].range[1] + DX_RANGE[1];
  let lo = 0;
  let top = 0;
  for (let i = 0; i <= 200; i++) {
    const v = accum(fn, a, a + ((hi - a) * i) / 200);
    lo = Math.min(lo, v);
    top = Math.max(top, v);
  }
  const span = Math.max(top - lo, 1);
  return [lo - 0.12 * span, top + 0.12 * span];
}

/** y-range of the lower panel with the stack: every F + C that can be picked, over the function's range, and the area A. */
export function stackViewY(fn: FtcFnId, a: number): [number, number] {
  const { F, range } = FTC_FUNCTIONS[fn];
  const ys = Array.from({ length: 201 }, (_, i) => F(range[0] + ((range[1] - range[0]) * i) / 200));
  const lo = Math.min(...ys) + Math.min(C_RANGE[0], -F(a));
  const hi = Math.max(...ys) + Math.max(C_RANGE[1], -F(a));
  return [lo - 0.08 * (hi - lo), hi + 0.08 * (hi - lo)];
}

export function normalize(next: FtcState, prev: FtcState): FtcState {
  const [lo, hi] = FTC_FUNCTIONS[next.fn].range;
  const a = clamp(next.a, lo, hi);
  const x = clamp(next.x, a, hi);
  const dx = clamp(next.dx, DX_RANGE[0], DX_RANGE[1]);
  const reset = !next.showTrace || !prev.showTrace || next.fn !== prev.fn || a !== prev.a;
  const traceLo = reset ? x : Math.min(next.traceLo, x);
  const traceHi = reset ? x : Math.max(next.traceHi, x);
  return { ...next, a, x, dx, C: clamp(next.C, C_RANGE[0], C_RANGE[1]), traceLo, traceHi };
}

/** x and a linear; Δx geometric (the approach to 0.001 stays visible); the trace widens. */
export function interpolate(from: FtcState, to: FtcState, t: number): FtcState {
  const same = from.fn === to.fn;
  const a = same ? from.a + (to.a - from.a) * t : to.a;
  const x = Math.max(a, same ? from.x + (to.x - from.x) * t : to.x);
  const dx = from.dx * (to.dx / from.dx) ** t;
  const tracing = same && from.showTrace && to.showTrace && from.a === to.a;
  return {
    ...to,
    a,
    x,
    dx,
    C: from.C + (to.C - from.C) * t,
    traceLo: tracing ? Math.min(from.traceLo, x) : to.traceLo,
    traceHi: tracing ? Math.max(from.traceHi, x) : to.traceHi,
  };
}
