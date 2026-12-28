// Pure math for the divergence and curl page. No React, so Node can check it.
//
// Lengths are in meters and speeds in meters per second. The stream is 2 m wide and flows east at 1 − y² m/s.
// A tiny wheel turns at half the curl. In the linear flows and in the stream that holds for a wheel of any size.

import { WHIRL, clamp, linear, linearFlow, snap, type Field, type Matrix, type Point } from "@/lib/field";
import { tidy } from "@/lib/math/terms";

export type FlowId = "stream" | "linear" | "tub" | "hill";
export interface CurlState {
  flow: FlowId;
  /** The linear flow (ax + by, cx + dy). */
  a: number;
  b: number;
  c: number;
  d: number;
  /** Where the wheel starts. */
  at: Point;
  /** Center of the square of dye, 1 m by 1 m, at the start. */
  drop: Point;
  /** The clock, as a part of the flow's time span (0 to 1). */
  k: number;
  wheel: boolean;
  /** Wheels halfway to both banks and in the middle, instead of one. */
  trio: boolean;
  dye: boolean;
  /** A straight row of floats across the stream. */
  floats: boolean;
  /** The picture drifts along with the wheel. */
  relative: boolean;
  /** Side of the small box to walk around. 0: no box. */
  box: number;
  /** The wheel's path, with the wheel at every quarter. */
  trail: boolean;
  tell: boolean;
}
export type CurlControl = "clock" | "view" | "box" | "place" | "circle" | "spread" | "all";

export const FLOW_NAME: Record<FlowId, string> = { stream: "Stream", linear: "Linear flow", tub: "Bathtub drain", hill: "Oval hill" };
export const HILL: Matrix = [-2, 0, 0, -4];
export const SPRING: Matrix = [1, 0, 0, 1];
type Flow = Pick<CurlState, "flow" | "a" | "b" | "c" | "d">;
/** The matrix of a linear flow, null for the stream and the bathtub. */
export const matrixOf = (s: Flow): Matrix | null => (s.flow === "linear" ? [s.a, s.b, s.c, s.d] : s.flow === "hill" ? HILL : null);
export const setMatrix = ([a, b, c, d]: Matrix) => ({ a, b, c, d });

export function fieldOf(s: Flow): Field {
  const m = matrixOf(s);
  if (m) return linear(m);
  if (s.flow === "stream") return (x, y) => [1 - y * y, 0];
  return (x, y) => {
    const r2 = x * x + y * y;
    return [-y / r2, x / r2];
  };
}
/** ∂P/∂x + ∂Q/∂y. The same everywhere in all these flows. */
export function divOf(s: Flow): number {
  const m = matrixOf(s);
  return m ? m[0] + m[3] : 0;
}
/** ∂Q/∂x − ∂P/∂y at a place. */
export function curlAt(s: Flow, [, y]: Point): number {
  const m = matrixOf(s);
  return m ? m[2] - m[1] : s.flow === "stream" ? tidy(2 * y) : 0;
}
/** All drops go around in closed loops: then one time span is one lap. */
export const goesAround = (s: Flow) => {
  const m = matrixOf(s);
  return s.flow === "tub" || (m !== null && m[0] + m[3] === 0 && m[0] * m[3] - m[1] * m[2] > 0);
};
/** Seconds that the clock covers. */
export function spanOf(s: Flow): number {
  const m = matrixOf(s);
  if (s.flow === "stream") return 6;
  if (m && goesAround(s)) return (2 * Math.PI) / Math.sqrt(m[0] * m[3] - m[1] * m[2]);
  return s.flow === "tub" ? 2 * Math.PI : 1;
}
export const timeOf = (s: CurlState) => tidy(s.k * spanOf(s));

/** Where a drop that starts at p is after t seconds. All in closed form. */
export function flowMap(s: Flow, t: number): (p: Point) => Point {
  const m = matrixOf(s);
  if (m) return linearFlow(m, t);
  if (s.flow === "stream") return ([x, y]) => [x + (1 - y * y) * t, y];
  return ([x, y]) => {
    const w = t / (x * x + y * y);
    return [x * Math.cos(w) - y * Math.sin(w), x * Math.sin(w) + y * Math.cos(w)];
  };
}
/** How fast a tiny wheel turns, in radians per second. In all these flows the curl stays the same along a drop's way. */
export const rateAt = (s: Flow, p: Point) => curlAt(s, p) / 2;
/** How far the wheel has turned, in degrees, counterclockwise. */
export const turnedBy = (s: CurlState, p: Point = s.at) => tidy((rateAt(s, p) * s.k * spanOf(s) * 180) / Math.PI);
export const wheelAt = (s: CurlState, p: Point = s.at): Point => (s.k === 0 ? p : flowMap(s, timeOf(s))(p));

