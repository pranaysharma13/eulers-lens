// Shared 2D linear algebra. Pure, no imports, so Node can run it directly.

export type Vec = [number, number];

/** A = [[a, b], [c, d]]. Column 1 = (a, c) = A·î, column 2 = (b, d) = A·ĵ. */
export interface Mat {
  a: number;
  b: number;
  c: number;
  d: number;
}

/** det A with |det A| < EPS is treated as exactly 0. */
export const EPS = 1e-9;

export const IDENTITY: Mat = { a: 1, b: 0, c: 0, d: 1 };

/** A·(x, y) = (a·x + b·y, c·x + d·y) */
export function apply(m: Mat, [x, y]: Vec): Vec {
  return [m.a * x + m.b * y, m.c * x + m.d * y];
}

/** det A = ad − bc; treated as exactly 0 when |det| < 1e-9. */
export function det(m: Mat): number {
  const v = m.a * m.d - m.b * m.c;
  return Math.abs(v) < EPS ? 0 : v;
}

export const col1 = (m: Mat): Vec => [m.a, m.c];
export const col2 = (m: Mat): Vec => [m.b, m.d];

/**
 * Entry-by-entry blend from `from` to `to`. This is deliberately a linear blend of matrix
 * entries, NOT a rotation path: e.g. halfway from I to a 90° rotation the plane shrinks
 * (det = 0.5), and halfway to a reflection it is flattened (det = 0).
 */
export function lerpMatrix(from: Mat, to: Mat, t: number): Mat {
  return {
    a: from.a + (to.a - from.a) * t,
    b: from.b + (to.b - from.b) * t,
    c: from.c + (to.c - from.c) * t,
    d: from.d + (to.d - from.d) * t,
  };
}

export const add = (p: Vec, q: Vec): Vec => [p[0] + q[0], p[1] + q[1]];
export const sub = (p: Vec, q: Vec): Vec => [p[0] - q[0], p[1] - q[1]];
export const scale = (k: number, p: Vec): Vec => [k * p[0], k * p[1]];
export const dot = (p: Vec, q: Vec): number => p[0] * q[0] + p[1] * q[1];
/** z-component of the 3D cross product (p₁q₂ − p₂q₁): signed area of the parallelogram. */
export const cross = (p: Vec, q: Vec): number => p[0] * q[1] - p[1] * q[0];
export const norm = (p: Vec): number => Math.hypot(p[0], p[1]);

/** True when u and v lie on one line through the origin: |cross(u, v)| ≤ tol·|u|·|v|. */
export function isParallel(u: Vec, v: Vec, tol = 1e-9): boolean {
  return Math.abs(cross(u, v)) <= tol * norm(u) * norm(v);
}

/**
 * Solves A·(s, t) = target by Cramer's rule: s = det[target, col2] / det A,
 * t = det[col1, target] / det A. Returns null when det A = 0 (no unique solution).
 */
export function solve2x2(m: Mat, target: Vec): Vec | null {
  const D = det(m);
  if (D === 0) return null;
  const [p, q] = target;
  return [(p * m.d - m.b * q) / D, (m.a * q - p * m.c) / D];
}

export type Eigen2x2 =
  /** D > 0: two different real eigenvalues, values[0] > values[1]. */
  | { kind: "two-real"; tr: number; det: number; disc: number; values: [number, number]; vectors: [Vec, Vec] }
  /** D = 0 and A = kI: every nonzero vector is an eigenvector. */
  | { kind: "repeated-all"; tr: number; det: number; disc: 0; value: number }
  /** D = 0 and A ≠ kI: one repeated eigenvalue with a single eigen-line (e.g. a shear). */
  | { kind: "repeated-one"; tr: number; det: number; disc: 0; value: number; vector: Vec }
  /** D < 0: no real eigenvectors; eigenvalues re ± i·im (im > 0). */
  | { kind: "complex"; tr: number; det: number; disc: number; re: number; im: number };

/**
 * Eigenvalues and eigenvectors of a 2×2 matrix from λ² − (tr A)λ + det A = 0,
 * with discriminant D = (tr A)² − 4 det A. D counts as 0 when |D| ≤ tol·max(1, tr², 4|det|).
 * Eigenvector for a real λ: (b, λ − a) if b ≠ 0, else (λ − d, c) if c ≠ 0, else an axis vector.
 */
export function eigen2x2(m: Mat, tol = 1e-9): Eigen2x2 {
  const tr = m.a + m.d;
  const dt = m.a * m.d - m.b * m.c;
  const rawDisc = tr * tr - 4 * dt;
  const scaleOf = Math.max(1, tr * tr, 4 * Math.abs(dt));
  const tiny = (x: number) => Math.abs(x) <= tol * Math.max(1, Math.abs(m.a), Math.abs(m.b), Math.abs(m.c), Math.abs(m.d));
  const vectorFor = (lambda: number): Vec => {
    if (!tiny(m.b)) return [m.b, lambda - m.a];
    if (!tiny(m.c)) return [lambda - m.d, m.c];
    // Diagonal: the axis whose diagonal entry equals λ.
    return Math.abs(lambda - m.a) <= Math.abs(lambda - m.d) ? [1, 0] : [0, 1];
  };
  if (Math.abs(rawDisc) <= tol * scaleOf) {
    const value = tr / 2;
    if (tiny(m.b) && tiny(m.c) && tiny(m.a - m.d)) return { kind: "repeated-all", tr, det: dt, disc: 0, value };
    return { kind: "repeated-one", tr, det: dt, disc: 0, value, vector: vectorFor(value) };
  }
  if (rawDisc < 0) return { kind: "complex", tr, det: dt, disc: rawDisc, re: tr / 2, im: Math.sqrt(-rawDisc) / 2 };
  const r = Math.sqrt(rawDisc);
  const l1 = (tr + r) / 2;
  const l2 = (tr - r) / 2;
  return { kind: "two-real", tr, det: dt, disc: rawDisc, values: [l1, l2], vectors: [vectorFor(l1), vectorFor(l2)] };
}
