// Pure math for highest and lowest points. No React, so Node can check it.
//
// The sprinkler: the jet leaves the ground at a speed for which speed² ÷ g is 10 m, without air resistance. It lands 10 · sin 2θ meters
// away. The page counts angles in degrees, so its slope is in meters per degree.
// The trail: 2x³ − 21x² + 60x meters high after x kilometers, from 0 to 7.

import { eq, num, tidy } from "@/lib/math/terms";

export type FnId = "sprinkler" | "trail" | "bell" | "cube" | "fourth" | "roof";
export type View = "garden" | "graph";
/** What the picture is about. The garden: one, guess, partner, aim. The graph: flat, nopeak, ends, bend, free. */
export type Look = "one" | "guess" | "partner" | "aim" | "flat" | "nopeak" | "ends" | "bend" | "free";

export interface HighState {
  view: View;
  look: Look;
  fn: FnId;
  /** The point (degrees, kilometers or a plain number). */
  x: number;
  /** The stretch from a to b. */
  a: number;
  b: number;
  /** How far the water has come along its jet, 0 to 1. */
  flow: number;
  /** How many of the 17 faint jets are drawn. */
  fan: number;
}

export type HighControl = "fn" | "view" | "x" | "ends" | "flow";

const RAD = Math.PI / 180;
/** Speed² ÷ g, in meters. Also the longest reach. */
export const REACH = 10;

export interface Fn {
  id: FnId;
  name: string;
  /** "2x³ − 21x² + 60x" */
  formula: string;
  domain: readonly [number, number];
  /** Grid of the point and of the two ends. */
  step: number;
  endStep: number;
  f: (x: number) => number;
  /** Slope and slope of the slope. null where the graph has a corner. */
  d: (x: number) => number | null;
  dd: (x: number) => number | null;
  /** Places inside the domain where the slope is 0, where there is a corner, and where the bending switches. */
  flats: readonly number[];
  corners: readonly number[];
  bends: readonly number[];
  /** The numbers beside the graph. */
  xs: readonly number[];
  ys: readonly number[];
  top: number;
  bottom: number;
  /** Where the point starts when this graph is chosen. */
  start: number;
  /** Units: " km", " m", " m per km". */
  ux: string;
  uy: string;
  us: string;
}

