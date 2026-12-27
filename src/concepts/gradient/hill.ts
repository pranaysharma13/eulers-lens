// The hill as a picture: thin level layers, painted from the bottom to the top. Seen from any height above the ground, a higher
// layer always hides a lower one, so nothing has to be sorted. Seen straight from above, the layers' edges are the contour map.

import { project, type Camera, type Vec3 } from "@/lib/project3d";
import { TOP, type Point } from "./math";

/** Heights are in meters and the map's squares are 10 m wide, so 0.1 would be true to scale. The page says it is 3 times that. */
export const HEIGHT_SCALE = 0.3;
const LAYERS = 48;
/** Every 8th layer edge is a contour line: one every 2 m. */
const PER_LINE = 8;
const AROUND = 72;

/** A point of the map at height h, seen by the camera: [right, down, nearer], in map squares. */
export const see = (c: Camera, [x, y]: Point, h: number): Vec3 => project([x, h * HEIGHT_SCALE, -y], c);

/** What is left of the hill after a cut: the part with x ≤ at, or with y ≥ at. */
export interface Knife {
  axis: "x" | "y";
  at: number;
}
const keeps = (k: Knife, p: Point) => (k.axis === "x" ? k.at - p[0] : p[1] - k.at);

/** A closed outline without the part behind the knife. */
function trim(pts: readonly Point[], k: Knife | null): readonly Point[] {
  if (!k) return pts;
  const out: Point[] = [];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    const [a, b] = [keeps(k, p), keeps(k, q)];
    if (a >= 0) out.push(p);
    if (a >= 0 !== b >= 0) {
      const t = a / (a - b);
      out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
    }
  });
  return out;
}

/** The contour line at height h: x² + a·y² = 12 − h. */
export function ring(a: number, h: number, n = AROUND): Point[] {
  const r = Math.sqrt(Math.max(0, TOP - h));
  return Array.from({ length: n }, (_, i) => [r * Math.cos((2 * Math.PI * i) / n), (r / Math.sqrt(a)) * Math.sin((2 * Math.PI * i) / n)] as const);
}

export interface Layer {
  h: number;
  /** A contour line, not just a layer of the drawing. */
  line: boolean;
  pts: readonly Point[];
}
export function layers(a: number, knife: Knife | null): Layer[] {
  const out: Layer[] = [];
  for (let i = 0; i < LAYERS; i++) {
    const h = (TOP * i) / LAYERS;
    const pts = trim(ring(a, h), knife);
    if (pts.length > 2) out.push({ h, line: i % PER_LINE === 0, pts });
  }
  // The top is almost flat, so its last layers are thinner. Otherwise the hill looks cut off from the side.
  for (const h of [11.85, 11.93, 11.98, 11.999]) {
    const pts = trim(ring(a, h), knife);
    if (pts.length > 2) out.push({ h, line: false, pts });
  }
  return out;
}

/** The cut edge: points [x, y, h] along the knife, from ground to ground. Empty when the knife misses the hill. */
export function edge(a: number, k: Knife, n = 60): Vec3[] {
  const left = k.axis === "x" ? (TOP - k.at * k.at) / a : TOP - a * k.at * k.at;
  if (left <= 1e-9) return [];
  const r = Math.sqrt(left);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = -r + (2 * r * i) / n;
    const [x, y] = k.axis === "x" ? [k.at, t] : [t, k.at];
    return [x, y, Math.max(0, TOP - x * x - a * y * y)] as const;
  });
}

/** Does the camera look at the open side of the cut? */
export const faces = (k: Knife, c: Camera) => project(k.axis === "x" ? [1, 0, 0] : [0, 0, 1], c)[2] >= -1e-9;

/** Is the hill's surface at p turned toward the camera? */
export function visible(a: number, [x, y]: Point, c: Camera): boolean {
  // The outward direction of the drawn surface, whose height is HEIGHT_SCALE · h; up is the second axis.
  return project([2 * x * HEIGHT_SCALE, 1, -2 * a * y * HEIGHT_SCALE], c)[2] > -1e-9;
}

export interface Bounds {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}
/** The box around the whole hill as the camera sees it. */
export function bounds(a: number, c: Camera): Bounds {
  const b = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
  for (const h of [0, 3, 6, 9, 11, 12])
    for (const p of ring(a, h, 48)) {
      const [x, y] = see(c, p, h);
      b.x0 = Math.min(b.x0, x);
      b.x1 = Math.max(b.x1, x);
      b.y0 = Math.min(b.y0, y);
      b.y1 = Math.max(b.y1, y);
    }
  return b;
}
