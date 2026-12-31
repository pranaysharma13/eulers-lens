// Pure math for the continuity concept. No imports, so Node can run it directly.

export type ContFnId = "square" | "hole" | "sign" | "blowup" | "abs";
export type ContMode = "graph" | "bisect" | "temp";

/** How f behaves at its point of interest c. */
export type BreakKind = "none" | "corner" | "removable" | "jump" | "infinite";

export interface ContFn {
  id: ContFnId;
  label: string;
  tex: string;
  /** The point of interest. */
  c: number;
  /** f away from c (never called at c for "hole", "blowup"). */
  f: (x: number) => number;
  /** Left and right limits at c (null: f grows without bound). */
  leftLimit: number | null;
  rightLimit: number | null;
  /** f(c) when it is fixed by the formula; for "hole" it comes from the state (patch). */
  valueAtC: number | null;
  viewBox: { x: [number, number]; y: [number, number] };
  xStep: number;
  yStep: number;
}

export const CONT_FUNCTIONS: Record<ContFnId, ContFn> = {
  square: {
    id: "square",
    label: "x²",
    tex: "x^2",
    c: 1,
    f: (x) => x * x,
    leftLimit: 1,
    rightLimit: 1,
    valueAtC: 1,
    viewBox: { x: [-2.2, 2.2], y: [-0.8, 4.6] },
    xStep: 1,
    yStep: 1,
  },
  hole: {
    id: "hole",
    label: "(x² − 1)/(x − 1)",
    tex: "\\frac{x^2 - 1}{x - 1}",
    c: 1,
    f: (x) => (x * x - 1) / (x - 1),
    leftLimit: 2,
    rightLimit: 2,
    valueAtC: null,
    viewBox: { x: [-1.6, 3.6], y: [-1.2, 4.6] },
    xStep: 1,
    yStep: 1,
  },
  sign: {
    id: "sign",
    label: "sgn x",
    tex: "\\operatorname{sgn} x",
    c: 0,
    f: (x) => (x < 0 ? -1 : x > 0 ? 1 : 0),
    leftLimit: -1,
    rightLimit: 1,
    valueAtC: 0,
    viewBox: { x: [-2.6, 2.6], y: [-1.9, 1.9] },
    xStep: 1,
    yStep: 1,
  },
  blowup: {
    id: "blowup",
    label: "1/x²",
    tex: "\\frac{1}{x^2}",
    c: 0,
    f: (x) => 1 / (x * x),
    leftLimit: null,
    rightLimit: null,
    valueAtC: null,
    viewBox: { x: [-2.6, 2.6], y: [-1.2, 11] },
    xStep: 1,
    yStep: 2,
  },
  abs: {
    id: "abs",
    label: "|x|",
    tex: "|x|",
    c: 0,
    f: Math.abs,
    leftLimit: 0,
    rightLimit: 0,
    valueAtC: 0,
    viewBox: { x: [-2.6, 2.6], y: [-0.8, 2.9] },
    xStep: 1,
    yStep: 1,
  },
};

export const CONT_FN_IDS: readonly ContFnId[] = ["square", "hole", "sign", "blowup", "abs"];

/** Range and grid of the value you can give the hole function at x = 1. */
export const PATCH_RANGE: [number, number] = [0, 4];
export const PATCH_STEP = 0.25;

/** Bisection of x² − 2 on [1, 2]: every endpoint is a binary fraction, exact in floating point. */
export const BISECT_START: [number, number] = [1, 2];
export const bisectF = (x: number) => x * x - 2;
/** At most this many halvings (width 2⁻¹²). */
export const MAX_HALVINGS = 12;

/** The temperature day: fixed ends, five readings in between that you drag (°C, on a 0.5 grid). */
export const TEMP_START = { t: 6, T: 10 } as const;
export const TEMP_END = { t: 12, T: 24 } as const;
export const TEMP_TIMES = [7, 8, 9, 10, 11] as const;
export const TEMP_TARGET = 17;
export const TEMP_RANGE: [number, number] = [4, 30];
export const TEMP_STEP = 0.5;
export type Temps = readonly [number, number, number, number, number];
/** A made-up day used in the story (not data). */
export const STORY_TEMPS: Temps = [11, 12.5, 15, 18.5, 21.5];

