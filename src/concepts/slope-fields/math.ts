// Pure math for the slope fields page. No React, so Node can check it.
//
// Four rules y′ = f(t, y), each with an exact formula for its solution curves. Starting points sit on a grid (tea: whole minutes and
// steps of 5 °C; the others: halves). A value gets "=" only when the formula gives a plain decimal; everything with e in it gets "≈".

import { fmt } from "@/lib/format";
import { fraction } from "@/lib/math/exact";
import { eulerWalk } from "@/lib/math/ode";

export type FieldId = "tea" | "t" | "y" | "ty";
export type Point = readonly [number, number];

export interface SlopeState {
  field: FieldId;
  /** One to three starting points, each with its solution curve. */
  starts: readonly Point[];
  /** The dot on the first curve. */
  clock: number;
  /** Draw the part of each curve that is still to come (and the part before the start). */
  future: boolean;
  /** Tea only. 0: 30 minutes. 1: the first 10 minutes. 2: the last 2 of these 10 minutes. */
  zoom: number;
  /** A point that shows its slope, with a row of arrows at the same height. */
  probe: Point | null;
  /** Euler's method from the first start: n steps, `walked` of them drawn (0 to 1). */
  euler: boolean;
  n: number;
  walked: number;
  /** Marks where the gap to the room has halved, again and again. */
  halves: boolean;
  /** The point (2, 3), for the challenge. */
  pin: boolean;
}

export type SlopeControl = "field" | "starts" | "clock" | "probe" | "euler" | "n" | "curves" | "zoom";

export const ROOM = 20;
export const N_MAX = 100;
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

// ---------- the four rules ----------

export interface FieldSpec {
  /** "y′ = t" */
  label: string;
  tex: string;
  f: (t: number, y: number) => number;
  /** The solution curve through (t0, y0). */
  solve: (t0: number, y0: number) => (t: number) => number;
  /** Is the curve's value at t a plain decimal (no e in it)? */
  plain: (t0: number, y0: number, t: number) => boolean;
  /** Range and grid of starting points, and of the clock. */
  t: readonly [number, number];
  y: readonly [number, number];
  step: readonly [number, number];
  /** Euler's method covers this much time. */
  horizon: number;
  starts: readonly Point[];
  clock: number;
}

export const FIELDS: Record<FieldId, FieldSpec> = {
  tea: {
    label: "T′ = −0.1(T − 20)",
    tex: "T' = -0.1\\,(T - 20)",
    f: (_, y) => -0.1 * (y - ROOM),
    solve: (t0, y0) => (t) => ROOM + (y0 - ROOM) * Math.exp((t0 - t) / 10),
    plain: (t0, y0, t) => y0 === ROOM || t === t0,
    t: [0, 30],
    y: [0, 100],
    step: [1, 5],
    horizon: 10,
    starts: [[0, 90]],
    clock: 10,
  },
  t: {
    label: "y′ = t",
    tex: "y' = t",
    f: (t) => t,
    solve: (t0, y0) => (t) => y0 + (t * t - t0 * t0) / 2,
    plain: () => true,
    t: [-3, 3],
    y: [-3, 3],
    step: [0.5, 0.5],
    horizon: 2,
    starts: [[0, 0]],
    clock: 2,
  },
  y: {
    label: "y′ = y",
    tex: "y' = y",
    f: (_, y) => y,
    solve: (t0, y0) => (t) => y0 * Math.exp(t - t0),
    plain: (t0, y0, t) => y0 === 0 || t === t0,
    t: [-3, 3],
    y: [-3, 3],
    step: [0.5, 0.5],
    horizon: 2,
    starts: [[0, 1]],
    clock: 1,
  },
  ty: {
    label: "y′ = t − y",
    tex: "y' = t - y",
    f: (t, y) => t - y,
    solve: (t0, y0) => (t) => t - 1 + (y0 - t0 + 1) * Math.exp(t0 - t),
    plain: (t0, y0, t) => y0 === t0 - 1 || t === t0,
    t: [-3, 3],
    y: [-3, 3],
    step: [0.5, 0.5],
    horizon: 2,
    starts: [[-2, 2]],
    clock: 2,
  },
};
/** Extra starting points, offered when more curves are shown. */
export const EXTRA_STARTS: Record<FieldId, readonly Point[]> = {
  tea: [[0, 40], [0, 5]],
  t: [[0, -2], [0, 1.5]],
  y: [[0, -1], [0, -2.5]],
  ty: [[-2, -1], [0, 2]],
};
export const FIELD_IDS: readonly FieldId[] = ["tea", "t", "y", "ty"];

/** A starting point on its grid. */
export function snapPoint(field: FieldId, [t, y]: Point): [number, number] {
  const s = FIELDS[field];
  const r = (v: number, step: number, [lo, hi]: readonly [number, number]) => {
    const w = clamp(Math.round(v / step) * step, lo, hi);
    return w === 0 ? 0 : w;
  };
  return [r(t, s.step[0], s.t), r(y, s.step[1], s.y)];
}
const onGrid = (field: FieldId, p: Point) => {
  const q = snapPoint(field, p);
  return q[0] === p[0] && q[1] === p[1];
};

// ---------- values as text ----------

export interface Value {
  value: number;
  /** "45.75" */
  text: string;
  /** "= 20", "≈ 45.75" */
  full: string;
  exact: boolean;
}
function valueOf(value: number, exact: boolean): Value {
  const f = fmt(value);
  const ok = exact && !f.approx;
  return { value, text: f.text, full: `${ok ? "=" : "≈"} ${f.text}`, exact: ok };
}
/** "20", "≈ 45.75" */
export const plainText = (v: Value) => (v.exact ? v.text : v.full);
/** "90", "≈ 87.3" while something moves. */
export const num = (x: number) => plainText(valueOf(x, true));

