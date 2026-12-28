// Pure math for the Green's theorem page. No React, so Node can check it.
//
// One square of the map is 10 m wide, so one square of area is 100 m². Totals are counted in squares.

import { clamp, clipToSquare, linear, mix, routeLength, same, sidesOf, signedArea, snap, upTo, wedge, type Field, type Matrix, type Piece, type Point } from "@/lib/field";
import { tidy } from "@/lib/math/terms";

export type GreenFieldId = "half" | "dy" | "dx" | "whirl" | "source";
export type ModeId = "polygon" | "circle" | "stream" | "machine";
export interface GreenState {
  mode: ModeId;
  /** The corners, in the order of a counterclockwise walk around the field of the story. */
  pts: readonly Point[];
  /** Walk the other way around. */
  back: boolean;
  field: GreenFieldId;
  /** Where the triangles are measured from (field "half" only). */
  tower: Point;
  /** Triangles between the tower and the sides. */
  wedges: boolean;
  /** How far around you are, 0 to 1. */
  s: number;
  /** Cut into pieces along the grid. */
  pieces: boolean;
  /** How far the pieces are pulled apart, 0 to 1. */
  gap: number;
  /** Coordinates at the corners. */
  names: boolean;
  /** What each side adds. */
  sides: boolean;
  arrows: boolean;
  /** Radius of the circle in the whirlpool. */
  r: number;
  /** South and north side of the loop in the stream. */
  low: number;
  high: number;
  /** How far the tracer of the machine is, 0 to 1. */
  trace: number;
  /** A map with room for a tower outside. */
  wide: boolean;
  tell: boolean;
}
export type GreenControl = "walk" | "radius" | "gap" | "loop" | "tower" | "trace" | "all";

export const PENTAGON: readonly Point[] = [[0, 0], [4, 0], [5, 3], [2, 5], [0, 3]];

// ---------- fields ----------

export const FIELD_IDS: readonly GreenFieldId[] = ["half", "dy", "dx", "whirl", "source"];
const MATRIX: Record<GreenFieldId, Matrix> = { half: [0, -0.5, 0.5, 0], dy: [0, 0, 1, 0], dx: [0, -1, 0, 0], whirl: [0, -1, 1, 0], source: [1, 0, 0, 1] };
export const FIELD_NAME: Record<GreenFieldId, string> = { half: "(−y, x)/2", dy: "(0, x)", dx: "(−y, 0)", whirl: "(−y, x)", source: "(x, y)" };
export const FIELD_TEX: Record<GreenFieldId, string> = { half: "\\tfrac12(-y,\\, x)", dy: "(0,\\, x)", dx: "(-y,\\, 0)", whirl: "(-y,\\, x)", source: "(x,\\, y)" };
export const curlOf = (id: GreenFieldId) => MATRIX[id][2] - MATRIX[id][1];
type Arrows = Pick<GreenState, "field" | "tower" | "wedges">;
/** The place where the arrows are 0: the tower, if there is one, otherwise (0, 0). */
export const towerOf = (s: Arrows): Point => (s.field === "half" && s.wedges ? s.tower : [0, 0]);
export function fieldOf(s: Arrows): Field {
  const f = linear(MATRIX[s.field]);
  const [a, b] = towerOf(s);
  return (x, y) => f(x - a, y - b);
}

// ---------- the walk around the field ----------

