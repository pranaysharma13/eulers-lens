// Pure math for the double integrals page. No React, so Node can check it.
//
// One square of the map is 10 m wide, heights are in meters. A block is one square of the map, 1 m tall: 100 m³. A tile is one square
// wide and 1 m tall, so an upright slice with A tiles that is one square thick holds A blocks.
//
// Cone, hill and dome stand on the oval x² + 2y² ≤ 12 and are 12 m tall, so all three fit into the same can. With q = (x² + 2y²)/12
// their heights are 12(1 − √q), 12(1 − q) and 12√(1 − q). The landscape is z = xy over 0 ≤ x ≤ 2, 0 ≤ y ≤ 3.

import { num, tidy } from "@/lib/math/terms";
import type { Camera } from "@/lib/project3d";
import type { Point } from "@/lib/surface";

export type OvalId = "cone" | "hill" | "dome";
export type ShapeId = OvalId | "land";
/** solid: the shape itself, which can sink level. three: cone, hill and dome side by side, cut level. */
export type Mode = "solid" | "boxes" | "upright" | "level" | "flat" | "three";
/** The coordinate that stays fixed in an upright slice. */
export type Axis = "x" | "y";
export type GridId = 1 | 2 | 3 | 4;
export interface DoubleState {
  shape: ShapeId;
  mode: Mode;
  /** Boxes along one side of a square. */
  grid: GridId;
  axis: Axis;
  /** Where the upright slice is. The slices from the south (or west) up to it are drawn. */
  cut: number;
  /** Height of the level slice. */
  z: number;
  /** 0: the shape as it is. 1: leveled inside its can. The volume never changes. */
  sink: number;
  /** Height of the flat block to compare with. */
  flat: number;
  yaw: number;
  pitch: number;
}
export type DoubleControl = "shape" | "mode" | "grid" | "axis" | "cut" | "z" | "sink" | "flat" | "spin";

export const OVALS: readonly OvalId[] = ["cone", "hill", "dome"];
export const SHAPE_NAME: Record<ShapeId, string> = { hill: "Oval hill", cone: "Cone", dome: "Dome", land: "Landscape xy" };
/** "the hill" */
export const THE: Record<ShapeId, string> = { hill: "the hill", cone: "the cone", dome: "the dome", land: "the landscape" };
export const TOP: Record<ShapeId, number> = { hill: 12, cone: 12, dome: 12, land: 6 };
export const SCALE = 0.3;
/** From the southeast. */
export const FRONT: Camera = { yaw: -28, pitch: 30 };
/** From the northeast: both kinds of upright slices come toward you. */
export const SLICED: Camera = { yaw: -132, pitch: 30 };
/** The landscape rises toward the northeast, so there you have to look down more steeply to see its top. */
export const cameraFor = (shape: ShapeId, mode: Mode): Camera => (mode !== "upright" ? FRONT : shape === "land" ? { ...SLICED, pitch: 50 } : SLICED);

/** Half the length of the oval from west to east, and from south to north. */
export const [RX, RY] = [Math.sqrt(12), Math.sqrt(6)];
/** The landscape's rectangle. */
export const LAND = { x: 2, y: 3 } as const;
const isOval = (s: ShapeId): s is OvalId => s !== "land";

/** 0 where the shape has no ground. */
export function heightAt(shape: ShapeId, x: number, y: number): number {
  if (!isOval(shape)) return x * y;
  const q = (x * x + 2 * y * y) / 12;
  if (q >= 1) return 0;
  return shape === "hill" ? 12 - x * x - 2 * y * y : shape === "cone" ? 12 * (1 - Math.sqrt(q)) : 12 * Math.sqrt(1 - q);
}

// ---------- exact values ----------

export const BASE_OVAL = 6 * Math.SQRT2 * Math.PI;
export const baseArea = (shape: ShapeId) => (isOval(shape) ? BASE_OVAL : 6);
export const CAN = 12 * BASE_OVAL;
/** Volume divided by base area. */
export const AVERAGE: Record<ShapeId, number> = { cone: 4, hill: 6, dome: 8, land: 1.5 };
export const volumeOf = (shape: ShapeId) => (isOval(shape) ? AVERAGE[shape] * BASE_OVAL : 9);
export const FRACTION: Record<OvalId, string> = { cone: "1/3", hill: "1/2", dome: "2/3" };
export const VOLUME_TEXT: Record<ShapeId, string> = { cone: "24√2 π ≈ 106.6", hill: "36√2 π ≈ 159.9", dome: "48√2 π ≈ 213.3", land: "9" };

