// Pure math for the chain rule page. No React, so Node can check it.
//
// One square of the map is 10 m wide. Hills: h = 12 − x² − a·y² meters, with a = 2 (oval) or 1 (round). You walk either a circle
// around the summit or a straight line through (2, 1), at 2 or 4 squares a minute. Time is in minutes.

import { num, tidy } from "@/lib/math/terms";
import type { Camera } from "@/lib/project3d";
import type { Height, Point } from "@/lib/surface";

export type HillId = "oval" | "round";
export type PathId = "circle" | "line";
export interface ChainState {
  hill: HillId;
  path: PathId;
  /** Radius of the circle, in squares. */
  r: number;
  /** Direction of the straight path, in degrees counterclockwise from east. */
  dir: number;
  /** 1: counterclockwise. −1: clockwise. Only for the circle. */
  way: 1 | -1;
  /** Squares per minute. */
  speed: 2 | 4;
  /** How far around the circle you have walked from the east, in degrees, 0 to 360. */
  turn: number;
  /** Where you are on the straight path, in squares from (2, 1). */
  along: number;
  /** The graph of your height, drawn as far as you have walked. */
  graph: boolean;
  /** The gradient and your velocity as arrows. */
  arrows: boolean;
  /** One small step, split into its two parts. */
  step: boolean;
  yaw: number;
  pitch: number;
}
export type ChainControl = "hill" | "path" | "r" | "dir" | "way" | "speed" | "walk" | "view" | "spin" | "arrows";

export const TOP = 12;
export const A: Record<HillId, number> = { oval: 2, round: 1 };
export const HILL_NAME: Record<HillId, string> = { oval: "Oval hill", round: "Round hill" };
export const REACH = 3.5;
export const HILLS: Record<HillId, Height> = { oval: (x, y) => TOP - x * x - 2 * y * y, round: (x, y) => TOP - x * x - y * y };
/** Heights are drawn this many times as tall as one square is wide. */
export const SCALE = 0.3;
export const THREE_D: Camera = { yaw: -32, pitch: 38 };
/** The straight path goes through here. */
export const VIA: Point = [2, 1];
/** Where the small step starts: 3-4-5 numbers, so every value is a plain decimal. */
export const STEP_TURN = (Math.atan2(1.6, 1.2) * 180) / Math.PI;
export const STEP_MIN = 0.1;

const rad = (d: number) => (d * Math.PI) / 180;
const cos = (d: number) => tidy(Math.cos(rad(d)));
const sin = (d: number) => tidy(Math.sin(rad(d)));
/** cos and sin without noise at multiples of 90°, and in full precision elsewhere. */
const unit = (d: number): Point => [cos(d) % 0.5 === 0 ? cos(d) : Math.cos(rad(d)), sin(d) % 0.5 === 0 ? sin(d) : Math.sin(rad(d))];

export const heightAt = (hill: HillId, [x, y]: Point) => HILLS[hill](x, y);
export const gradientAt = (hill: HillId, [x, y]: Point): Point => [tidy(-2 * x) === 0 ? 0 : -2 * x, tidy(y) === 0 ? 0 : -2 * A[hill] * y];

type Where = Pick<ChainState, "hill" | "path" | "r" | "dir" | "way" | "turn" | "along" | "speed">;

/** Your compass direction from the summit on the circle. */
export const angleOf = ({ way, turn }: Pick<ChainState, "way" | "turn">) => (((way * turn) % 360) + 360) % 360;
/** Where you are. */
export function placeOf(s: Where): Point {
  if (s.path === "line") {
    const [c, d] = unit(s.dir);
    return [VIA[0] + s.along * c, VIA[1] + s.along * d];
  }
  const [c, d] = unit(angleOf(s));
  return [s.r * c, s.r * d];
}
/** The way you walk, as an arrow of length 1. */
export function headingOf(s: Where): Point {
  if (s.path === "line") return unit(s.dir);
  const [c, d] = unit(angleOf(s));
  return [s.way * -d || 0, s.way * c || 0];
}
export function velocityOf(s: Where): Point {
  const [a, b] = headingOf(s);
  return [tidy(s.speed * a), tidy(s.speed * b)];
}
export const heightOf = (s: Where) => tidy(heightAt(s.hill, placeOf(s)));
/** Meters up per square of the path: gradient · heading. */
export function slopeOf(s: Where): number {
  const [gx, gy] = gradientAt(s.hill, placeOf(s));
  const [a, b] = headingOf(s);
  return tidy(gx * a + gy * b);
}
/** Meters up per minute: gradient · velocity. */
export const rateOf = (s: Where) => tidy(slopeOf(s) * s.speed);

// ---------- the walk ----------

/** Squares in one lap, and minutes. */
export const lapLength = (r: number) => 2 * Math.PI * r;
export const lapTime = ({ r, speed }: Pick<ChainState, "r" | "speed">) => lapLength(r) / speed;
/** Minutes since the start of the lap. */
export const timeOf = (s: Pick<ChainState, "r" | "speed" | "turn">) => (rad(s.turn) * s.r) / s.speed;

export const ALONG_STEP = 0.25;
/** The straight path from foot to foot, in whole steps of 0.25 from (2, 1). */
export function alongRange(hill: HillId, dir: number): readonly [number, number] {
  const [c, d] = unit(dir);
  const a = A[hill];
  // 12 − (2 + sc)² − a(1 + sd)² = 0
  const [p, q, k] = [c * c + a * d * d, 2 * c * VIA[0] + 2 * a * d * VIA[1], VIA[0] ** 2 + a * VIA[1] ** 2 - TOP];
  const root = Math.sqrt(q * q - 4 * p * k);
  const out = (v: number) => Math.trunc(tidy(v / ALONG_STEP)) * ALONG_STEP;
  return [out((-q - root) / (2 * p)) || 0, out((-q + root) / (2 * p)) || 0];
}
/** Highest and lowest place on the circle. */
export const circleRange = (hill: HillId, r: number): readonly [number, number] => [TOP - r * r, TOP - A[hill] * r * r];

const NAMES: Record<number, string> = { 0: "east", 45: "northeast", 90: "north", 135: "northwest", 180: "west", 225: "southwest", 270: "south", 315: "southeast", 360: "east" };
/** "northwest", or "150°" */
export const dirText = (deg: number) => NAMES[deg] ?? `${num(tidy(deg))}°`;

// ---------- state ----------

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export function normalize(next: ChainState): ChainState {
  const [lo, hi] = alongRange(next.hill, next.dir);
  return { ...next, turn: clamp(next.turn, 0, 360), along: clamp(next.along, lo, hi), pitch: next.pitch >= 90 ? 90 : clamp(next.pitch, 20, 90) };
}
export function interpolate(from: ChainState, to: ChainState, k: number): ChainState {
  const lerp = (a: number, b: number) => a + (b - a) * k;
  return {
    ...to,
    // Whole degrees while walking, so every number beside the picture stays short.
    turn: from.turn === to.turn ? to.turn : Math.round(lerp(from.turn, to.turn)),
    along: from.along === to.along ? to.along : tidy(Math.round(lerp(from.along, to.along) * 20) / 20),
    yaw: lerp(from.yaw, to.yaw),
    pitch: lerp(from.pitch, to.pitch),
  };
}
export const initialState: ChainState = {
  hill: "oval",
  path: "circle",
  r: 2,
  dir: 30,
  way: 1,
  speed: 2,
  turn: 60,
  along: 0,
  graph: true,
  arrows: true,
  step: false,
  yaw: 0,
  pitch: 90,
};
