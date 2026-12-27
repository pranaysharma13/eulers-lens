"use client";

import { Text, useTransformContext, vec } from "mafs";
import { cssVar, type PaletteName } from "@/lib/palette";

type Vec = [number, number];

/** Compass directions as you read them on screen: "n" puts the label above its point. */
export type Attach = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

/**
 * Mafs's Text puts an "n" label below its point and an "s" label above it (y grows downward in SVG), and
 * both need about 16 px to clear the point. This turns a compass direction into what Mafs expects.
 */
function mafsAttach(attach: Attach | undefined, dist: number): { attach: Attach | undefined; attachDistance: number } {
  if (!attach) return { attach, attachDistance: dist };
  const flipped = attach.replace("n", "S").replace("s", "n").replace("S", "s") as Attach;
  return { attach: flipped, attachDistance: /[ns]/.test(attach) ? Math.max(dist, 16) : dist };
}

/** One label at a fixed place beside a point (centered on it without `attach`). */
export function Label({ at, text, color, attach, dist = 10, size = 14 }: { at: Vec; text: string; color: PaletteName; attach?: Attach; dist?: number; size?: number }) {
  return (
    <Text x={at[0]} y={at[1]} {...mafsAttach(attach, dist)} color={cssVar(color)} size={size} svgTextProps={{ pointerEvents: "none" }}>
      {text}
    </Text>
  );
}

/** The direction pointing away from the origin: where a label sits beside the tip of an arrow. */
export function tipAttach([x, y]: Vec): Attach {
  const ns = y > 0.3 ? "n" : y < -0.3 ? "s" : "";
  const ew = x > 0.3 ? "e" : x < -0.3 ? "w" : "";
  return ((ns + ew) || "n") as Attach;
}

export interface PlaneLabel {
  at: Vec;
  text: string;
  color: PaletteName;
  /** The preferred side. Another side is used only when this one is taken or leaves the picture. */
  attach: Attach;
  /** Pixels between the point and the text (default 8). */
  gap?: number;
  size?: number;
  opacity?: number;
  /** Leave the label out when no side is free, instead of drawing it over another label. */
  optional?: boolean;
  /** Put a patch of the page's paper behind the text, for pictures full of lines or arrows. */
  solid?: boolean;
}

interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

const DIRS: Record<Attach, Vec> = { n: [0, -1], ne: [1, -1], e: [1, 0], se: [1, 1], s: [0, 1], sw: [-1, 1], w: [-1, 0], nw: [-1, -1] };
const RING: readonly Attach[] = ["n", "ne", "e", "se", "s", "sw", "w", "nw"];

/** Line height as a fraction of the font size. */
const LINE_H = 0.95;
/** A close estimate of a text's width in Geist, in pixels: narrow characters count less. */
const textWidth = (text: string, size: number) =>
  size * [...text].reduce((w, c) => w + (/[ .,:·'()|il1]/.test(c) ? 0.33 : /[mwMW]/.test(c) ? 0.85 : 0.6), 0);
/** Tick numbers drawn by Mafs: 16 px, centered 5 px below the x-axis or starting 5 px right of the y-axis. */
const TICK_SIZE = 16;
/** Room kept beside a tick number, so "run = 8" never reads as "run = 84". */
const TICK_PAD = 7;
/** Half the size of a drawn point, in pixels. */
const POINT_R = 7;

/** What each kind of clash costs. Only a clash with another label can hide an optional label. */
const COST = { label: 1000, edge: 400, point: 60, tick: 45, line: 16, axis: 6, turn: 4, far: 6 };

const overlap = (a: Box, b: Box) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));

/** Does the segment p–q pass through the box? (Liang–Barsky clipping) */
function crosses([px, py]: Vec, [qx, qy]: Vec, b: Box): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = qx - px;
  const dy = qy - py;
  for (const [d, m] of [
    [-dx, px - b.x0],
    [dx, b.x1 - px],
    [-dy, py - b.y0],
    [dy, b.y1 - py],
  ]) {
    if (d === 0) {
      if (m < 0) return false;
    } else {
      const t = m / d;
      if (d < 0) t0 = Math.max(t0, t);
      else t1 = Math.min(t1, t);
      if (t0 > t1) return false;
    }
  }
  return true;
}

interface PlaneLabelsProps {
  /** Most important first: earlier labels get their preferred side. */
  items: readonly PlaneLabel[];
  /** The visible part of the plane, so labels stay inside it. */
  view: { x: [number, number]; y: [number, number] };
  /** Points and segments the labels should keep clear of, when there is room. */
  points?: readonly Vec[];
  segments?: readonly (readonly [Vec, Vec])[];
  /** Spacing of the axis numbers Mafs draws (omit when there are no Mafs axes). */
  ticks?: { x: number; y: number };
}

/**
 * Labels that keep out of each other's way. Each one takes the free side closest to the side it asks for:
 * inside the picture, off the other labels, and, when possible, off points, axis numbers and lines.
 * The same state always gives the same places.
 */
