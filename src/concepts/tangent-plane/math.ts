// Pure math for the tangent plane page. No React, so Node can check it.
//
// Four surfaces, a point on each, and a step (Δx, Δy) away from it. Points sit on a half grid and steps on a grid of 0.05, so every
// height, slope, estimate and error is a plain decimal.

import { num, pair, tidy } from "@/lib/math/terms";
import { niceStep, type Height, type Point, type Rect } from "@/lib/surface";
import type { Camera } from "@/lib/project3d";

export type SurfaceId = "garden" | "hill" | "pass" | "crease";
export interface TangentState {
  surface: SurfaceId;
  /** "plan": the garden itself, seen from above. "land": the surface, as a map or in 3D. */
  view: "plan" | "land";
  p: Point;
  /** The step away from p. */
  dx: number;
  dy: number;
  /** In the plan: the two strips, and the corner with its magnifier. */
  strips: boolean;
  corner: boolean;
  /** The tangent plane at p. */
  plane: boolean;
  /** 0: the whole surface. Each 1 more is ten times closer to p. */
  zoom: number;
  yaw: number;
  pitch: number;
}
export type TangentControl = "surface" | "view" | "spin" | "p" | "step" | "scale" | "plane" | "zoom";

export interface SurfaceInfo {
  name: string;
  formula: string;
  tex: string;
  f: Height;
  /** Both partial derivatives, or null where the surface has a crease. */
  grad: (p: Point) => Point | null;
  rect: Rect;
  /** The ground, below which nothing is drawn. */
  floor?: number;
  unit: string;
  /** Points can be this far out. */
  x: readonly [number, number, number];
  y: readonly [number, number, number];
  start: Point;
  /** Heights are drawn this many times as tall as one unit of the map is wide. */
  scale: number;
  /** Half the width of the drawn piece of the plane, before zooming in. */
  patch: number;
}

const sq = (r: number): Rect => ({ x0: -r, x1: r, y0: -r, y1: r });
export const SURFACES: Record<SurfaceId, SurfaceInfo> = {
  garden: { name: "Garden", formula: "xy", tex: "xy", f: (x, y) => x * y, grad: ([x, y]) => [y, x], rect: { x0: 0, x1: 14, y0: 0, y1: 9 }, unit: "m²", x: [1, 12, 1], y: [1, 8, 1], start: [10, 5], scale: 0.062, patch: 2.5 },
  hill: { name: "Oval hill", formula: "12 − x² − 2y²", tex: "12 - x^2 - 2y^2", f: (x, y) => 12 - x * x - 2 * y * y, grad: ([x, y]) => [tidy(-2 * x), tidy(-4 * y)], rect: sq(3.5), floor: 0, unit: "m", x: [-2.5, 2.5, 0.5], y: [-1.5, 1.5, 0.5], start: [2, 1], scale: 0.3, patch: 1 },
  pass: { name: "Pass", formula: "x² − y²", tex: "x^2 - y^2", f: (x, y) => x * x - y * y, grad: ([x, y]) => [tidy(2 * x), tidy(-2 * y)], rect: sq(2), unit: "m", x: [-1.5, 1.5, 0.5], y: [-1.5, 1.5, 0.5], start: [1, 0.5], scale: 0.22, patch: 0.7 },
  crease: { name: "Crease", formula: "|x| + |y|", tex: "|x| + |y|", f: (x, y) => Math.abs(x) + Math.abs(y), grad: ([x, y]) => (x === 0 || y === 0 ? null : [Math.sign(x), Math.sign(y)]), rect: sq(2), unit: "m", x: [-1.5, 1.5, 0.5], y: [-1.5, 1.5, 0.5], start: [0, 0], scale: 0.38, patch: 0.7 },
};
export const SURFACE_IDS = Object.keys(SURFACES) as SurfaceId[];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export function snapPoint(id: SurfaceId, [x, y]: Point): Point {
  const s = SURFACES[id];
  const r = (v: number, [lo, hi, step]: readonly [number, number, number]) => tidy(clamp(Math.round(v / step) * step, lo, hi));
  return [r(x, s.x), r(y, s.y)];
}

export const heightAt = (id: SurfaceId, [x, y]: Point) => tidy(SURFACES[id].f(x, y));
export const gradientAt = (id: SurfaceId, p: Point) => SURFACES[id].grad(p);

