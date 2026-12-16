// Pure math for the matrix-transformation concept. No imports, so Node can run it directly.

export type Vec = [number, number];

/** A = [[a, b], [c, d]]. Column 1 = (a, c) = A·î, column 2 = (b, d) = A·ĵ. */
export interface Mat {
  a: number;
  b: number;
  c: number;
  d: number;
}

export interface MatrixState extends Mat {
  /** 0..1: the picture shows the blend from the identity (0) to A (1). */
  progress: number;
  showTransformedGrid: boolean;
  showUnitSquare: boolean;
  showSample: boolean;
  snap: boolean;
  /** The sample vector v, in original coordinates. */
  sample: Vec;
}

export type MatrixControl =
  | "dragBasis"
  | "entries"
  | "presets"
  | "animate"
  | "grid"
  | "unitSquare"
  | "sample"
  | "dragSample"
  | "snap";

export const IDENTITY: Mat = { a: 1, b: 0, c: 0, d: 1 };

export type PresetId = "identity" | "rotation" | "shear" | "scale" | "reflection" | "squash";

export const PRESETS: readonly { id: PresetId; label: string; m: Mat }[] = [
  { id: "identity", label: "Identity", m: { a: 1, b: 0, c: 0, d: 1 } },
  { id: "rotation", label: "Rotate 90°", m: { a: 0, b: -1, c: 1, d: 0 } },
  { id: "shear", label: "Shear", m: { a: 1, b: 1, c: 0, d: 1 } },
  { id: "scale", label: "Scale", m: { a: 2, b: 0, c: 0, d: 0.5 } },
  { id: "reflection", label: "Reflect (x-axis)", m: { a: 1, b: 0, c: 0, d: -1 } },
  { id: "squash", label: "Squash", m: { a: 1, b: 2, c: 0.5, d: 1 } },
];

/** Entries are kept in [−ENTRY_LIMIT, ENTRY_LIMIT]. */
export const ENTRY_LIMIT = 5;
/** The sample vector is kept in [−SAMPLE_LIMIT, SAMPLE_LIMIT]². */
export const SAMPLE_LIMIT = 4;
export const EPS = 1e-9;

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function roundTo(x: number, step: number): number {
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  const r = Number((Math.round(x / step) * step).toFixed(decimals));
  return r === 0 ? 0 : r; // no -0
}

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
 * Entry-by-entry blend from I to A. This is deliberately a linear blend of matrix
 * entries, NOT a rotation path: e.g. halfway to a 90° rotation the plane shrinks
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

/** The matrix the picture shows: the blend at `progress`. */
export function shownMatrix(s: MatrixState): Mat {
  return lerpMatrix(IDENTITY, s, s.progress);
}

export const entryStep = (snap: boolean) => (snap ? 0.5 : 0.01);

export function snapValue(x: number, snap: boolean, limit: number): number {
  return roundTo(clamp(x, -limit, limit), entryStep(snap));
}

export function normalize(next: MatrixState): MatrixState {
  const e = (x: number) => snapValue(x, next.snap, ENTRY_LIMIT);
  return {
    ...next,
    a: e(next.a),
    b: e(next.b),
    c: e(next.c),
    d: e(next.d),
    progress: clamp(next.progress, 0, 1),
    sample: [snapValue(next.sample[0], next.snap, SAMPLE_LIMIT), snapValue(next.sample[1], next.snap, SAMPLE_LIMIT)],
  };
}

/**
 * Linear on entries, progress and the sample vector; discrete fields take the target value.
 * In-between entries and sample coordinates are rounded to 0.01, so the matrix and vector
 * the readouts show while a step animates are always exact (never rounded for display).
 */
export function interpolate(from: MatrixState, to: MatrixState, t: number): MatrixState {
  const m = lerpMatrix(from, to, t);
  const r = (x: number) => roundTo(x, 0.01);
  return {
    ...to,
    a: r(m.a),
    b: r(m.b),
    c: r(m.c),
    d: r(m.d),
    progress: from.progress + (to.progress - from.progress) * t,
    sample: [r(from.sample[0] + (to.sample[0] - from.sample[0]) * t), r(from.sample[1] + (to.sample[1] - from.sample[1]) * t)],
  };
}

export function sameMatrix(x: Mat, y: Mat): boolean {
  return x.a === y.a && x.b === y.b && x.c === y.c && x.d === y.d;
}
