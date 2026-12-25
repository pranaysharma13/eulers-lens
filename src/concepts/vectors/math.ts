// Pure math for the vectors concept. 2D helpers come from src/lib/math/linear2d.ts.

import { exactSqrt, toScaled, type ExactSqrt } from "@/lib/math/exact";
import { add, cross, dot, isParallel, norm, scale, solve2x2, type Vec } from "@/lib/math/linear2d";

export type { Vec } from "@/lib/math/linear2d";

export interface VectorsState {
  u: Vec;
  v: Vec;
  /** Scalar for c·u. */
  c: number;
  /** Coefficients of the combination s·u + t·v. */
  s: number;
  t: number;
  target: Vec;
  /** Draws v even when the sum, the combination and the span are off. */
  showV: boolean;
  showComponents: boolean;
  showScaled: boolean;
  showSum: boolean;
  showCombo: boolean;
  showSpan: boolean;
  snap: boolean;
}

export type VectorsControl =
  | "dragU"
  | "dragV"
  | "dragTarget"
  | "c"
  | "s"
  | "t"
  | "solve"
  | "components"
  | "scaled"
  | "sum"
  | "combo"
  | "span"
  | "snap";

/** u, v and the target stay in [−VEC_LIMIT, VEC_LIMIT]². */
export const VEC_LIMIT = 4;
export const C_RANGE: [number, number] = [-3, 3];
export const ST_RANGE: [number, number] = [-5, 5];

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function roundTo(x: number, step: number): number {
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  const r = Number((Math.round(x / step) * step).toFixed(decimals));
  return r === 0 ? 0 : r;
}

export const gridStep = (snap: boolean) => (snap ? 0.5 : 0.01);

export function snapVec([x, y]: Vec, snap: boolean): Vec {
  const st = gridStep(snap);
  return [roundTo(clamp(x, -VEC_LIMIT, VEC_LIMIT), st), roundTo(clamp(y, -VEC_LIMIT, VEC_LIMIT), st)];
}

/** |w| = √(x² + y²), exact when the components are hundredths (they always are here). */
export function lengthOf([x, y]: Vec): ExactSqrt {
  const X = toScaled(x);
  const Y = toScaled(y);
  if (X === null || Y === null) {
    const value = norm([x, y]);
    return { value, exact: false, radical: "", simplified: null, radicalTex: "", simplifiedTex: null };
  }
  return exactSqrt(X * X + Y * Y, 2);
}

/** v is on the picture whenever something drawn uses it. */
export const vShown = (s: VectorsState) => s.showV || s.showSum || s.showCombo || s.showSpan;

export const combo = (s: VectorsState): Vec => add(scale(s.s, s.u), scale(s.t, s.v));

/** Is u, v and T exactly (to float noise) a combination? Uses a relative tolerance. */
export function reaches(s: VectorsState): boolean {
  const p = combo(s);
  const err = Math.hypot(p[0] - s.target[0], p[1] - s.target[1]);
  const size = Math.max(1, norm(s.target), Math.abs(s.s) * norm(s.u) + Math.abs(s.t) * norm(s.v));
  return err <= 1e-9 * size;
}

export type Solution =
  /** u, v not parallel: the unique (s, t), with Cramer's numerators and denominator. */
  | { kind: "unique"; s: number; t: number; detUV: number; detTV: number; detUT: number }
  /** u ∥ v (not both zero) and T on their line: infinitely many (s, t). */
  | { kind: "line-on"; dir: Vec }
  /** u ∥ v (not both zero) and T off their line: no (s, t). */
  | { kind: "line-off"; dir: Vec }
  /** u = v = 0: only the origin is reachable. */
  | { kind: "origin"; reachable: boolean };

/**
 * Solves s·u + t·v = T. Not parallel (cross(u, v) ≠ 0): Cramer's rule via solve2x2, with
 * s = det[T v] / det[u v] and t = det[u T] / det[u v]. Parallel: the span is a line (or the origin).
 */
export function solve(st: Pick<VectorsState, "u" | "v" | "target">): Solution {
  const { u, v, target } = st;
  const m = { a: u[0], b: v[0], c: u[1], d: v[1] };
  const sol = isParallel(u, v) ? null : solve2x2(m, target);
  if (sol) {
    return { kind: "unique", s: sol[0], t: sol[1], detUV: cross(u, v), detTV: cross(target, v), detUT: cross(u, target) };
  }
  const nu = norm(u);
  const nv = norm(v);
  if (nu === 0 && nv === 0) return { kind: "origin", reachable: norm(target) === 0 };
  const dir: Vec = nu >= nv ? u : v;
  const on = Math.abs(cross(dir, target)) <= 1e-9 * norm(dir) * Math.max(1, norm(target));
  return on ? { kind: "line-on", dir } : { kind: "line-off", dir };
}

/** One (s, t) for a reachable target on the line (used by "Solve" when u ∥ v): all weight on the longer vector. */
export function oneSolutionOnLine(st: Pick<VectorsState, "u" | "v" | "target">): [number, number] | null {
  const sol = solve(st);
  if (sol.kind === "origin") return sol.reachable ? [0, 0] : null;
  if (sol.kind !== "line-on") return null;
  const useU = norm(st.u) >= norm(st.v);
  const w = useU ? st.u : st.v;
  const k = dot(st.target, w) / dot(w, w);
  return useU ? [k, 0] : [0, k];
}

export function normalize(next: VectorsState): VectorsState {
  return {
    ...next,
    u: snapVec(next.u, next.snap),
    v: snapVec(next.v, next.snap),
    target: snapVec(next.target, next.snap),
    c: clamp(next.c, C_RANGE[0], C_RANGE[1]),
    s: clamp(next.s, ST_RANGE[0], ST_RANGE[1]),
    t: clamp(next.t, ST_RANGE[0], ST_RANGE[1]),
  };
}

/**
 * Linear blend. In-between vectors and c are rounded to 0.01 so readouts stay exact while
 * a step animates; s and t are rounded to 0.01 too (the final frame is the exact target).
 */
export function interpolate(from: VectorsState, to: VectorsState, t: number): VectorsState {
  const r = (x: number) => roundTo(x, 0.01);
  const lerp = (p: number, q: number) => p + (q - p) * t;
  const lv = (p: Vec, q: Vec): Vec => [r(lerp(p[0], q[0])), r(lerp(p[1], q[1]))];
  return {
    ...to,
    u: lv(from.u, to.u),
    v: lv(from.v, to.v),
    target: lv(from.target, to.target),
    c: r(lerp(from.c, to.c)),
    s: r(lerp(from.s, to.s)),
    t: r(lerp(from.t, to.t)),
  };
}
