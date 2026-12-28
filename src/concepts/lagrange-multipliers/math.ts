// Pure math for the Lagrange multipliers page. No React, so Node can check it.
//
// One square of the map is 10 m wide. Hills: h = 12 − x² − A·y² meters, with A = 2 (oval) or 1 (round). A trail is all places where
// g(x, y) = c: either a straight line, g = ax + by, or a circle of radius r around (1, 0), g = (x − 1)² + y² and c = r².

import { num, pair, tidy } from "@/lib/math/terms";
import type { Camera } from "@/lib/project3d";
import type { Height, Point } from "@/lib/surface";

export type HillId = "oval" | "round";
export type TrailId = "line" | "loop";
export interface LagrangeState {
  hill: HillId;
  trail: TrailId;
  /** The straight trail ax + by = c. a and b are never both 0. */
  a: number;
  b: number;
  c: number;
  /** Radius of the round trail. */
  r: number;
  /** Where you are on the straight trail: the closest point plus t · (b, −a). */
  t: number;
  /** Where you are on the round trail, in degrees counterclockwise from its east. */
  turn: number;
  /** You always stand at the highest point of the trail. */
  follow: boolean;
  /** Heights are told in words. Off until the guess is made. */
  tell: boolean;
  /** The place on the straight trail that is closest to the summit. */
  closest: boolean;
  /** One more contour line: at the height `level`, or the one you stand on. */
  line: "none" | "level" | "under";
  level: number;
  /** ∇h and ∇g as arrows. */
  arrows: boolean;
  /** Every place where the two arrows line up. */
  spots: boolean;
  /** The trail x + y = 3 stays as a dashed line, to compare with. */
  ghost: boolean;
  /** The graph of your height along the trail. */
  graph: boolean;
  yaw: number;
  pitch: number;
}
export type LagrangeControl = "hill" | "trail" | "sides" | "c" | "shift" | "r" | "walk" | "level" | "next" | "marks" | "view" | "spin";

export const TOP = 12;
export const A: Record<HillId, number> = { oval: 2, round: 1 };
export const HILL_NAME: Record<HillId, string> = { oval: "Oval hill", round: "Round hill" };
export const REACH = 3.5;
export const HILLS: Record<HillId, Height> = { oval: (x, y) => TOP - x * x - 2 * y * y, round: (x, y) => TOP - x * x - y * y };
/** Heights are drawn this many times as tall as one square is wide. */
export const SCALE = 0.3;
/** From the northeast, where the trail of the story runs. */
export const THREE_D: Camera = { yaw: -128, pitch: 40 };
/** The round trail's center. */
export const CENTER: Point = [1, 0];

const rad = (d: number) => (d * Math.PI) / 180;
/** cos and sin without noise where they are 0, ±1/2 or ±1. */
const clean = (v: number) => (tidy(v) % 0.5 === 0 ? tidy(v) : v);

export const heightAt = (hill: HillId, [x, y]: Point) => tidy(HILLS[hill](x, y));
export const gradientAt = (hill: HillId, [x, y]: Point): Point => [tidy(-2 * x), tidy(-2 * A[hill] * y)];

type Trail = Pick<LagrangeState, "hill" | "trail" | "a" | "b" | "c" | "r">;
type Line = Pick<LagrangeState, "hill" | "a" | "b" | "c">;

/** ∇g: at a right angle to the trail. */
export const trailGradientAt = ({ trail, a, b }: Pick<LagrangeState, "trail" | "a" | "b">, [x, y]: Point): Point => (trail === "line" ? [a, b] : [tidy(2 * (x - CENTER[0])), tidy(2 * y)]);

/** ∇g is drawn at a half, a quarter or an eighth of its length, so that it is easy to see and still stays inside the picture. */
export function trailScale(k: Point): { by: number; text: string } {
  const len = Math.hypot(...k);
  return len < 1.5 ? { by: 1 / 2, text: "half" } : len < 2.9 ? { by: 1 / 4, text: "a quarter" } : { by: 1 / 8, text: "an eighth" };
}

// ---------- the straight trail ----------