// ---------- boxes ----------

export interface Box {
  x: number;
  y: number;
  h: number;
}
/** One box for every small square whose center is on the shape, as tall as the shape is there. (x, y) is its southwest corner. */
export function boxesOf(shape: ShapeId, grid: GridId): Box[] {
  const w = 1 / grid;
  const [x0, x1, y0, y1] = isOval(shape) ? [-4, 4, -3, 3] : [0, LAND.x, 0, LAND.y];
  const out: Box[] = [];
  for (let j = 0; j < (y1 - y0) * grid; j++) {
    for (let i = 0; i < (x1 - x0) * grid; i++) {
      const [x, y] = [x0 + i * w, y0 + j * w];
      const h = heightAt(shape, x + w / 2, y + w / 2);
      if (h > 0) out.push({ x, y, h });
    }
  }
  return out;
}
export const boxSum = (shape: ShapeId, grid: GridId) => tidy(boxesOf(shape, grid).reduce((a, b) => a + b.h, 0) / (grid * grid));
/** How far the boxes are off, in percent of the volume. */
export const boxError = (shape: ShapeId, grid: GridId) => tidy(100 * (boxSum(shape, grid) / volumeOf(shape) - 1));
export const GRID_TEXT: Record<GridId, string> = { 1: "1", 2: "1/2", 3: "1/3", 4: "1/4" };

// ---------- upright slices ----------

export const CUT_STEP = 0.1;
/** Where the shape begins and ends along the direction in which its slices are added. */
export const extent = (shape: ShapeId, axis: Axis): readonly [number, number] => (isOval(shape) ? (axis === "x" ? [-RX, RX] : [-RY, RY]) : [0, LAND[axis]]);
/** The same in whole steps, for the slider. */
export const cutRange = (shape: ShapeId, axis: Axis): readonly [number, number] => (isOval(shape) ? (axis === "x" ? [-3.4, 3.4] : [-2.4, 2.4]) : [0, LAND[axis]]);

/** Area of the slice at x = cut or y = cut, in tiles. */
export function sliceArea(shape: ShapeId, axis: Axis, cut: number): number {
  // xy with one of them fixed: a triangle.
  if (!isOval(shape)) return tidy(axis === "x" ? (cut * LAND.y * LAND.y) / 2 : (cut * LAND.x * LAND.x) / 2);
  const k2 = axis === "x" ? cut * cut : 2 * cut * cut;
  const w = Math.sqrt(Math.max(0, 12 - k2));
  if (w === 0) return 0;
  // Along the slice, h depends on s with s² + k² ≤ 12. For a fixed x, s = √2 y.
  const area = shape === "hill" ? (4 / 3) * w ** 3 : shape === "dome" ? (RX * Math.PI * w * w) / 2 : 12 * w - (k2 === 0 ? 0 : RX * k2 * Math.asinh(w / Math.sqrt(k2)));
  return tidy(axis === "x" ? area / Math.SQRT2 : area);
}
/** Volume of all slices from the start up to the cut, in blocks. */
export function volumeUpTo(shape: ShapeId, axis: Axis, cut: number): number {
  if (!isOval(shape)) return tidy(axis === "x" ? (cut * cut * LAND.y ** 2) / 4 : (cut * cut * LAND.x ** 2) / 4);
  const t = Math.min(1, Math.max(-1, cut / extent(shape, axis)[1]));
  const V = volumeOf(shape);
  // The share of the volume west of (or south of) the cut.
  if (shape === "hill") return tidy(V * (0.5 + (t * (5 - 2 * t * t) * Math.sqrt(1 - t * t) + 3 * Math.asin(t)) / (3 * Math.PI)));
  if (shape === "dome") return tidy(V * (0.5 + (3 * t - t ** 3) / 4));
  // The cone, by Simpson's rule in the angle, where the slice area is smooth.
  const [n, half] = [200, extent("cone", axis)[1]];
  const end = Math.asin(t);
  const f = (a: number) => sliceArea("cone", axis, half * Math.sin(a)) * half * Math.cos(a);
  let sum = f(0) + f(end);
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f((end * i) / n);
  return tidy(V / 2 + (sum * end) / n / 3);
}