export interface ContState {
  mode: ContMode;
  fn: ContFnId;
  /** The pen's x: the graph is drawn from the left edge of the view up to here. */
  pen: number;
  /** Hole function only: whether f(1) is defined, and its value. */
  patchOn: boolean;
  patch: number;
  /** Current bisection interval. */
  lo: number;
  hi: number;
  temps: Temps;
}

export type ContControl = "mode" | "function" | "pen" | "patch" | "bisect" | "temps";

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function roundTo(x: number, step: number): number {
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  const r = Number((Math.round(x / step) * step).toFixed(decimals));
  return r === 0 ? 0 : r;
}

export const penStart = (fn: ContFnId) => CONT_FUNCTIONS[fn].viewBox.x[0];
export const penEnd = (fn: ContFnId) => CONT_FUNCTIONS[fn].viewBox.x[1];

/** f(c) given the state: the formula's value, or the patch for the hole function. */
export function valueAtC(fn: ContFnId, patchOn: boolean, patch: number): number | null {
  if (fn === "hole") return patchOn ? patch : null;
  return CONT_FUNCTIONS[fn].valueAtC;
}

/** The two-sided limit at c, when it exists (finite and both sides agree). */
export function limitAtC(fn: ContFnId): number | null {
  const { leftLimit: l, rightLimit: r } = CONT_FUNCTIONS[fn];
  return l !== null && r !== null && l === r ? l : null;
}

/** The three conditions at c, and the kind of break if any. */
export function classify(fn: ContFnId, patchOn: boolean, patch: number) {
  const v = valueAtC(fn, patchOn, patch);
  const L = limitAtC(fn);
  const defined = v !== null;
  const limitExists = L !== null;
  const equal = defined && limitExists && v === L;
  const spec = CONT_FUNCTIONS[fn];
  let kind: BreakKind;
  if (equal) kind = fn === "abs" ? "corner" : "none";
  else if (spec.leftLimit === null || spec.rightLimit === null) kind = "infinite";
  else if (spec.leftLimit !== spec.rightLimit) kind = "jump";
  else kind = "removable";
  return { defined, limitExists, equal, continuous: equal, kind, value: v, limit: L };
}

export const BREAK_LABEL: Record<BreakKind, string> = {
  none: "no break",
  corner: "a corner, but no break",
  removable: "removable break",
  jump: "jump",
  infinite: "infinite break",
};

/** The interval kept by halving: the left half [lo, m] or the right half [m, hi]. */
export function halve(lo: number, hi: number, side: "left" | "right"): [number, number] {
  const m = (lo + hi) / 2;
  return side === "left" ? [lo, m] : [m, hi];
}

/** The half that still has a sign change of x² − 2 (null when neither does). */
export function correctSide(lo: number, hi: number): "left" | "right" | null {
  const m = (lo + hi) / 2;
  const a = Math.sign(bisectF(lo));
  const b = Math.sign(bisectF(hi));
  const fm = Math.sign(bisectF(m));
  if (a === b) return null;
  return fm === a ? "right" : "left";
}

/** Number of halvings done so far (widths are 1, 1/2, 1/4, …). */
export const halvings = (lo: number, hi: number) => Math.round(-Math.log2(hi - lo));

/** The intervals from [1, 2] after k correct halvings. */
export function bisectionSequence(k: number): [number, number][] {
  const out: [number, number][] = [[BISECT_START[0], BISECT_START[1]]];
  for (let i = 0; i < k; i++) {
    const [lo, hi] = out[out.length - 1];
    const side = correctSide(lo, hi);
    if (side === null) break;
    out.push(halve(lo, hi, side));
  }
  return out;
}

/** True when x² − 2 has opposite signs at lo and hi, so a root lies between them. */
export const bracketsRoot = (lo: number, hi: number) => bisectF(lo) < 0 && bisectF(hi) > 0;

/** The day's readings as (time, temperature) points, ends included. */
export function tempPoints(temps: Temps): [number, number][] {
  return [[TEMP_START.t, TEMP_START.T], ...TEMP_TIMES.map((t, i): [number, number] => [t, temps[i]]), [TEMP_END.t, TEMP_END.T]];
}

/**
 * Where a graph made of straight pieces between `pts` is exactly at the height `target`, as separate
 * intervals [from, to] (a single point has from = to; a flat stretch at that height is one interval).
 * Every place is exact on its piece: x₀ + (target − y₀)/(y₁ − y₀) · (x₁ − x₀).
 */
