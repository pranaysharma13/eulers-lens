// Pure math for the determinant concept. 2D helpers come from src/lib/math/linear2d.ts.

import { apply, lerpMatrix, type Mat, type Vec } from "@/lib/math/linear2d";

export { apply, col1, col2, det } from "@/lib/math/linear2d";
export type { Mat, Vec } from "@/lib/math/linear2d";

export type ShapeId = "none" | "triangle" | "rectangle" | "puddle";

export interface DetState extends Mat {
  shape: ShapeId;
  showGrid: boolean;
  showUnitSquare: boolean;
  showOrientation: boolean;
  /** The "why ad − bc" picture; drawn only when A is BOX_MATRIX. */
  showBox: boolean;
  snap: boolean;
}

export type DetControl = "dragBasis" | "entries" | "presets" | "shape" | "grid" | "unitSquare" | "orientation" | "box" | "snap";

export const SHAPES: Record<Exclude<ShapeId, "none">, { label: string; points: Vec[] }> = {
  /** Right triangle with legs 1 and 1: area 1/2. */
  triangle: { label: "Triangle (area 0.5)", points: [[-1, 0], [-1, -1], [0, -1]] },
  /** 2 × 1 rectangle: area 2. */
  rectangle: { label: "2 × 1 rectangle (area 2)", points: [[-1, -1.5], [1, -1.5], [1, -0.5], [-1, -0.5]] },
  /** An uneven eight-sided blob with area exactly 2. */
  puddle: {
    label: "Puddle (area 2)",
    points: [[-1, -0.5], [-0.5, -1], [0, -1], [0.5, -0.75], [0.75, -0.25], [0.5, 0.25], [-0.25, 0.5], [-1, 0.25]],
  },
};

/** Signed area by the shoelace formula: positive when the points go counterclockwise. */
export function shoelace(points: readonly Vec[]): number {
  let s = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    s += x1 * y2 - x2 * y1;
  }
  return s / 2;
}

export const imageOf = (m: Mat, points: readonly Vec[]): Vec[] => points.map((p) => apply(m, p));

/** A = [[3, 1], [1, 2]]: columns (3, 1) and (1, 2), det = 5. */
export const BOX_MATRIX: Mat = { a: 3, b: 1, c: 1, d: 2 };

export interface BoxPiece {
  id: string;
  points: Vec[];
  /** Area as a formula in a, b, c, d, e.g. "ac/2". */
  formula: string;
  area: number;
  kind: "colI" | "colJ" | "mixed";
}

/**
 * The bounding box [0, a + b] × [0, c + d] of the parallelogram spanned by (a, c) and (b, d), and the
 * six pieces outside the parallelogram. This arrangement fits matrices with a, b, c, d > 0 and column 1
 * below column 2 (as in BOX_MATRIX): box − ac − bd − 2bc = ad − bc.
 */
export function boxPieces(m: Mat): { box: number; pieces: BoxPiece[] } {
  const { a, b, c, d } = m;
  const pieces: BoxPiece[] = [
    { id: "ac-low", points: [[0, 0], [a, 0], [a, c]], formula: "ac/2", area: (a * c) / 2, kind: "colI" },
    { id: "ac-high", points: [[b, d], [a + b, c + d], [b, c + d]], formula: "ac/2", area: (a * c) / 2, kind: "colI" },
    { id: "bd-left", points: [[0, 0], [b, d], [0, d]], formula: "bd/2", area: (b * d) / 2, kind: "colJ" },
    { id: "bd-right", points: [[a, c], [a + b, c], [a + b, c + d]], formula: "bd/2", area: (b * d) / 2, kind: "colJ" },
    { id: "bc-top", points: [[0, d], [b, d], [b, c + d], [0, c + d]], formula: "bc", area: b * c, kind: "mixed" },
    { id: "bc-bottom", points: [[a, 0], [a + b, 0], [a + b, c], [a, c]], formula: "bc", area: b * c, kind: "mixed" },
  ];
  return { box: (a + b) * (c + d), pieces };
}

export type PresetId = "identity" | "rotation" | "shear" | "scale" | "reflection" | "squash" | "box";

export const PRESETS: readonly { id: PresetId; label: string; m: Mat }[] = [
  { id: "identity", label: "Identity", m: { a: 1, b: 0, c: 0, d: 1 } },
  { id: "rotation", label: "Rotate 90°", m: { a: 0, b: -1, c: 1, d: 0 } },
  { id: "shear", label: "Shear", m: { a: 1, b: 1, c: 0, d: 1 } },
  { id: "scale", label: "Scale", m: { a: 2, b: 0, c: 0, d: 0.5 } },
  { id: "reflection", label: "Reflect (x-axis)", m: { a: 1, b: 0, c: 0, d: -1 } },
  { id: "squash", label: "Squash", m: { a: 1, b: 2, c: 0.5, d: 1 } },
  { id: "box", label: "Box picture", m: BOX_MATRIX },
];

/**
 * The orientation marker: a 300° counterclockwise arc around the unit square's center, mapped by A.
 * Being the actual image of the arc, it turns clockwise exactly when det A < 0.
 */
export function orientationArc(m: Mat, samples = 40): Vec[] {
  const center: Vec = [0.5, 0.5];
  const r = 0.28;
  const start = (-120 * Math.PI) / 180;
  const sweep = (300 * Math.PI) / 180;
  const pts: Vec[] = [];
  for (let i = 0; i <= samples; i++) {
    const th = start + (sweep * i) / samples;
    pts.push(apply(m, [center[0] + r * Math.cos(th), center[1] + r * Math.sin(th)]));
  }
  return pts;
}

export const ENTRY_LIMIT = 5;

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function roundTo(x: number, step: number): number {
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  const r = Number((Math.round(x / step) * step).toFixed(decimals));
  return r === 0 ? 0 : r;
}

export const snapValue = (x: number, snap: boolean) => roundTo(clamp(x, -ENTRY_LIMIT, ENTRY_LIMIT), snap ? 0.5 : 0.01);

export function sameMatrix(x: Mat, y: Mat): boolean {
  return x.a === y.a && x.b === y.b && x.c === y.c && x.d === y.d;
}

export function normalize(next: DetState): DetState {
  const e = (x: number) => snapValue(x, next.snap);
  return { ...next, a: e(next.a), b: e(next.b), c: e(next.c), d: e(next.d) };
}

/** Entries blend linearly and are rounded to 0.01, so readouts are exact while a step animates. */
export function interpolate(from: DetState, to: DetState, t: number): DetState {
  const m = lerpMatrix(from, to, t);
  const r = (x: number) => roundTo(x, 0.01);
  return { ...to, a: r(m.a), b: r(m.b), c: r(m.c), d: r(m.d) };
}