export const FNS: Record<FnId, Fn> = {
  sprinkler: {
    id: "sprinkler",
    name: "Sprinkler",
    formula: "10 · sin 2θ",
    domain: [0, 90],
    step: 1,
    endStep: 5,
    f: (x) => tidy(REACH * Math.sin(2 * x * RAD)),
    d: (x) => tidy(2 * REACH * RAD * Math.cos(2 * x * RAD)),
    dd: (x) => tidy(-4 * REACH * RAD * RAD * Math.sin(2 * x * RAD)),
    flats: [45],
    corners: [],
    bends: [],
    xs: [0, 15, 30, 45, 60, 75, 90],
    ys: [5, 10],
    top: 10,
    bottom: 0,
    start: 30,
    ux: "°",
    uy: " m",
    us: " m per degree",
  },
  trail: {
    id: "trail",
    name: "Trail",
    formula: "2x³ − 21x² + 60x",
    domain: [0, 7],
    step: 0.1,
    endStep: 0.5,
    f: (x) => tidy(2 * x ** 3 - 21 * x * x + 60 * x),
    d: (x) => tidy(6 * x * x - 42 * x + 60),
    dd: (x) => tidy(12 * x - 42),
    flats: [2, 5],
    corners: [],
    bends: [3.5],
    xs: [0, 1, 2, 3, 4, 5, 6, 7],
    ys: [25, 50, 75],
    top: 77,
    bottom: 0,
    start: 1,
    ux: " km",
    uy: " m",
    us: " m per km",
  },
  bell: {
    id: "bell",
    name: "Bell",
    formula: "e^(−x²/2)",
    domain: [-3, 3],
    step: 0.1,
    endStep: 0.5,
    f: (x) => Math.exp((-x * x) / 2),
    d: (x) => tidy(-x * Math.exp((-x * x) / 2)),
    dd: (x) => tidy((x * x - 1) * Math.exp((-x * x) / 2)),
    flats: [0],
    corners: [],
    bends: [-1, 1],
    xs: [-3, -2, -1, 0, 1, 2, 3],
    ys: [0.5, 1],
    top: 1,
    bottom: 0,
    start: 1.5,
    ux: "",
    uy: "",
    us: "",
  },
  cube: {
    id: "cube",
    name: "x³",
    formula: "x³",
    domain: [-1.5, 1.5],
    step: 0.1,
    endStep: 0.5,
    f: (x) => tidy(x ** 3),
    d: (x) => tidy(3 * x * x),
    dd: (x) => tidy(6 * x),
    flats: [0],
    corners: [],
    bends: [0],
    xs: [-1, 0, 1],
    ys: [-2, 0, 2],
    top: 3.375,
    bottom: -3.375,
    start: -1,
    ux: "",
    uy: "",
    us: "",
  },
  fourth: {
    id: "fourth",
    name: "x⁴",
    formula: "x⁴",
    domain: [-1.5, 1.5],
    step: 0.1,
    endStep: 0.5,
    f: (x) => tidy(x ** 4),
    d: (x) => tidy(4 * x ** 3),
    dd: (x) => tidy(12 * x * x),
    flats: [0],
    corners: [],
    bends: [],
    xs: [-1, 0, 1],
    ys: [2.5, 5],
    top: 5.0625,
    bottom: 0,
    start: -1,
    ux: "",
    uy: "",
    us: "",
  },
  roof: {
    id: "roof",
    name: "Roof",
    formula: "2 − |x|",
    domain: [-2, 2],
    step: 0.1,
    endStep: 0.5,
    f: (x) => tidy(2 - Math.abs(x)),
    d: (x) => (x === 0 ? null : x < 0 ? 1 : -1),
    dd: (x) => (x === 0 ? null : 0),
    flats: [],
    corners: [0],
    bends: [],
    xs: [-2, -1, 0, 1, 2],
    ys: [1, 2],
    top: 2,
    bottom: 0,
    start: -1,
    ux: "",
    uy: "",
    us: "",
  },
};
export const FN_IDS: readonly FnId[] = ["sprinkler", "trail", "bell", "cube", "fourth", "roof"];
export const fnOf = (s: Pick<HighState, "fn">): Fn => FNS[s.fn];
/** The state for a newly chosen graph: its whole domain, and a point that gives nothing away. */
export const fresh = (fn: FnId): Partial<HighState> => ({ fn, x: FNS[fn].start, a: FNS[fn].domain[0], b: FNS[fn].domain[1] });

/** "3.5 km", "30°", "≈ 0.7" */
export const placeText = (fn: Fn, x: number) => `${num(x)}${fn.ux}`;
export const valueText = (fn: Fn, y: number) => `${num(y)}${fn.uy}`;
export const slopeText = (fn: Fn, x: number) => {
  const d = fn.d(x);
  return d === null ? "none" : `${num(d)}${fn.us}`;
};
/** "at 3.5 km", "at x = 1", "at x ≈ 0.7" */
export const atText = (fn: Fn, x: number) => (fn.ux ? `at ${placeText(fn, x)}` : `at x ${eq(x)}`);
export const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export type Kind = "end" | "flat" | "corner";
export interface Candidate {
  x: number;
  y: number;
  kind: Kind;
  highest: boolean;
  lowest: boolean;
}
/** The only places where the highest and the lowest value on the stretch can be: its ends, flat spots and corners. */
export function candidates(s: Pick<HighState, "fn" | "a" | "b">): Candidate[] {
  const fn = fnOf(s);
  const inside = (v: number) => v > s.a && v < s.b;
  const list: { x: number; kind: Kind }[] = [
    { x: s.a, kind: "end" },
    ...fn.flats.filter(inside).map((x) => ({ x, kind: "flat" as const })),
    ...fn.corners.filter(inside).map((x) => ({ x, kind: "corner" as const })),
    { x: s.b, kind: "end" },
  ];
  const ys = list.map((c) => tidy(fn.f(c.x)));
  const [hi, lo] = [Math.max(...ys), Math.min(...ys)];
  return list.map((c, i) => ({ ...c, y: fn.f(c.x), highest: ys[i] === hi, lowest: ys[i] === lo }));
}
export const KIND_TEXT: Record<Kind, string> = { end: "an end", flat: "flat", corner: "a corner" };
/** "77 m at 7 km (an end)". Two places can share the same value. */
export function bestText(s: Pick<HighState, "fn" | "a" | "b">, which: "highest" | "lowest"): string {
  const fn = fnOf(s);
  const best = candidates(s).filter((c) => c[which]);
  return `${valueText(fn, best[0].y)} ${best.map((c) => `${atText(fn, c.x)} (${KIND_TEXT[c.kind]})`).join(" and ")}`;
}