/** The place closest to the summit, on the map. */
export function closestOf({ a, b, c }: Pick<Line, "a" | "b" | "c">): Point {
  const q = a * a + b * b;
  return [tidy((a * c) / q), tidy((b * c) / q)];
}
/** a² + b²/A: the highest point is (ac, bc/A) divided by this. */
const weight = ({ hill, a, b }: Pick<Line, "hill" | "a" | "b">) => a * a + (b * b) / A[hill];
/** The highest point, as steps t from the closest point. */
export const topStep = (s: Line) => tidy((s.a * s.b * s.c * (1 - 1 / A[s.hill])) / (weight(s) * (s.a * s.a + s.b * s.b)));
export const T_STEP = 0.05;
/** The trail from foot to foot of the hill. */
export function feetOf(s: Line): readonly [number, number] {
  const mid = topStep(s);
  const half = Math.sqrt(Math.max(0, TOP - (s.c * s.c) / weight(s)) / (s.b * s.b + A[s.hill] * s.a * s.a));
  return [mid - half, mid + half];
}
/** The same in whole steps, for the slider. */
export function stepRange(s: Line): readonly [number, number] {
  const [lo, hi] = feetOf(s);
  return [tidy(Math.ceil(tidy(lo / T_STEP)) * T_STEP), tidy(Math.floor(tidy(hi / T_STEP)) * T_STEP)];
}
export const C_STEP = 0.5;
/** The largest c, in steps of 0.5, for which the trail still crosses the hill. */
export const cMax = (s: Pick<Line, "hill" | "a" | "b">) => (Math.ceil(tidy(Math.sqrt(TOP * weight(s)) / C_STEP)) - 1) * C_STEP;

/** "x + y = 3", "2x − y = −1.5" */
export function trailText({ a, b, c }: Pick<Line, "a" | "b" | "c">): string {
  let out = "";
  for (const [v, t] of [[a, "x"], [b, "y"]] as const) {
    if (v === 0) continue;
    const size = Math.abs(v) === 1 ? "" : num(Math.abs(v));
    out += out === "" ? `${v < 0 ? "−" : ""}${size}${t}` : ` ${v < 0 ? "−" : "+"} ${size}${t}`;
  }
  return `${out} = ${num(c)}`;
}

// ---------- on the trail ----------

export function placeOn(s: Trail, at: number): Point {
  if (s.trail === "line") {
    const [x, y] = closestOf(s);
    return [tidy(x + at * s.b), tidy(y - at * s.a)];
  }
  // Not rounded: 2 − (√3)² has to come out exact.
  return [CENTER[0] + s.r * clean(Math.cos(rad(at))), CENTER[1] + s.r * clean(Math.sin(rad(at)))];
}
/** Your position along the trail: t or turn. */
export const atOf = (s: Pick<LagrangeState, "trail" | "t" | "turn">) => (s.trail === "line" ? s.t : s.turn);
export const placeOf = (s: LagrangeState) => placeOn(s, atOf(s));
export const heightOf = (s: LagrangeState) => heightAt(s.hill, placeOf(s));

/** What each candidate is, among all places of its trail. */
export type SpotKind = "highest" | "lowest" | "small";
export const SPOT: Record<SpotKind, string> = { highest: "the highest point of the trail", lowest: "the lowest height on the trail", small: "a small top: higher than the trail on both sides of it, but not the highest point" };
export interface Spot {
  /** t or turn */
  at: number;
  p: Point;
  h: number;
  lambda: number;
  kind: SpotKind;
}
/**
 * All places where ∇h = λ∇g. A straight trail has one, its highest point. On the round trail the height is a quadratic in cos(turn):
 * its ends give two places, and on the oval hill with r > 1 its lowest point, cos(turn) = 1/r, gives two more.
 */
export function spotsOf(s: Trail): Spot[] {
  const spot = (at: number, kind: SpotKind): Spot => {
    const p = placeOn(s, at);
    const [g, k] = [gradientAt(s.hill, p), trailGradientAt(s, p)];
    return { at, p, h: heightAt(s.hill, p), lambda: tidy((g[0] * k[0] + g[1] * k[1]) / (k[0] * k[0] + k[1] * k[1])), kind };
  };
  if (s.trail === "line") return [spot(topStep(s), "highest")];
  if (s.hill === "oval" && s.r > 1) {
    const d = tidy((Math.acos(1 / s.r) * 180) / Math.PI);
    return [spot(0, "small"), spot(d, "lowest"), spot(180, "highest"), spot(tidy(360 - d), "lowest")];
  }
  return [spot(0, "lowest"), spot(180, "highest")];
}
export const topOf = (s: Trail): Spot => spotsOf(s).find((q) => q.kind === "highest")!;
/** The candidate you stand on, if any. */
export const spotHere = (s: LagrangeState): Spot | undefined => spotsOf(s).find((q) => Math.abs(q.at - (atOf(s) % 360)) < 1e-9);
/** Walks on to the next candidate. */
export function nextSpot(s: LagrangeState): Partial<LagrangeState> {
  const spots = spotsOf(s);
  const q = spots.find((k) => k.at > atOf(s) + 1e-9) ?? spots[0];
  return s.trail === "line" ? { t: q.at } : { turn: q.at };
}
/** Slider values land exactly on a candidate that is less than half a step away. */
export function snapAt(s: LagrangeState, v: number, step: number): number {
  return spotsOf(s).find((q) => Math.abs(q.at - v) <= step / 2 + 1e-9)?.at ?? v;
}

