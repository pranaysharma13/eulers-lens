"use client";

// Small drawing pieces shared by the pictures of surfaces: lines, arrows, text in SVG pixels, and the area that turns the picture.

import { useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { project, type Camera, type Vec3 } from "@/lib/project3d";
import { cssVar, type PaletteName } from "@/lib/palette";

export type Px = readonly [number, number];
/** A place in the world (x east, y north, z up, in the surface's own units) to a place on the screen. */
export type Place = (x: number, y: number, z: number) => Px;

export const AXIS = "var(--mafs-origin-color)";
export const PAPER = "var(--el-surface)";

export const path = (pts: readonly Px[], close = false) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("") + (close ? "Z" : "");
export const stroke = (color: PaletteName, width: number, dash?: string) => ({
  fill: "none",
  stroke: cssVar(color),
  strokeWidth: width,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
  strokeDasharray: dash,
});

export function Txt({ x, y, color, anchor = "middle", size = 12, opacity, bold, testId, children }: { x: number; y: number; color?: PaletteName; anchor?: "start" | "middle" | "end"; size?: number; opacity?: number; bold?: boolean; testId?: string; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={bold ? 600 : undefined} textAnchor={anchor} dominantBaseline="central" className="mafs-shadow" opacity={opacity} style={{ fill: color ? cssVar(color) : AXIS }} data-testid={testId}>
      {children}
    </text>
  );
}

export function Caption({ x, y, testId, children }: { x: number; y: number; testId: string; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={14} fontWeight={600} textAnchor="middle" dominantBaseline="central" className="mafs-shadow" style={{ fill: "var(--el-fg)" }} data-testid={testId}>
      {children}
    </text>
  );
}

export function Arrow({ from, to, color, width = 3.5, head = 11, opacity, testId }: { from: Px; to: Px; color: PaletteName; width?: number; head?: number; opacity?: number; testId?: string }) {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (len < 1) return null;
  const [ux, uy] = [(to[0] - from[0]) / len, (to[1] - from[1]) / len];
  const h = Math.min(head, len * 0.7);
  const b: Px = [to[0] - ux * h, to[1] - uy * h];
  return (
    <g data-testid={testId} opacity={opacity}>
      <path d={path([from, b])} style={stroke(color, width)} />
      <path d={path([to, [b[0] - uy * h * 0.5, b[1] + ux * h * 0.5], [b[0] + uy * h * 0.5, b[1] - ux * h * 0.5]], true)} style={{ fill: cssVar(color), stroke: "none" }} />
    </g>
  );
}

export function Dot({ at, color = "point", r = 6, opacity, testId }: { at: Px; color?: PaletteName; r?: number; opacity?: number; testId?: string }) {
  return <circle cx={at[0]} cy={at[1]} r={r} opacity={opacity} style={{ fill: cssVar(color), stroke: PAPER, strokeWidth: 1.5 }} data-testid={testId} />;
}

/** An arrow to the north, for the corner of a map. */
export function North({ x, y, opacity }: { x: number; y: number; opacity?: number }) {
  return (
    <g opacity={opacity}>
      <path d={`M${x} ${y + 15}v-15m-4 5l4 -5l4 5`} style={{ fill: "none", stroke: AXIS, strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" }} />
      <Txt x={x} y={y + 23} size={11}>
        N
      </Txt>
    </g>
  );
}

// ---------- the camera ----------

/** Heights are drawn along the vertical axis, x to the right and y away from you. */
export const toWorld = (x: number, y: number, z: number, scale: number): Vec3 => [x, z * scale, -y];
export const isMap = (c: Camera) => c.pitch === 90 && c.yaw === 0;
export const MAP: Camera = { yaw: 0, pitch: 90 };
/** A surface is always looked at from above: never from the side, and quite from above only as the map. */
export const PITCH_MIN = 20;
export const PITCH_MAX = 80;
/** −180 to 180, so that going back to the map takes the short way. */
export function tidyYaw(yaw: number): number {
  const y = ((((yaw + 180) % 360) + 360) % 360) - 180;
  return y === 0 ? 0 : y;
}
export const tidyPitch = (pitch: number) => (pitch >= 90 ? 90 : Math.max(PITCH_MIN, pitch));

export interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}
/** The box around some places as the camera sees them, before scaling. */
export function boxOf(pts: readonly Vec3[], scale: number, c: Camera): Box {
  const b = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
  for (const [x, y, z] of pts) {
    const [X, Y] = project(toWorld(x, y, z, scale), c);
    b.x0 = Math.min(b.x0, X);
    b.x1 = Math.max(b.x1, X);
    b.y0 = Math.min(b.y0, Y);
    b.y1 = Math.max(b.y1, Y);
  }
  return b;
}
/** Fits a box into part of the frame. Returns the scale (pixels per unit) and the place function. */
export function fit(box: Box, into: { left: number; right: number; top: number; bottom: number }, scale: number, c: Camera): { u: number; at: Place } {
  const u = Math.min((into.right - into.left) / (box.x1 - box.x0), (into.bottom - into.top) / (box.y1 - box.y0));
  const [mx, my] = [(box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2];
  const [cx, cy] = [(into.left + into.right) / 2, (into.top + into.bottom) / 2];
  return {
    u,
    at: (x, y, z) => {
      const [X, Y] = project(toWorld(x, y, z, scale), c);
      return [cx + u * (X - mx), cy + u * (Y - my)];
    },
  };
}

type Spot = readonly [number, number];
/** E, N, W and S around the land, fading out as it tilts into the map (which has its own north arrow). */
export function Compass({ at, reach, z, camera, clampX }: { at: Place; reach: Point4; z: number; camera: Camera; clampX: readonly [number, number] }) {
  const fade = Math.min(1, Math.max(0, (camera.pitch - 60) / 25));
  if (fade >= 1) return null;
  const [e, n, w, s] = reach;
  return (["E", "N", "W", "S"] as const).map((t) => {
    const q = t === "E" ? e : t === "N" ? n : t === "W" ? w : s;
    // Behind the land a letter would be hidden.
    if (project([q[0] - (e[0] + w[0]) / 2, 0, -(q[1] - (n[1] + s[1]) / 2)], { yaw: camera.yaw, pitch: 0 })[2] < 0) return null;
    const [x, y] = at(q[0], q[1], z);
    return (
      <Txt key={t} x={Math.min(clampX[1], Math.max(clampX[0], x))} y={y + 3} size={11} opacity={1 - fade}>
        {t}
      </Txt>
    );
  });
}
type Point4 = readonly [Spot, Spot, Spot, Spot];

/** Turns the picture: a sideways drag, a drag up or down with the mouse, or the arrow keys. */
export function TurnArea({ frame, camera, onTurn, label }: { frame: { left: number; top: number; width: number; height: number }; camera: Camera; onTurn: (c: Camera) => void; label: string }) {
  const drag = useRef<{ x: number; y: number; from: Camera } | null>(null);
  const turn = (from: Camera, dx: number, dy: number) => onTurn({ yaw: tidyYaw(from.yaw + dx), pitch: Math.min(PITCH_MAX, Math.max(PITCH_MIN, from.pitch + dy)) });
  const down = (e: PointerEvent<SVGRectElement>) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, from: camera };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<SVGRectElement>) => {
    const d = drag.current;
    // A finger turns the picture sideways only: moving it up or down scrolls the page.
    if (d) turn(d.from, (e.clientX - d.x) * 0.4, e.pointerType === "touch" ? 0 : (e.clientY - d.y) * 0.4);
  };
  const stop = () => {
    drag.current = null;
  };
  const key = (e: KeyboardEvent<SVGRectElement>) => {
    const by = ({ ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] } as Record<string, Px>)[e.key];
    if (!by || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    turn(camera, by[0], by[1]);
  };
  return (
    <rect
      x={frame.left}
      y={frame.top}
      width={frame.width}
      height={frame.height}
      fill="transparent"
      stroke="none"
      tabIndex={0}
      role="application"
      aria-label={label}
      style={{ cursor: "grab" }}
      className="focus-visible:-outline-offset-4"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={stop}
      onPointerCancel={stop}
      onKeyDown={key}
      data-testid="turn-area"
    />
  );
}