type Walk = Pick<GreenState, "pts" | "back">;
/** The corners in the order in which you walk them. */
export const walkOf = ({ pts, back }: Walk): Point[] => (back ? [pts[0], ...pts.slice(1).reverse()] : [...pts]);
export const routeOf = (s: Walk): Piece[] => sidesOf(walkOf(s)).filter(([a, b]) => !same(a, b)).map(([a, b]) => ({ kind: "leg", a, b }));
/** Total along a straight side: the arrow in its middle, times the side. Exact for these fields, because they are linear. */
export function alongSide(s: Arrows, a: Point, b: Point): number {
  const m = mix(a, b, 0.5);
  const [P, Q] = fieldOf(s)(m[0], m[1]);
  return tidy(P * (b[0] - a[0]) + Q * (b[1] - a[1]));
}
export const sideTotals = (s: GreenState): number[] => sidesOf(walkOf(s)).map(([a, b]) => alongSide(s, a, b));
export const totalAround = (s: GreenState): number => tidy(sideTotals(s).reduce((x, v) => x + v, 0));
export const totalSoFar = (s: GreenState): number => (s.s >= 1 ? totalAround(s) : tidy(upTo(routeOf(s), s.s).reduce((x, q) => x + (q.kind === "leg" ? alongSide(s, q.a, q.b) : 0), 0)));
export const areaOf = (s: Walk): number => signedArea(walkOf(s));
export const lengthAround = (s: Walk) => routeLength(routeOf(s));
/** What each side adds with the tower at a place: signed triangles. */
export const wedgesOf = (s: Pick<GreenState, "pts" | "back" | "tower">): number[] => sidesOf(walkOf(s)).map(([a, b]) => wedge(a, b, s.tower));

// ---------- pieces on the grid ----------

/** The part of the field in every square of the grid. For a field without crossings. */
export function piecesOf(pts: readonly Point[]): Point[][] {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const out: Point[][] = [];
  for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++)
    for (let x = Math.floor(Math.min(...xs)); x < Math.max(...xs); x++) {
      const piece = clipToSquare(pts, x, y, 1);
      if (piece.length > 2 && Math.abs(signedArea(piece)) > 1e-9) out.push(piece);
    }
  return out;
}

/**
 * How often the walk goes around each part of the ground: flat pieces between two heights, each with its number of
 * counterclockwise turns. Clockwise counts negative.
 */
export function groundOf(walk: readonly Point[]): { shape: Point[]; turns: number }[] {
  const sides = sidesOf(walk);
  const heights = walk.map((p) => p[1]);
  sides.forEach(([a, b], i) =>
    sides.slice(i + 1).forEach(([c, d]) => {
      const den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
      if (Math.abs(den) < 1e-12) return;
      const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den;
      const u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / den;
      if (t > 0 && t < 1 && u > 0 && u < 1) heights.push(a[1] + (b[1] - a[1]) * t);
    }),
  );
  const levels = [...heights].sort((p, q) => p - q).filter((v, i, all) => i === 0 || v - all[i - 1] > 1e-9);
  const out: { shape: Point[]; turns: number }[] = [];
  for (let i = 0; i + 1 < levels.length; i++) {
    const [y0, y1] = [levels[i], levels[i + 1]];
    const mid = (y0 + y1) / 2;
    const xAt = ([a, b]: readonly [Point, Point], y: number) => a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
    const cuts = sides.filter(([a, b]) => Math.min(a[1], b[1]) < mid && mid < Math.max(a[1], b[1])).sort((p, q) => xAt(p, mid) - xAt(q, mid));
    let turns = 0;
    for (let j = 0; j + 1 < cuts.length; j++) {
      // Passing a side that goes down, from west to east, you enter ground that lies to the left of the walk.
      turns += cuts[j][1][1] < cuts[j][0][1] ? 1 : -1;
      const shape: Point[] = [[xAt(cuts[j], y0), y0], [xAt(cuts[j + 1], y0), y0], [xAt(cuts[j + 1], y1), y1], [xAt(cuts[j], y1), y1]];
      if (turns !== 0 && signedArea(shape) > 1e-9) out.push({ shape, turns });
    }
  }
  return out;
}

// ---------- the loop in the stream, 3 m long ----------

export const LOOP = 3;
const speed = (y: number) => 1 - y * y;
export const loopSides = ({ low, high }: Pick<GreenState, "low" | "high">) => ({ south: tidy(LOOP * speed(low)), north: tidy(-LOOP * speed(high)) });
/** Curl 2y, added up over the loop: 3 · (high² − low²). */
export const loopTotal = ({ low, high }: Pick<GreenState, "low" | "high">) => tidy(LOOP * (high * high - low * low));
/** The curl inside, north and south of the middle. */
export const loopParts = ({ low, high }: Pick<GreenState, "low" | "high">) => ({ north: tidy(LOOP * (Math.max(high, 0) ** 2 - Math.max(low, 0) ** 2)), south: tidy(LOOP * (Math.min(high, 0) ** 2 - Math.min(low, 0) ** 2)) });