// ---------- level slices ----------

export const Z_STEP = 0.5;
/** Size of the slice at height z compared with the base, for the three shapes in the can. */
export function shareAt(shape: OvalId, z: number): number {
  const v = Math.min(1, Math.max(0, z / 12));
  return shape === "hill" ? 1 - v : shape === "cone" ? (1 - v) ** 2 : 1 - v * v;
}
/** Area of the level slice, in squares. */
export function levelArea(shape: ShapeId, z: number): number {
  if (isOval(shape)) return tidy(BASE_OVAL * shareAt(shape, z));
  return z <= 0 ? 6 : z >= 6 ? 0 : tidy(6 - z - z * Math.log(6 / z));
}
/** Volume below height z, in blocks. */
export function volumeBelow(shape: ShapeId, z: number): number {
  if (!isOval(shape)) return z <= 0 ? 0 : tidy(6 * z - (z * z * Math.log(6 / z)) / 2 - (3 * z * z) / 4);
  const v = Math.min(1, Math.max(0, z / 12));
  const part = shape === "hill" ? v - (v * v) / 2 : shape === "cone" ? (1 - (1 - v) ** 3) / 3 : v - v ** 3 / 3;
  return tidy(CAN * part);
}

// ---------- the sinking shape ----------

/** Every height moves the same part of its way to the average, so the volume stays. */
export const sunk = (shape: ShapeId, h: number, sink: number) => (1 - sink) * h + sink * AVERAGE[shape];

// ---------- outlines ----------

/** The oval whose area is `share` of the base, or its part up to a cut. Counterclockwise, starting and ending at the cut. */
export function oval(share: number, axis?: Axis, cut = 0, n = 64): Point[] {
  const r = Math.sqrt(share);
  if (r === 0) return [];
  const at = (a: number): Point => [RX * r * Math.cos(a), RY * r * Math.sin(a)];
  const t = axis ? cut / ((axis === "x" ? RX : RY) * r) : 1;
  if (t <= -1) return [];
  if (t >= 1) return Array.from({ length: n + 1 }, (_, i) => at((2 * Math.PI * i) / n));
  // x ≤ cut is the arc from acos(t) to 2π − acos(t). y ≤ cut is the arc from π − asin(t) to 2π + asin(t).
  const [from, to] = axis === "x" ? [Math.acos(t), 2 * Math.PI - Math.acos(t)] : [Math.PI - Math.asin(t), 2 * Math.PI + Math.asin(t)];
  return Array.from({ length: n + 1 }, (_, i) => at(from + ((to - from) * i) / n));
}

// ---------- state ----------

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export function normalize(next: DoubleState): DoubleState {
  const [lo, hi] = cutRange(next.shape, next.axis);
  const top = TOP[next.shape];
  return { ...next, cut: clamp(next.cut, lo, hi), z: clamp(next.z, 0, top), flat: clamp(next.flat, 0, top), sink: clamp(next.sink, 0, 1), pitch: clamp(next.pitch, 20, 80) };
}
export function interpolate(from: DoubleState, to: DoubleState, k: number): DoubleState {
  const lerp = (a: number, b: number) => a + (b - a) * k;
  const grid = (a: number, b: number, step: number) => (a === b ? b : tidy(Math.round(lerp(a, b) / step) * step));
  return {
    ...to,
    cut: from.axis === to.axis && from.shape === to.shape ? grid(from.cut, to.cut, 0.05) : to.cut,
    z: grid(from.z, to.z, 0.1),
    sink: grid(from.sink, to.sink, 0.01),
    flat: grid(from.flat, to.flat, 0.05),
    yaw: lerp(from.yaw, to.yaw),
    pitch: lerp(from.pitch, to.pitch),
  };
}
export const initialState: DoubleState = { shape: "hill", mode: "boxes", grid: 1, axis: "y", cut: 0, z: 3, sink: 0, flat: 3, ...FRONT };

/** "≈ 42.16 tiles", "1 block" */
export const amount = (v: number, unit: string) => `${num(v)} ${unit}${num(v) === "1" ? "" : "s"}`;