export function PlaneLabels({ items, view, points = [], segments = [], ticks }: PlaneLabelsProps) {
  const { viewTransform } = useTransformContext();
  const px = (p: Vec): Vec => vec.transform(p, viewTransform) as Vec;
  const [left, top] = px([view.x[0], view.y[1]]);
  const [right, bottom] = px([view.x[1], view.y[0]]);

  const pointBoxes = points.map((p) => {
    const [x, y] = px(p);
    return { at: p, x0: x - POINT_R, x1: x + POINT_R, y0: y - POINT_R, y1: y + POINT_R };
  });
  const lines = segments.map(([p, q]) => [px(p), px(q)] as const);
  const axes: (readonly [Vec, Vec])[] = [];
  const tickBoxes: Box[] = [];
  if (ticks) {
    axes.push([px([view.x[0], 0]), px([view.x[1], 0])], [px([0, view.y[0]]), px([0, view.y[1]])]);
    const width = (v: number) => textWidth(String(v), TICK_SIZE);
    for (let v = Math.ceil(view.x[0] / ticks.x) * ticks.x; v <= view.x[1]; v += ticks.x) {
      if (Math.abs(v) < ticks.x / 2) continue;
      const x = px([v, 0])[0];
      tickBoxes.push({ x0: x - width(v) / 2 - TICK_PAD, x1: x + width(v) / 2 + TICK_PAD, y0: 5, y1: 5 + TICK_SIZE * 0.8 });
    }
    for (let v = Math.ceil(view.y[0] / ticks.y) * ticks.y; v <= view.y[1]; v += ticks.y) {
      if (Math.abs(v) < ticks.y / 2) continue;
      const y = px([0, v])[1];
      tickBoxes.push({ x0: 5, x1: 5 + width(v) + TICK_PAD, y0: y - TICK_SIZE * 0.4, y1: y + TICK_SIZE * 0.4 });
    }
  }

  const placed: Box[] = [];
  const drawn = items.flatMap((l) => {
    const size = l.size ?? 14;
    const w = textWidth(l.text, size);
    const h = size * LINE_H;
    const [ax, ay] = px(l.at);
    const start = RING.indexOf(l.attach);
    // A label's own point is cleared by its gap, so only the other points count.
    const others = pointBoxes.filter((b) => b.at[0] !== l.at[0] || b.at[1] !== l.at[1]);
    let best: { cost: number; clash: boolean; x: number; y: number; box: Box; dir: Vec } | null = null;
    for (const far of [0, 1]) {
      for (let k = 0; k < RING.length; k++) {
        const dir = DIRS[RING[(start + k) % RING.length]];
        const turn = Math.min(k, RING.length - k);
        const gap = (l.gap ?? 8) + far * 14;
        const step = dir[0] !== 0 && dir[1] !== 0 ? gap * 0.75 : gap;
        // The text's near edge sits `step` from the point; its middle line is at y.
        const x = ax + dir[0] * step;
        const y = ay + dir[1] * (step + h / 2);
        const x0 = dir[0] > 0 ? x : dir[0] < 0 ? x - w : x - w / 2;
        const box: Box = { x0, x1: x0 + w, y0: y - h / 2, y1: y + h / 2 };
        const clash = placed.some((b) => overlap(box, b) > 0);
        const out = Math.max(0, left + 3 - box.x0) + Math.max(0, box.x1 - right + 3) + Math.max(0, top + 3 - box.y0) + Math.max(0, box.y1 - bottom + 3);
        const cost =
          placed.reduce((s, b) => s + (overlap(box, b) > 0 ? COST.label + overlap(box, b) : 0), 0) +
          (out > 0 ? COST.edge + out * 10 : 0) +
          others.filter((b) => overlap(box, b) > 0).length * COST.point +
          tickBoxes.filter((b) => overlap(box, b) > 0).length * COST.tick +
          lines.filter(([p, q]) => crosses(p, q, box)).length * COST.line +
          axes.filter(([p, q]) => crosses(p, q, box)).length * COST.axis +
          turn * COST.turn +
          far * COST.far;
        if (!best || cost < best.cost) best = { cost, clash, x, y, box, dir };
      }
    }
    if (!best || (best.clash && l.optional)) return [];
    placed.push(best.box);
    return [{ l, size, ...best }];
  });

  return (
    <>
      {drawn.map(({ l, box }, i) => l.solid && <rect key={`${i}-patch`} x={box.x0 - 2} y={box.y0} width={box.x1 - box.x0 + 4} height={box.y1 - box.y0} rx={4} style={{ fill: "var(--el-surface)", fillOpacity: 0.86, stroke: "none" }} pointerEvents="none" />)}
      {drawn.map(({ l, size, x, y, dir }, i) => (
        <text
          key={`${i}-${l.text}`}
          x={x}
          y={y}
          fontSize={size}
          dominantBaseline="central"
          textAnchor={dir[0] > 0 ? "start" : dir[0] < 0 ? "end" : "middle"}
          className="mafs-shadow"
          style={{ fill: cssVar(l.color) }}
          pointerEvents="none"
          opacity={l.opacity}
          data-plane-label=""
        >
          {l.text}
        </text>
      ))}
    </>
  );
}
