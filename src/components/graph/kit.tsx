"use client";

// Drawing pieces for graphs in SVG pixels: a graph's place in the frame, curves, tangents, a strip of signs under the graph, and dots
// you can drag.

import type { CSSProperties, ComponentProps, ReactNode } from "react";
import { MovablePoint } from "mafs";
import { AXIS, PAPER, Txt, path, stroke, type Px } from "@/components/surface/kit";
import { usePixelFrame, type PixelFrame } from "@/lib/hooks/usePixelFrame";
import { num } from "@/lib/math/terms";
import { cssVar, type PaletteName } from "@/lib/palette";

/** Text in a big picture is a little bigger than on a phone. */
export const textScale = (f: PixelFrame) => Math.min(1.3, Math.max(1, f.width / 420));
export function T({ size = 12, ...rest }: ComponentProps<typeof Txt>) {
  return <Txt size={size * textScale(usePixelFrame())} {...rest} />;
}
export function Title({ children, testId }: { testId: string; children: ReactNode }) {
  const f = usePixelFrame();
  const k = textScale(f);
  return (
    <text x={(f.left + f.right) / 2} y={f.top + 17 * k} fontSize={14 * k} fontWeight={600} textAnchor="middle" dominantBaseline="central" className="mafs-shadow" style={{ fill: "var(--el-fg)" }} pointerEvents="none" data-testid={testId}>
      {children}
    </text>
  );
}

/** One line of text at the bottom of the picture. */
export function Foot({ children, testId }: { testId: string; children: ReactNode }) {
  const f = usePixelFrame();
  return (
    <T x={(f.left + f.right) / 2} y={f.bottom - 13 * textScale(f)} size={13} testId={testId}>
      {children}
    </T>
  );
}

export interface Area {
  left: number;
  right: number;
  top: number;
  bottom: number;
}
export interface Graph {
  area: Area;
  /** Value → pixel. */
  X: (x: number) => number;
  Y: (y: number) => number;
  /** Pixel → value. */
  xOf: (px: number) => number;
  yOf: (py: number) => number;
  /** Pixels ↔ the frame's own units, for dots that can be dragged. */
  toFrame: (p: Px) => [number, number];
  fromFrame: (q: readonly [number, number]) => Px;
}
export function graphIn(f: PixelFrame, area: Area, [x0, x1]: readonly [number, number], [y0, y1]: readonly [number, number]): Graph {
  const sx = (area.right - area.left) / (x1 - x0);
  const sy = (area.bottom - area.top) / (y1 - y0);
  return {
    area,
    X: (x) => area.left + sx * (x - x0),
    Y: (y) => area.bottom - sy * (y - y0),
    xOf: (px) => x0 + (px - area.left) / sx,
    yOf: (py) => y0 + (area.bottom - py) / sy,
    toFrame: ([px, py]) => [(px - f.left) / f.width, (f.bottom - py) / f.height],
    fromFrame: ([u, v]) => [f.left + u * f.width, f.bottom - v * f.height],
  };
}

export function Curve({ g, y, from, to, color = "curve", width = 3, opacity, dash, n = 120, testId }: { g: Graph; y: (x: number) => number; from: number; to: number; color?: PaletteName; width?: number; opacity?: number; dash?: string; n?: number; testId?: string }) {
  if (to <= from) return null;
  const pts = Array.from({ length: n + 1 }, (_, i): Px => {
    const x = from + ((to - from) * i) / n;
    return [g.X(x), g.Y(y(x))];
  });
  return <path d={path(pts)} style={stroke(color, width, dash)} opacity={opacity} data-testid={testId} />;
}