export interface Estimate {
  /** What the plane says the change is, and its two parts. Null without a tangent plane. */
  parts: Point | null;
  estimate: number | null;
  /** The real change of the surface. */
  exact: number;
  /** exact − estimate. */
  error: number | null;
}
export function estimateOf({ surface, p, dx, dy }: Pick<TangentState, "surface" | "p" | "dx" | "dy">): Estimate {
  const g = gradientAt(surface, p);
  const exact = tidy(heightAt(surface, [p[0] + dx, p[1] + dy]) - heightAt(surface, p));
  if (!g) return { parts: null, estimate: null, exact, error: null };
  const parts: Point = [tidy(g[0] * dx), tidy(g[1] * dy)];
  const estimate = tidy(parts[0] + parts[1]);
  return { parts, estimate, exact, error: tidy(exact - estimate) };
}

/** The tangent plane's height above the place (x, y). */
export const planeAt = (id: SurfaceId, p: Point): Height | null => {
  const g = gradientAt(id, p);
  const h = heightAt(id, p);
  return g && ((x, y) => h + g[0] * (x - p[0]) + g[1] * (y - p[1]));
};
/** "50 + 5Δx + 10Δy" */
export function planeText(id: SurfaceId, p: Point): string {
  const g = gradientAt(id, p);
  if (!g) return "";
  const term = (v: number, d: string) => (v === 0 ? "" : ` ${v < 0 ? "−" : "+"} ${Math.abs(v) === 1 ? "" : num(Math.abs(v))}${d}`);
  return `${num(heightAt(id, p))}${term(g[0], "Δx")}${term(g[1], "Δy")}`;
}

// ---------- zooming in ----------

/** How many times closer: 1, 10, 100. */
export const closer = (zoom: number) => 10 ** zoom;
/** The part of the map in view. p keeps its place in the picture while everything around it grows. */
export function windowOf({ surface, p, zoom }: Pick<TangentState, "surface" | "p" | "zoom">): Rect {
  const { rect } = SURFACES[surface];
  const k = 1 / closer(zoom);
  const near = (v: number, o: number) => v + (o - v) * k;
  return { x0: near(p[0], rect.x0), x1: near(p[0], rect.x1), y0: near(p[1], rect.y0), y1: near(p[1], rect.y1) };
}
/** Contour lines: every so many meters, about eight in the picture. */
export function spacingOf(s: Pick<TangentState, "surface" | "p" | "zoom">): number {
  const w = windowOf(s);
  const { f, floor = -Infinity } = SURFACES[s.surface];
  let [lo, hi] = [Infinity, -Infinity];
  for (let i = 0; i <= 8; i++)
    for (let j = 0; j <= 8; j++) {
      const z = Math.max(floor, f(w.x0 + ((w.x1 - w.x0) * i) / 8, w.y0 + ((w.y1 - w.y0) * j) / 8));
      lo = Math.min(lo, z);
      hi = Math.max(hi, z);
    }
  return niceStep((hi - lo) / 7);
}

// ---------- the camera ----------

export const THREE_D: Record<SurfaceId, Camera> = {
  garden: { yaw: -32, pitch: 36 },
  hill: { yaw: -32, pitch: 36 },
  pass: { yaw: -30, pitch: 36 },
  crease: { yaw: -30, pitch: 46 },
};

// ---------- state ----------

export function normalize(next: TangentState): TangentState {
  const s = SURFACES[next.surface];
  const inside = next.p[0] >= s.x[0] && next.p[0] <= s.x[1] && next.p[1] >= s.y[0] && next.p[1] <= s.y[1];
  return {
    ...next,
    // Only the garden can be seen as a garden.
    view: next.surface === "garden" ? next.view : "land",
    p: inside ? next.p : s.start,
    pitch: next.pitch >= 90 ? 90 : clamp(next.pitch, 20, 90),
    zoom: clamp(next.zoom, 0, 2),
  };
}

export function interpolate(from: TangentState, to: TangentState, k: number): TangentState {
  const lerp = (a: number, b: number) => a + (b - a) * k;
  // Moving numbers go in short decimals, so the texts beside them stay readable.
  const short = (a: number, b: number) => (a === b ? b : tidy(Math.round(lerp(a, b) * 100) / 100));
  const same = from.surface === to.surface;
  return {
    ...to,
    p: same ? [short(from.p[0], to.p[0]), short(from.p[1], to.p[1])] : to.p,
    dx: short(from.dx, to.dx),
    dy: short(from.dy, to.dy),
    zoom: same ? lerp(from.zoom, to.zoom) : to.zoom,
    yaw: lerp(from.yaw, to.yaw),
    pitch: lerp(from.pitch, to.pitch),
  };
}

export const initialState: TangentState = {
  surface: "garden",
  view: "plan",
  p: [10, 5],
  dx: 0.2,
  dy: 0.3,
  strips: true,
  corner: true,
  plane: true,
  zoom: 0,
  yaw: 0,
  pitch: 90,
};
export const pointText = ([x, y]: Point) => pair(x, y);
/** "10 × 5" */
export const sizeText = ([x, y]: Point) => `${num(x)} × ${num(y)}`;
