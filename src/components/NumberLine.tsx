"use client";

import type { ReactNode } from "react";
import { Arrow } from "@/components/glyph/kit";
import { cssVar, type PaletteName } from "@/lib/palette";

/**
 * Parts for pictures of a number line. Everything here takes SVG pixels: the picture decides where a number sits,
 * so the same parts work on a line that zooms, turns or stands upright. The line itself is LineAxis (NumberLineDots.tsx)
 * or drawn by the picture.
 */

/** Text in a number line picture, with a halo so lines behind it don't get in the way. */
export function LineText({ x, y, children, color, size = 14, anchor = "middle", weight = 600 }: { x: number; y: number; children: ReactNode; color?: PaletteName; size?: number; anchor?: "start" | "middle" | "end"; weight?: number }) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={weight} textAnchor={anchor} dominantBaseline="central" className="mafs-shadow" style={{ fill: color ? cssVar(color) : "var(--mafs-origin-color)" }} pointerEvents="none">
      {children}
    </text>
  );
}

/** A colored piece of a caption. */
export const Ink = ({ color, children }: { color: PaletteName; children: ReactNode }) => <tspan style={{ fill: cssVar(color) }}>{children}</tspan>;

/** The statement on top of a picture, such as "−3 − (−5) = 2", each part in its own color. */
export function Caption({ x, y, children, size = 17 }: { x: number; y: number; children: ReactNode; size?: number }) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={600} textAnchor="middle" dominantBaseline="central" className="mafs-shadow" style={{ fill: "var(--el-fg)" }} pointerEvents="none" data-caption="">
      {children}
    </text>
  );
}

/** A marked number: a dot, with an optional short text inside. */
export function LineDot({ x, y, color = "point", r = 7, mark }: { x: number; y: number; color?: PaletteName; r?: number; mark?: string }) {
  return (
    <g pointerEvents="none">
      <circle cx={x} cy={y} r={r} style={{ fill: cssVar(color), stroke: "var(--mafs-bg)", strokeWidth: 1.5 }} />
      {mark !== undefined && (
        <text x={x} y={y + 0.5} fontSize={mark.length > 2 ? 10 : 12} fontWeight={600} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--mafs-bg)" }}>
          {mark}
        </text>
      )}
    </g>
  );
}

/** A step along the line, drawn above it from x1 to x2. A step of length 0 is drawn as a short upright mark. */
export function StepArrow({ x1, x2, y, color }: { x1: number; x2: number; y: number; color: PaletteName }) {
  const long = Math.abs(x2 - x1);
  if (long < 1) return <line x1={x1} x2={x1} y1={y - 7} y2={y + 7} style={{ stroke: cssVar(color), strokeWidth: 3.5 }} pointerEvents="none" />;
  return (
    <g pointerEvents="none">
      <Arrow x1={x1} x2={x2} y1={y} y2={y} color={color} width={3.5} head={Math.min(11, long)} />
    </g>
  );
}

/** A thin dashed line that leads the eye from one height to another. */
export function Guide({ x, y1, y2 }: { x: number; y1: number; y2: number }) {
  return <line x1={x} x2={x} y1={y1} y2={y2} style={{ stroke: "var(--mafs-origin-color)", strokeWidth: 1.25, strokeDasharray: "3 4", strokeOpacity: 0.7 }} pointerEvents="none" />;
}
