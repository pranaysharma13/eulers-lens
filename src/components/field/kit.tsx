"use client";

// Drawing pieces shared by the pages about vector fields: the map's place in the frame, arrows whose length counts, routes with
// direction marks, a paddle wheel, and dots you can drag. Nothing in here moves by itself.

import { MovablePoint } from "mafs";
import { AXIS, PAPER, path, stroke, type Px } from "@/components/surface/kit";
import type { PixelFrame } from "@/lib/hooks/usePixelFrame";
import { cssVar, type PaletteName } from "@/lib/palette";
import { pointsOf, type Field, type Piece, type Point } from "@/lib/field";

export interface Area {
  left: number;
  right: number;
  top: number;
  bottom: number;
}
/** The plane in one part of the frame, with the same scale both ways. */
export interface Plane {
  area: Area;
  /** Pixels per unit. */
  u: number;
  /** The part of the plane that is visible. */
  x: readonly [number, number];
  y: readonly [number, number];
  at: (p: Point) => Px;
  /** Mafs works in the frame's own units (0 to 1). */
  toFrame: (p: Px) => [number, number];
  placeToFrame: (p: Point) => [number, number];
  fromFrame: (q: readonly [number, number]) => Point;
}
/** Shows at least the box `reach` around `center`. */
export function planeIn(f: PixelFrame, area: Area, reach: Point, center: Point = [0, 0]): Plane {
  const [w, h] = [Math.max(1, area.right - area.left), Math.max(1, area.bottom - area.top)];
  const u = Math.min(w / (2 * reach[0]), h / (2 * reach[1]));
  const [cx, cy] = [(area.left + area.right) / 2, (area.top + area.bottom) / 2];
  const at = ([x, y]: Point): Px => [cx + u * (x - center[0]), cy - u * (y - center[1])];
  const toFrame = ([x, y]: Px): [number, number] => [(x - f.left) / f.width, (f.bottom - y) / f.height];
  return {
    area,
    u,
    x: [center[0] - w / 2 / u, center[0] + w / 2 / u],
    y: [center[1] - h / 2 / u, center[1] + h / 2 / u],
    at,
    toFrame,
    placeToFrame: (p) => toFrame(at(p)),
    fromFrame: ([a, b]) => [center[0] + (f.left + a * f.width - cx) / u, center[1] + (cy - (f.bottom - b * f.height)) / u],
  };
}
export const areaBox = (a: Area) => ({ x: a.left, y: a.top, width: Math.max(0, a.right - a.left), height: Math.max(0, a.bottom - a.top) });

/** One small arrow as path text. Very short ones are only a stroke. */
export function arrowPath([x1, y1]: Px, [x2, y2]: Px, head = 5): string {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const p = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  if (len < 0.6) return "";
  const [ux, uy] = [(x2 - x1) / len, (y2 - y1) / len];
  const h = Math.min(head, len * 0.55);
  return `M${p(x1, y1)}L${p(x2, y2)}M${p(x2 - h * (ux - 0.6 * uy), y2 - h * (uy + 0.6 * ux))}L${p(x2, y2)}L${p(x2 - h * (ux + 0.6 * uy), y2 - h * (uy - 0.6 * ux))}`;
}

/** Arrows on a grid, centered on their places. `scale` is the length on the map of an arrow of strength 1. */
export function FieldArrows({ field, plane, step = 0.5, scale, cap = Infinity, color = "vector", opacity = 0.55, width = 1.5, skip, testId = "field-arrows" }: { field: Field; plane: Plane; step?: number; scale: number; /** Longest arrow, in units of the map. */ cap?: number; color?: PaletteName; opacity?: number; width?: number; skip?: (p: Point) => boolean; testId?: string }) {
  let d = "";
  for (let i = Math.ceil(plane.x[0] / step); i <= plane.x[1] / step; i++)
    for (let j = Math.ceil(plane.y[0] / step); j <= plane.y[1] / step; j++) {
      const [x, y] = [i * step, j * step];
      if (skip?.([x, y])) continue;
      const [P, Q] = field(x, y);
      const len = Math.hypot(P, Q) * scale;
      const k = (scale * Math.min(1, cap / (len || 1))) / 2;
      d += arrowPath(plane.at([x - P * k, y - Q * k]), plane.at([x + P * k, y + Q * k]));
    }
  return <path d={d} style={{ ...stroke(color, width), strokeOpacity: opacity }} data-testid={testId} />;
}