export interface Part {
  from: number;
  to: number;
  sign: -1 | 0 | 1;
}
/** The stretch, cut at the given places, with the sign of a function in each part. */
function partsOf(s: Pick<HighState, "a" | "b">, cuts: readonly number[], value: (x: number) => number | null): Part[] {
  const at = [s.a, ...cuts.filter((c) => c > s.a && c < s.b), s.b];
  return at.slice(1).map((to, i) => ({ from: at[i], to, // Not at the middle: f″ of x⁴ is 0 there, between two stretches that bend the same way.
    sign: Math.sign(value(at[i] + 0.37 * (to - at[i])) ?? 0) as -1 | 0 | 1 }));
}
export function slopeParts(s: Pick<HighState, "fn" | "a" | "b">): Part[] {
  const fn = fnOf(s);
  return partsOf(s, [...fn.flats, ...fn.corners], fn.d);
}
export function bendParts(s: Pick<HighState, "fn" | "a" | "b">): Part[] {
  const fn = fnOf(s);
  return partsOf(s, [...fn.bends, ...fn.corners], fn.dd);
}

// ---------- the garden ----------

export const landing = (deg: number) => FNS.sprinkler.f(deg);
/** The highest point of the jet: half of 10 · sin²θ. */
export const apex = (deg: number) => tidy((REACH / 2) * Math.sin(deg * RAD) ** 2);
/** Where the water is at the share u of its flight. Sideways it moves evenly, so this is also the share of the distance. */
export const jet = (deg: number, u: number): [number, number] => [landing(deg) * u, 4 * apex(deg) * u * (1 - u)];
export const partner = (deg: number) => tidy(90 - deg);
/** Centimeters gained (+) or lost (−) by going one degree up. */
export const oneMore = (deg: number) => 100 * (landing(deg + 1) - landing(deg));
export const FAN: readonly number[] = Array.from({ length: 17 }, (_, i) => 5 * (i + 1));

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v)) + 0;
/** The nearest place on a grid, without float noise. */
export const snap = (v: number, step: number, [lo, hi]: readonly [number, number]) => clamp(tidy(Math.round(v / step) * step), lo, hi);

export function normalize(s: HighState, prev?: HighState): HighState {
  const { domain, endStep } = fnOf(s);
  let a = clamp(s.a, domain[0], domain[1] - endStep);
  let b = clamp(s.b, domain[0] + endStep, domain[1]);
  // The ends can't pass each other: the one that didn't move stays.
  if (b - a < endStep) {
    if (prev && prev.fn === s.fn && prev.b !== s.b) b = a + endStep;
    else a = b - endStep;
  }
  return { ...s, view: s.fn === "sprinkler" ? s.view : "graph", a, b, x: clamp(s.x, domain[0], domain[1]), flow: clamp(s.flow, 0, 1), fan: clamp(s.fan, 0, FAN.length) };
}

export function interpolate(from: HighState, to: HighState, t: number): HighState {
  const lerp = (p: number, q: number) => p + (q - p) * t;
  return normalize({ ...to, x: lerp(from.x, to.x), a: lerp(from.a, to.a), b: lerp(from.b, to.b), flow: lerp(from.flow, to.flow), fan: lerp(from.fan, to.fan) });
}

export const initialState: HighState = { view: "graph", look: "free", fn: "trail", x: 1, a: 0, b: 6, flow: 1, fan: 0 };