export function levelVisits(pts: readonly [number, number][], target: number): [number, number][] {
  const zeros: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [t0, v0] = pts[i];
    const [t1, v1] = pts[i + 1];
    const d0 = v0 - target;
    const d1 = v1 - target;
    if (d0 === 0 && d1 === 0) zeros.push([t0, t1]);
    else if (d0 === 0) zeros.push([t0, t0]);
    else if (d1 === 0) zeros.push([t1, t1]);
    else if (Math.sign(d0) !== Math.sign(d1)) {
      const t = t0 + ((target - v0) / (v1 - v0)) * (t1 - t0);
      zeros.push([t, t]);
    }
  }
  // Merge pieces that touch (a corner exactly at the target is shared by two pieces).
  const merged: [number, number][] = [];
  for (const z of zeros) {
    const last = merged[merged.length - 1];
    if (last && z[0] <= last[1]) last[1] = Math.max(last[1], z[1]);
    else merged.push([z[0], z[1]]);
  }
  return merged;
}

/** The separate times the day reads exactly 17 °C. The day is drawn with straight pieces between readings. */
export const tempVisits = (temps: Temps, target = TEMP_TARGET): [number, number][] => levelVisits(tempPoints(temps), target);

/** The elastic strip (Going deeper): the points at these places on a 1 m ruler, and where each one is laid back. */
export const STRIP_AT = [0, 0.25, 0.5, 0.75, 1] as const;
export const STRIP_STEP = 0.05;
export const STRIP_START: readonly number[] = [0.35, 0.85, 0.7, 0.2, 0.55];

/**
 * Points of the strip that are back where they started: g(x) = x, with g made of straight pieces through
 * the five heights. g(x) − x is then made of straight pieces too, so its zeros are exact. Never empty when
 * the heights are in [0, 1]: g(0) − 0 ≥ 0 and g(1) − 1 ≤ 0.
 */
export const stripFixed = (heights: readonly number[]): [number, number][] =>
  levelVisits(
    STRIP_AT.map((x, i): [number, number] => [x, heights[i] - x]),
    0,
  );

/** "9:34" for a time in hours (rounded to the nearest minute), and whether it was rounded. */
export function clockText(hours: number): { text: string; approx: boolean } {
  const totalMin = hours * 60;
  const rounded = Math.round(totalMin);
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  const label = h === 12 && m === 0 ? "noon" : `${h}:${String(m).padStart(2, "0")} a.m.`;
  return { text: label, approx: Math.abs(totalMin - rounded) > 1e-9 };
}

/** View for the bisection: zooms to the current interval (x² − 2 is increasing there). */
export function bisectView(lo: number, hi: number) {
  const mid = (lo + hi) / 2;
  const w = hi - lo;
  const x: [number, number] = [mid - 0.8 * w, mid + 0.8 * w];
  const ya = Math.min(bisectF(x[0]), 0);
  const yb = Math.max(bisectF(x[1]), 0);
  const pad = 0.12 * (yb - ya);
  const y: [number, number] = [ya - pad, yb + pad];
  const step = (span: number) => 10 ** Math.floor(Math.log10(span));
  return { x, y, xStep: step(x[1] - x[0]), yStep: step(y[1] - y[0]) };
}

export function normalize(next: ContState): ContState {
  const [x0, x1] = CONT_FUNCTIONS[next.fn].viewBox.x;
  const pen = clamp(next.pen, x0, x1);
  let lo = clamp(next.lo, BISECT_START[0], BISECT_START[1]);
  let hi = clamp(next.hi, BISECT_START[0], BISECT_START[1]);
  if (!(hi > lo)) [lo, hi] = BISECT_START;
  const temps = next.temps.map((v) => clamp(v, TEMP_RANGE[0], TEMP_RANGE[1])) as unknown as Temps;
  return { ...next, pen, patch: clamp(next.patch, PATCH_RANGE[0], PATCH_RANGE[1]), lo, hi, temps };
}

/** Pen, patch, interval and temperatures move linearly; everything else switches at once. */
export function interpolate(from: ContState, to: ContState, t: number): ContState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  return {
    ...to,
    pen: from.fn === to.fn ? lerp(from.pen, to.pen) : to.pen,
    patch: lerp(from.patch, to.patch),
    lo: lerp(from.lo, to.lo),
    hi: lerp(from.hi, to.hi),
    temps: to.temps.map((v, i) => lerp(from.temps[i], v)) as unknown as Temps,
  };
}