/** A line through places in pixels, cut off at the edges of the graph. */
export function cutPath(pts: readonly Px[], { left, right, top, bottom }: Area): string {
  const out: string[] = [];
  let pen: Px | null = null;
  for (let i = 1; i < pts.length; i++) {
    const [p, q] = [pts[i - 1], pts[i]];
    const d = [q[0] - p[0], q[1] - p[1]];
    let [t0, t1] = [0, 1];
    for (const [step, room] of [[-d[0], p[0] - left], [d[0], right - p[0]], [-d[1], p[1] - top], [d[1], bottom - p[1]]]) {
      if (step === 0) {
        if (room < 0) t1 = -1;
      } else if (step < 0) t0 = Math.max(t0, room / step);
      else t1 = Math.min(t1, room / step);
    }
    if (t0 > t1) {
      pen = null;
      continue;
    }
    const at = (t: number): Px => [p[0] + d[0] * t, p[1] + d[1] * t];
    const [a, b] = [at(t0), at(t1)];
    if (!pen || Math.hypot(pen[0] - a[0], pen[1] - a[1]) > 0.01) out.push(`M${a[0].toFixed(1)} ${a[1].toFixed(1)}`);
    out.push(`L${b[0].toFixed(1)} ${b[1].toFixed(1)}`);
    pen = b;
  }
  return out.join("");
}

/** A piece of the line through a point with a slope, `reach` pixels to each side, cut off at the edges of the graph. */
export function Tangent({ g, at, slope, reach = 52, color = "slope", width = 3, room = 14, testId }: { g: Graph; at: readonly [number, number]; slope: number; reach?: number; color?: PaletteName; width?: number; room?: number; testId?: string }) {
  const P: Px = [g.X(at[0]), g.Y(at[1])];
  const d: Px = [g.X(at[0] + 1) - P[0], g.Y(at[1] + slope) - P[1]];
  const len = Math.hypot(d[0], d[1]);
  const u: Px = [d[0] / len, d[1] / len];
  const { left, right, top, bottom } = g.area;
  const limit = (s: 1 | -1) => {
    const [dx, dy] = [u[0] * s, u[1] * s];
    const tx = dx > 0 ? (right + room - P[0]) / dx : dx < 0 ? (left - room - P[0]) / dx : Infinity;
    const ty = dy > 0 ? (bottom + room - P[1]) / dy : dy < 0 ? (top - room - P[1]) / dy : Infinity;
    return Math.max(0, Math.min(reach, tx, ty)) * s;
  };
  const end = (t: number): Px => [P[0] + u[0] * t, P[1] + u[1] * t];
  return <path d={path([end(limit(-1)), end(limit(1))])} style={stroke(color, width)} data-testid={testId} />;
}

export interface StripPart {
  from: number;
  to: number;
  /** Shown when there is room; `short` otherwise. */
  text: string;
  short: string;
  /** Full or light shading. The text always says the same as the shade. */
  strong: boolean;
}
/** A bar under the graph, cut where something changes. */
export function Strip({ g, y, height, parts, color, testId }: { g: Graph; y: number; height: number; parts: readonly StripPart[]; color: PaletteName; testId: string }) {
  const k = textScale(usePixelFrame());
  return (
    <g pointerEvents="none" data-testid={testId}>
      {parts.map((p, i) => {
        const [x0, x1] = [g.X(p.from), g.X(p.to)];
        const w = x1 - x0;
        if (w < 1) return null;
        const fits = (t: string) => t.length * 6.3 * k < w - 6;
        const text = fits(p.text) ? p.text : fits(p.short) ? p.short : "";
        return (
          <g key={i}>
            <rect x={x0 + 1} y={y} width={Math.max(0, w - 2)} height={height} rx={2} style={{ fill: cssVar(color), fillOpacity: p.strong ? 0.3 : 0.1, stroke: cssVar(color), strokeOpacity: 0.55, strokeWidth: 1 }} />
            {text && (
              <T x={(x0 + x1) / 2} y={y + height / 2 + 0.5} size={12}>
                {text}
              </T>
            )}
          </g>
        );
      })}
    </g>
  );
}

export interface Spot {
  text: string;
  x: number;
  y: number;
  anchor: "start" | "middle" | "end";
}
/**
 * Places labels one after the other: each takes the first of its places that keeps clear of the labels before it, or else the one that
 * covers the least of the curve. A label without a free place is left out when it is optional.
 */