// ---------- the machine (a planimeter with two arms) ----------

export const POLE: Point = [-2, -3];
export const ARMS = { pole: 5.5, tracer: 6 } as const;
/** Where the small wheel sits on the tracer arm, from the joint. Any place gives the same reading after a full lap. */
export const WHEEL = 0.3;
export function jointOf(tip: Point): Point {
  const [dx, dy] = [tip[0] - POLE[0], tip[1] - POLE[1]];
  const d = Math.hypot(dx, dy);
  const x = (ARMS.pole ** 2 - ARMS.tracer ** 2 + d * d) / (2 * d);
  const y = Math.sqrt(ARMS.pole ** 2 - x * x);
  return [POLE[0] + (dx * x - dy * y) / d, POLE[1] + (dy * x + dx * y) / d];
}
export const tipAt = (k: number): Point => {
  const u = clamp(k, 0, 1) * 5;
  const i = Math.min(4, Math.floor(u));
  return mix(PENTAGON[i], PENTAGON[(i + 1) % 5], u - i);
};
/** How far the wheel has rolled: only the part of its motion across the arm counts. Added up in small steps. */
const STEPS = 4000;
export function rollTable(steps = STEPS, wheel = WHEEL): number[] {
  const out = [0];
  let last: { w: Point; n: Point } | null = null;
  for (let i = 0; i <= steps; i++) {
    const tip = tipAt(i / steps);
    const j = jointOf(tip);
    const n: Point = [-(tip[1] - j[1]) / ARMS.tracer, (tip[0] - j[0]) / ARMS.tracer];
    const w = mix(j, tip, wheel);
    if (last) out.push(out[out.length - 1] + ((w[0] - last.w[0]) * (n[0] + last.n[0]) + (w[1] - last.w[1]) * (n[1] + last.n[1])) / 2);
    last = { w, n };
  }
  return out;
}
let table: number[] | null = null;
/** Roll times arm length, in squares. After the full lap it is exactly the area. */
export function readingAt(k: number): number {
  if (k <= 0) return 0;
  if (k >= 1) return signedArea(PENTAGON);
  table ??= rollTable();
  return ARMS.tracer * table[Math.round(k * STEPS)];
}

// ---------- state ----------

export const REACH = { from: -1, to: 5 } as const;
export const onMap = ([x, y]: Point): Point => [clamp(snap(x, 0.5), REACH.from, REACH.to), clamp(snap(y, 0.5), REACH.from, REACH.to)];
export function normalize(next: GreenState, prev?: GreenState): GreenState {
  const s = { ...next, s: clamp(next.s, 0, 1), gap: clamp(next.gap, 0, 1), trace: clamp(next.trace, 0, 1) };
  // The loop keeps a height of at least a quarter meter.
  if (s.high - s.low < 0.25) return prev && prev.low === s.low ? { ...s, high: s.low + 0.25 > 1 ? 1 : s.low + 0.25, low: Math.min(s.low, 0.75) } : { ...s, low: Math.max(-1, s.high - 0.25), high: Math.max(s.high, -0.75) };
  return s;
}
export function interpolate(from: GreenState, to: GreenState, k: number): GreenState {
  const go = (a: number, b: number, step: number) => (a === b ? b : snap(a + (b - a) * k, step));
  return {
    ...to,
    s: go(from.s, to.s, 0.005),
    gap: go(from.gap, to.gap, 0.01),
    trace: go(from.trace, to.trace, 0.005),
    r: go(from.r, to.r, 0.05),
    low: go(from.low, to.low, 0.05),
    high: go(from.high, to.high, 0.05),
    tower: same(from.tower, to.tower) ? to.tower : [go(from.tower[0], to.tower[0], 0.1), go(from.tower[1], to.tower[1], 0.1)],
  };
}
export const initialState: GreenState = {
  mode: "polygon",
  pts: PENTAGON,
  back: false,
  field: "half",
  tower: [2, 2],
  wedges: false,
  s: 1,
  pieces: false,
  gap: 0,
  names: true,
  sides: true,
  arrows: true,
  r: 1,
  low: 0,
  high: 1,
  trace: 0,
  wide: true,
  tell: true,
};