export const routePath = (route: readonly Piece[], plane: Plane) => route.map((q) => path(pointsOf(q).map(plane.at))).join("");
/** Small marks that show which way a route is walked. */
export function routeMarks(route: readonly Piece[], plane: Plane, places: readonly number[] = [0.5], size = 5): string {
  return route
    .flatMap((q) => {
      const pts = pointsOf(q, 48).map(plane.at);
      return places.map((k) => {
        const n = pts.length - 1;
        const i = Math.min(n - 1, Math.floor(k * n));
        const [a, b] = [pts[i], pts[i + 1]];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (n === 1 && len < 5.2 * size) return "";
        const [ux, uy] = [(b[0] - a[0]) / (len || 1), (b[1] - a[1]) / (len || 1)];
        const [mx, my] = [a[0] + (b[0] - a[0]) * (k * n - i), a[1] + (b[1] - a[1]) * (k * n - i)];
        const tip = (dx: number, dy: number) => `${(mx + dx * ux - dy * uy).toFixed(1)} ${(my + dx * uy + dy * ux).toFixed(1)}`;
        return `M${tip(-size, 1.1 * size)}L${tip(size, 0)}L${tip(-size, -1.1 * size)}`;
      });
    })
    .join("");
}

/** A paddle wheel seen from above. One paddle is marked, so you can see it turn. `angle` in radians, counterclockwise. */
export function Wheel({ at: [x, y], angle, r = 15, opacity, testId }: { at: Px; angle: number; r?: number; opacity?: number; testId?: string }) {
  const arm = (k: number) => {
    const a = angle + (k * Math.PI) / 2;
    const [c, s] = [Math.cos(a), -Math.sin(a)];
    return `M${(x + 0.3 * r * c).toFixed(1)} ${(y + 0.3 * r * s).toFixed(1)}L${(x + r * c).toFixed(1)} ${(y + r * s).toFixed(1)}`;
  };
  return (
    <g opacity={opacity} data-testid={testId} data-angle={angle}>
      <path d={arm(1) + arm(2) + arm(3)} style={stroke("point", 2.2)} />
      <path d={arm(0)} style={stroke("output", 4.5)} />
      <circle cx={x} cy={y} r={0.3 * r} style={{ fill: PAPER, stroke: cssVar("point"), strokeWidth: 1.6 }} />
    </g>
  );
}

/** A dot you can drag, or a plain dot when it is locked. */
export function DragDot({ p, plane, active, snap, onMove, color = "point" }: { p: Point; plane: Plane; active: boolean; snap: (p: Point) => Point; onMove: (p: Point) => void; color?: PaletteName }) {
  const [x, y] = plane.at(p);
  if (!active) return <circle cx={x} cy={y} r={5.5} style={{ fill: cssVar(color), stroke: PAPER, strokeWidth: 1.5 }} pointerEvents="none" />;
  return <MovablePoint point={plane.placeToFrame(p)} color={cssVar(color)} constrain={(q) => plane.placeToFrame(snap(plane.fromFrame(q)))} onMove={(q) => onMove(snap(plane.fromFrame(q)))} />;
}

/** The axes of the map, thin and without numbers. */
export function Axes({ plane }: { plane: Plane }) {
  const [x, y] = plane.at([0, 0]);
  const { left, right, top, bottom } = plane.area;
  return (
    <g style={{ stroke: AXIS, strokeWidth: 1, opacity: 0.35 }}>
      {y > top && y < bottom && <line x1={left} x2={right} y1={y} y2={y} />}
      {x > left && x < right && <line x1={x} x2={x} y1={top} y2={bottom} />}
    </g>
  );
}