export function placeLabels(items: readonly { text: string; places: readonly Omit<Spot, "text">[]; optional?: boolean }[], curve: readonly Px[], edges: { left: number; right: number }, k: number): (Spot | null)[] {
  const taken: [number, number, number, number][] = [];
  return items.map(({ text, places, optional }) => {
    const w = text.length * 6.7 * k;
    const options = places.map((p) => {
      const x0 = p.x - (p.anchor === "start" ? 0 : p.anchor === "end" ? w : w / 2);
      const shift = Math.max(0, edges.left - x0) - Math.max(0, x0 + w - edges.right);
      const box: [number, number, number, number] = [x0 + shift, p.y - 7 * k, x0 + shift + w, p.y + 7 * k];
      const hits = taken.filter((t) => box[0] < t[2] + 4 && box[2] > t[0] - 4 && box[1] < t[3] && box[3] > t[1]).length;
      const covered = curve.filter(([x, y]) => x > box[0] && x < box[2] && y > box[1] - 1 && y < box[3] + 1).length;
      return { spot: { text, x: p.x + shift, y: p.y, anchor: p.anchor }, box, hits, covered };
    });
    const best = options.reduce((a, b) => (b.hits < a.hits || (b.hits === a.hits && b.covered < a.covered) ? b : a));
    if (best.hits > 0 && optional) return null;
    taken.push(best.box);
    return best.spot;
  });
}

/** Numbers under the graph, and faint lines with numbers to its left. */
export function Ticks({ g, xs = [], ys = [], xText = String, yText = (v) => String(v).replace("-", "−") }: { g: Graph; xs?: readonly number[]; ys?: readonly number[]; xText?: (v: number) => string; yText?: (v: number) => string }) {
  const k = textScale(usePixelFrame());
  const { left, right, bottom } = g.area;
  return (
    <g pointerEvents="none">
      {ys.map((v) => (
        <g key={`y${v}`}>
          <line x1={left} x2={right} y1={g.Y(v)} y2={g.Y(v)} style={{ stroke: "var(--el-border)", strokeWidth: 1 }} />
          <T x={left - 7} y={g.Y(v)} anchor="end" size={11}>
            {yText(v)}
          </T>
        </g>
      ))}
      {xs.map((v) => (
        <g key={`x${v}`}>
          <line x1={g.X(v)} x2={g.X(v)} y1={bottom} y2={bottom + 4} style={{ stroke: AXIS, strokeWidth: 1.25 }} />
          <T x={g.X(v)} y={bottom + 14 * k} size={11}>
            {xText(v)}
          </T>
        </g>
      ))}
    </g>
  );
}

/** Both axes, when they are in the middle of the picture. */
export function Axes({ g }: { g: Graph }) {
  const { left, right, top, bottom } = g.area;
  return (
    <g style={{ stroke: AXIS, strokeWidth: 1.5 }}>
      <line x1={left} x2={right} y1={g.Y(0)} y2={g.Y(0)} />
      <line x1={g.X(0)} x2={g.X(0)} y1={top} y2={bottom} />
    </g>
  );
}
/** Numbers beside the two axes, in the middle of the picture. */
export function AxisNumbers({ g, xs, ys, dot }: { g: Graph; xs: readonly number[]; ys: readonly number[]; dot?: Px }) {
  const k = textScale(usePixelFrame());
  const [x0, y0] = [g.X(0), g.Y(0)];
  // A number that the big dot would cover is left out.
  const free = (x: number, y: number) => !dot || Math.hypot(x - dot[0], y - dot[1]) > 19;
  return (
    <g pointerEvents="none">
      {xs.map((v) => (
        <g key={`x${v}`}>
          <line x1={g.X(v)} x2={g.X(v)} y1={y0 - 3} y2={y0 + 3} style={{ stroke: AXIS, strokeWidth: 1.25 }} />
          {free(g.X(v), y0 + 12 * k) && (
            <T x={g.X(v)} y={y0 + 12 * k} size={11}>
              {num(v)}
            </T>
          )}
        </g>
      ))}
      {ys.map((v) => (
        <g key={`y${v}`}>
          <line x1={x0 - 3} x2={x0 + 3} y1={g.Y(v)} y2={g.Y(v)} style={{ stroke: AXIS, strokeWidth: 1.25 }} />
          {free(x0 - 10, g.Y(v)) && (
            <T x={x0 - 7} y={g.Y(v)} anchor="end" size={11}>
              {num(v)}
            </T>
          )}
        </g>
      ))}
    </g>
  );
}

