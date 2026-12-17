// Pure math for the matrix-transformation concept. The shared 2D helpers live in
// src/lib/math/linear2d.ts and are re-exported here unchanged.

import { IDENTITY, lerpMatrix, type Mat, type Vec } from "@/lib/math/linear2d";

export { EPS, IDENTITY, apply, col1, col2, det, lerpMatrix } from "@/lib/math/linear2d";
export type { Mat, Vec } from "@/lib/math/linear2d";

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

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function roundTo(x: number, step: number): number {
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  const r = Number((Math.round(x / step) * step).toFixed(decimals));
  return r === 0 ? 0 : r; // no -0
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
