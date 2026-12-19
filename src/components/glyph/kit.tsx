import type { ReactNode } from "react";
import { cssVar, type PaletteName } from "@/lib/palette";

/**
 * Small drawing kit for concept glyphs: the decorative pictures on library cards.
 * Glyphs are plain SVG with no hooks or state, so they render on the server and in client components.
 * Every glyph is drawn from real math (a function, a matrix) through a Frame, so the picture is accurate.
 */

export const GLYPH_W = 200;
export const GLYPH_H = 120;

export interface Frame {
  /** Math x → SVG x. */
  X: (x: number) => number;
  /** Math y → SVG y (SVG y points down). */
  Y: (y: number) => number;
  /** Path through (x, f(x)) for n + 1 evenly spaced x in [a, b]. */
  plot: (f: (x: number) => number, a: number, b: number, n?: number) => string;
  /** Path through the given math points. */
  poly: (pts: readonly (readonly [number, number])[], close?: boolean) => string;
}

const r2 = (v: number) => Math.round(v * 100) / 100;

/** Maps the math box [x0, x1] × [y0, y1] onto the glyph, with `pad` px of margin, keeping 1:1 aspect when `square`. */
export function frame(x0: number, x1: number, y0: number, y1: number, { pad = 10, square = true } = {}): Frame {
  let sx = (GLYPH_W - 2 * pad) / (x1 - x0);
  let sy = (GLYPH_H - 2 * pad) / (y1 - y0);
  if (square) sx = sy = Math.min(sx, sy);
  const ox = (GLYPH_W - sx * (x1 - x0)) / 2;
  const oy = (GLYPH_H - sy * (y1 - y0)) / 2;
  const X = (x: number) => r2(ox + (x - x0) * sx);
  const Y = (y: number) => r2(GLYPH_H - oy - (y - y0) * sy);
  const poly = (pts: readonly (readonly [number, number])[], close = false) =>
    pts.map(([x, y], i) => `${i ? "L" : "M"}${X(x)} ${Y(y)}`).join("") + (close ? "Z" : "");
  const plot = (f: (x: number) => number, a: number, b: number, n = 64) =>
    poly(Array.from({ length: n + 1 }, (_, i) => {
      const x = a + ((b - a) * i) / n;
      return [x, f(x)] as const;
    }));
  return { X, Y, plot, poly };
}

/** An arrow from (x1, y1) to (x2, y2) in SVG coordinates, with a filled head (no <marker>, so no ids to collide). */
export function Arrow({
  x1,
  y1,
  x2,
  y2,
  color,
  width = 3,
  head = 9,
  dashed,
  opacity,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: PaletteName;
  width?: number;
  head?: number;
  dashed?: boolean;
  opacity?: number;
}) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  // Shaft stops where the head starts, so the stroke doesn't poke through the tip.
  const bx = x2 - ux * head;
  const by = y2 - uy * head;
  const w = head * 0.55;
  const pts = [
    [x2, y2],
    [bx - uy * w, by + ux * w],
    [bx + uy * w, by - ux * w],
  ]
    .map(([x, y]) => `${r2(x)},${r2(y)}`)
    .join(" ");
  return (
    <g opacity={opacity}>
      <line
        x1={r2(x1)}
        y1={r2(y1)}
        x2={r2(bx)}
        y2={r2(by)}
        stroke={cssVar(color)}
        strokeWidth={width}
        strokeDasharray={dashed ? "5 4" : undefined}
        strokeLinecap="round"
      />
      <polygon points={pts} fill={cssVar(color)} />
    </g>
  );
}

/** The glyph's SVG root. Decorative: the card's title carries the meaning. */
export function GlyphSvg({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox={`0 0 ${GLYPH_W} ${GLYPH_H}`} aria-hidden="true" focusable="false" className={className}>
      {children}
    </svg>
  );
}

/** A thin axis line, in the muted ink. */
export function Axis({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--el-muted)" strokeWidth={1.2} />;
}

export type GlyphComponent = (props: { className?: string }) => ReactNode;