/** Which way the height goes if you walk on (t or turn grows). Exactly 0 only at a candidate. */
export function ahead(s: LagrangeState): "up" | "down" | "level" {
  if (spotHere(s)) return "level";
  const p = placeOf(s);
  const g = gradientAt(s.hill, p);
  const [dx, dy] = s.trail === "line" ? [s.b, -s.a] : [-p[1], p[0] - CENTER[0]];
  return g[0] * dx + g[1] * dy > 0 ? "up" : "down";
}

/** How many places of the straight trail have height z. */
export function meets(s: Line, z: number): 0 | 1 | 2 {
  const d = tidy(TOP - (s.c * s.c) / weight(s) - z);
  return d > 0 ? 2 : d === 0 ? 1 : 0;
}
/** Where they are, as t. */
export function meetSteps(s: Line, z: number): number[] {
  const n = meets(s, z);
  const mid = topStep(s);
  const half = Math.sqrt(Math.max(0, TOP - (s.c * s.c) / weight(s) - z) / (s.b * s.b + A[s.hill] * s.a * s.a));
  return n === 0 ? [] : n === 1 ? [mid] : [mid - half, mid + half];
}

// ---------- the story's trail, moved ----------

export const C0 = 3;
export const SHIFT_STEP = 0.03;
/** Moving x + y = 3 to x + y = c on the oval hill: what λ = −4 says about the change of the top, and what it is. */
export const shiftOf = (c: number) => ({ move: tidy(c - C0), predicted: tidy(-4 * (c - C0)), real: tidy((-2 * (c * c - C0 * C0)) / 3) });

// ---------- directions ----------

const WINDS = ["E", "ENE", "NE", "NNE", "N", "NNW", "NW", "WNW", "W", "WSW", "SW", "SSW", "S", "SSE", "SE", "ESE"];
/** The nearest of the 16 compass points. */
export const windOf = ([x, y]: Point) => WINDS[(Math.round((Math.atan2(y, x) * 8) / Math.PI) + 16) % 16];

// ---------- state ----------

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export function normalize(next: LagrangeState, prev?: LagrangeState): LagrangeState {
  // Without a and b there is no trail: the last change that would do that is not made.
  const s = next.a === 0 && next.b === 0 ? { ...next, a: prev?.a || prev?.b ? prev.a : 1, b: prev?.a || prev?.b ? prev.b : 1 } : { ...next };
  const m = cMax(s);
  s.c = clamp(s.c, -m, m);
  s.pitch = s.pitch >= 90 ? 90 : clamp(s.pitch, 20, 90);
  if (s.follow) return s.trail === "line" ? { ...s, t: topStep(s) } : { ...s, turn: 180 };
  const [lo, hi] = stepRange(s);
  return { ...s, t: clamp(s.t, Math.min(lo, topStep(s)), Math.max(hi, topStep(s))), turn: clamp(s.turn, 0, 360) };
}
export function interpolate(from: LagrangeState, to: LagrangeState, k: number): LagrangeState {
  const lerp = (a: number, b: number) => a + (b - a) * k;
  // On the controls' own grids while something moves, so every number beside the picture stays short.
  const grid = (a: number, b: number, step: number) => (a === b ? b : tidy(Math.round(lerp(a, b) / step) * step));
  const s: LagrangeState = {
    ...to,
    c: grid(from.c, to.c, SHIFT_STEP),
    t: from.trail === to.trail ? grid(from.t, to.t, 0.02) : to.t,
    turn: from.trail === to.trail ? grid(from.turn, to.turn, 1) : to.turn,
    level: grid(from.level, to.level, 0.05),
    yaw: lerp(from.yaw, to.yaw),
    pitch: lerp(from.pitch, to.pitch),
  };
  return s.follow && s.trail === "line" ? { ...s, t: topStep(s) } : s;
}
export const initialState: LagrangeState = {
  hill: "oval",
  trail: "line",
  a: 1,
  b: 1,
  c: 3,
  r: 2,
  t: -0.5,
  turn: 90,
  follow: false,
  tell: true,
  closest: true,
  line: "none",
  level: 3,
  arrows: true,
  spots: false,
  ghost: false,
  graph: true,
  yaw: 0,
  pitch: 90,
};
export const pointText = ([x, y]: Point) => pair(x, y);