/** The slope at a point. */
export const slopeAt = (field: FieldId, [t, y]: Point): Value => {
  const raw = FIELDS[field].f(t, y);
  // Every rule turns plain decimals into plain decimals. On the grid, rounding removes float noise like −3.0000000000000004.
  return valueOf(onGrid(field, [t, y]) ? Math.round(raw * 1e6) / 1e6 || 0 : raw, true);
};
/** The solution through `start` at time t. */
export function curveAt(field: FieldId, start: Point, t: number): Value {
  const s = FIELDS[field];
  const exact = onGrid(field, start) && s.plain(start[0], start[1], t);
  return valueOf(s.solve(start[0], start[1])(t), exact);
}

export const walkOf = (s: SlopeState) => {
  const f = FIELDS[s.field];
  return eulerWalk(f.f, s.starts[0][0], s.starts[0][1], f.horizon / s.n, s.n);
};
/** Whole steps drawn so far. */
export const stepsDone = (s: SlopeState) => Math.min(s.n, Math.floor(s.walked * s.n + 1e-9));
/** Where Euler's walk stands after k steps. */
export const eulerAt = (s: SlopeState, k: number): Value => valueOf(walkOf(s)[k][1], onGrid(s.field, s.starts[0]));
export const endTime = (s: SlopeState) => s.starts[0][0] + FIELDS[s.field].horizon;
/** True value minus Euler's value at the end. */
export function missOf(s: SlopeState): Value {
  const truth = curveAt(s.field, s.starts[0], endTime(s));
  const euler = eulerAt(s, s.n);
  const d = truth.value - euler.value;
  // Two plain decimals differ by a plain decimal; float noise is removed first.
  return truth.exact && euler.exact ? valueOf(Math.round(d * 1e9) / 1e9 || 0, true) : valueOf(d, false);
}
/** "1", "1/2 = 0.5", "2/13 ≈ 0.1538" */
export const stepText = (s: SlopeState) => fraction(FIELDS[s.field].horizon, s.n)!.full;

/** The time in which the gap to the room halves: 10 · ln 2 minutes. */
export const HALF_TIME = 10 * Math.LN2;

// ---------- the picture's window ----------

export type Window = { x: readonly [number, number]; y: readonly [number, number] };
const TEA_WINDOWS: readonly Window[] = [
  { x: [-1, 31], y: [-4, 104] },
  { x: [-0.3, 10.9], y: [28, 95] },
  { x: [7.9, 10.45], y: [43.2, 53.2] },
];
const PLAIN_WINDOW: Window = { x: [-3.35, 3.35], y: [-3.35, 3.35] };
export function windowOf({ field, zoom }: Pick<SlopeState, "field" | "zoom">): Window {
  if (field !== "tea") return PLAIN_WINDOW;
  const i = Math.min(1, Math.floor(zoom));
  const [a, b, t] = [TEA_WINDOWS[i], TEA_WINDOWS[i + 1], zoom - i];
  const mix = (p: readonly [number, number], q: readonly [number, number]) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t] as const;
  return { x: mix(a.x, b.x), y: mix(a.y, b.y) };
}

// ---------- text ----------

/** "After 10 minutes", "After ≈ 3.42 minutes" */
export const minutesText = (t: number) => `${num(t)} ${t === 1 ? "minute" : "minutes"}`;
/** "3 °C", "≈ 45.75 °C" */
export const degreesText = (v: Value) => `${plainText(v)} °C`;

// ---------- state ----------

/** What changes when another rule is chosen: its own starting point and clock. */
export const fieldDefaults = (field: FieldId): Partial<SlopeState> => ({ field, starts: FIELDS[field].starts, clock: FIELDS[field].clock, zoom: 0, halves: false, probe: null });

export function normalize(next: SlopeState): SlopeState {
  const f = FIELDS[next.field];
  const first = next.starts[0];
  // Euler's method has to end inside the picture's time range.
  const latest = f.t[1] - f.horizon;
  const starts = next.euler && first[0] > latest ? [[latest, first[1]] as const, ...next.starts.slice(1)] : next.starts;
  return { ...next, starts, clock: clamp(next.clock, f.t[0], f.t[1]), zoom: next.field === "tea" ? clamp(next.zoom, 0, 2) : 0, n: clamp(Math.round(next.n), 1, N_MAX), walked: clamp(next.walked, 0, 1) };
}

export function interpolate(from: SlopeState, to: SlopeState, k: number): SlopeState {
  const lerp = (a: number, b: number) => a + (b - a) * k;
  // Moving numbers go in short decimals (a fraction of a pixel each), so the texts beside them stay readable and mostly exact.
  const short = (a: number, b: number, per: number) => Math.round(lerp(a, b) * per) / per;
  const probe = from.probe && to.probe ? ([short(from.probe[0], to.probe[0], 10), short(from.probe[1], to.probe[1], 10)] as const) : to.probe;
  return { ...to, probe, clock: short(from.clock, to.clock, 100), zoom: lerp(from.zoom, to.zoom), walked: lerp(from.walked, to.walked) };
}

export const initialState: SlopeState = { field: "tea", starts: [[0, 90]], clock: 10, future: true, zoom: 0, probe: null, euler: false, n: 10, walked: 1, halves: false, pin: true };