export interface NamedPoint {
  at: Px;
  text: string;
  color: PaletteName;
  /** Where the label would rather be. */
  first?: "above" | "below" | "right";
  /** With "right": how far to the right, in pixels. */
  by?: number;
}
/** Dots with their places written next to them, clear of each other and of the graphs where there is room. */
export function PointNames({ items, lines, area, testId }: { testId: string; items: readonly NamedPoint[]; lines: readonly Px[]; area: Area }) {
  const k = textScale(usePixelFrame());
  const places = items.map(({ at: [x, y], text, first, by = 12 }) => {
    const up = [
      { x, y: y - 16 * k, anchor: "middle" as const },
      { x: x + 11, y: y - 9 * k, anchor: "start" as const },
      { x: x - 11, y: y - 9 * k, anchor: "end" as const },
    ];
    const down = [
      { x, y: y + 16 * k, anchor: "middle" as const },
      { x: x + 11, y: y + 9 * k, anchor: "start" as const },
      { x: x - 11, y: y + 9 * k, anchor: "end" as const },
    ];
    const places = first === "below" ? [...down, ...up] : first === "right" ? [{ x: x + by, y: y + 1, anchor: "start" as const }, ...up, ...down] : [...up, ...down];
    return { text, places };
  });
  const spots = placeLabels(places, [...lines, ...items.map((i) => i.at)], { left: area.left, right: area.right }, k);
  return (
    <g pointerEvents="none">
      {spots.map(
        (s, i) =>
          s && (
            <T key={i} x={s.x} y={s.y} anchor={s.anchor} size={12.5} bold color={items[i].color} testId={`${testId}-${i}`}>
              {s.text}
            </T>
          ),
      )}
    </g>
  );
}

/** A dot at a place given in pixels. When active it can be dragged or moved with the arrow keys; `snap` gives the nearest allowed place. */
export function DragDot({ g, at, active, snap, onMove, color = "point", r = 6, testId }: { g: Graph; at: Px; active: boolean; snap: (p: Px) => Px; onMove: (p: Px) => void; color?: PaletteName; r?: number; testId?: string }) {
  if (!active) return <circle cx={at[0]} cy={at[1]} r={r} style={{ fill: cssVar(color), stroke: PAPER, strokeWidth: 1.5 }} pointerEvents="none" data-testid={testId} />;
  return <MovablePoint point={g.toFrame(at)} color={cssVar(color)} constrain={(q) => g.toFrame(snap(g.fromFrame(q)))} onMove={(q) => onMove(snap(g.fromFrame(q)))} />;
}
/**
 * Around two dots that can come close to each other. Mafs lets you grab a dot from 30 px away, so on a phone the upper dot would
 * take the touches meant for the lower one. This ends each dot's reach halfway between the two, and its halo takes no touches.
 */
export function NearDots({ a, b, children }: { a: Px; b: Px; children: ReactNode }) {
  const reach = Math.min(30, Math.max(10, Math.hypot(a[0] - b[0], a[1] - b[1]) / 2));
  return (
    <g className="[&_.mafs-movable-point-focus]:pointer-events-none [&_.mafs-movable-point-hitbox]:[r:var(--reach)] [&_.mafs-movable-point-ring]:pointer-events-none" style={{ "--reach": `${reach}px` } as CSSProperties}>
      {children}
    </g>
  );
}