/** The dye starts as 1 square meter. Its area grows by the factor e^(divergence · time), because the divergence is the same everywhere. */
export const dyeArea = (s: CurlState) => (divOf(s) === 0 ? 1 : Math.exp(divOf(s) * timeOf(s)));
export function dyeShape(s: CurlState, n = 24): Point[] {
  const [x, y] = s.drop;
  const corners: Point[] = [[x - 0.5, y - 0.5], [x + 0.5, y - 0.5], [x + 0.5, y + 0.5], [x - 0.5, y + 0.5]];
  const edge = corners.flatMap((p, i) => {
    const q = corners[(i + 1) % 4];
    return Array.from({ length: n }, (_, j): Point => [p[0] + ((q[0] - p[0]) * j) / n, p[1] + ((q[1] - p[1]) * j) / n]);
  });
  return edge.map(flowMap(s, timeOf(s)));
}

/** A walk around the box in the stream, counterclockwise: what each side adds (south, east, north, west). */
export function boxSides(s: Pick<CurlState, "at" | "box">): { south: number; east: number; north: number; west: number; total: number; area: number; ratio: number } {
  const [h, y] = [s.box, s.at[1]];
  const speed = (v: number) => 1 - v * v;
  const south = tidy(speed(y - h / 2) * h);
  const north = tidy(-speed(y + h / 2) * h);
  const area = tidy(h * h);
  const total = tidy(south + north);
  return { south, east: 0, north, west: 0, total, area, ratio: tidy(total / area) };
}

/** Where wheel and dye start when a flow is picked in Explore, so that they stay in view for a while. */
export const PLACES: Record<FlowId, Pick<CurlState, "at" | "drop" | "k">> = {
  linear: { at: [1, 0.5], drop: [-0.75, -0.5], k: 0.4 },
  stream: { at: [-2, 0.5], drop: [-1.5, -0.25], k: 0.4 },
  tub: { at: [1, 0.5], drop: [-0.75, -0.5], k: 0.4 },
  hill: { at: [2, 1.25], drop: [-1.5, -0.75], k: 0.4 },
};

export const spinWord = (rate: number) => (rate > 0 ? "counterclockwise" : rate < 0 ? "clockwise" : "not at all");

// ---------- state ----------

const LIMIT = 2;
export const STREAM_Y = 0.75;
export function normalize(next: CurlState, prev?: CurlState): CurlState {
  const whole = (v: number) => clamp(Math.round(v), -LIMIT, LIMIT);
  const s = { ...next, k: clamp(next.k, 0, 1), a: whole(next.a), b: whole(next.b), c: whole(next.c), d: whole(next.d) };
  // In the stream everything stays between the banks. At the drain there is no arrow, and no wheel.
  if (s.flow === "stream") return { ...s, at: [s.at[0], clamp(s.at[1], -STREAM_Y, STREAM_Y)], drop: [s.drop[0], clamp(s.drop[1], -0.5, 0.5)] };
  if (s.flow === "tub") return { ...s, dye: false, at: Math.hypot(...s.at) < 0.5 ? (prev && Math.hypot(...prev.at) >= 0.5 ? prev.at : [1, 0]) : s.at };
  return s;
}
export function interpolate(from: CurlState, to: CurlState, k: number): CurlState {
  return { ...to, k: from.k === to.k ? to.k : snap(from.k + (to.k - from.k) * k, 0.005) };
}
export const initialState: CurlState = {
  flow: "linear",
  a: 1,
  b: -1,
  c: 1,
  d: 0,
  ...PLACES.linear,
  wheel: true,
  trio: false,
  dye: true,
  floats: false,
  relative: false,
  box: 0,
  trail: true,
  tell: true,
};
export const isWhirl = (s: Flow) => s.flow === "linear" && WHIRL.every((v, i) => v === [s.a, s.b, s.c, s.d][i]);
export const isSpring = (s: Flow) => s.flow === "linear" && SPRING.every((v, i) => v === [s.a, s.b, s.c, s.d][i]);
