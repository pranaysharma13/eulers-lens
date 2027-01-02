// Pure math for moving and stretching graphs. No React, so Node can check it.
//
// Everything is one formula: y = a·f(b(x − h)) + k. A point (p, f(p)) of the old graph lands on (p/b + h, a·f(p) + k).

import { num, tidy } from "@/lib/math/terms";

/** What the picture shows. The first four are about the two days, then come the zigzag graph and the graphs in Explore. */
export type Look = "warmer" | "guess" | "later" | "answer" | "stretch" | "squeeze" | "mirror" | "order" | "again" | "free";
export type BaseName = "parabola" | "vee" | "root" | "wave" | "zigzag";

export interface MoveState {
  look: Look;
  base: BaseName;
  a: number;
  b: number;
  h: number;
  k: number;
  /** Explore: the x of the point that is followed, on the old graph. */
  p: number;
  /** An hour of today, on the 24-hour clock. */
  t: number;
  /** 0 is f(x), 1 is f(−x). In between the graph is on its way. */
  turn: number;
  /** 0 is f(x), 1 is |f(x)|. */
  fold: number;
  /** How many of the two moves have been made: 0, 1 or 2. */
  stage: number;
}
export type MoveControl = "base" | "a" | "b" | "h" | "k" | "p" | "t" | "mirror" | "stage";

export const A_MAX = 3;
export const B_MIN = 0.5;
export const B_MAX = 3;
export const H_MAX = 4;
export const K_MAX = 4;
export const GRID = 0.5;
export const T_MIN = 8;
export const T_MAX = 18;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v)) + 0;
export const snapTo = (v: number, step: number, lo: number, hi: number) => tidy(clamp(Math.round(v / step) * step, lo, hi));

// ---------- the two days ----------

/** Yesterday's temperature (°C) at hour t: 11 at 7, 14 at 9, 17 at 11. Warmest at 3 pm, 20 °C. */
export const yesterday = (t: number) => 14 + 6 * Math.sin((Math.PI * (t - 9)) / 12);
export const today = (t: number, h: number, k: number) => yesterday(t - h) + k;

/** One decimal is enough for hours and temperatures: "15", "≈ 12.4". */
export function one(v: number): string {
  const tenths = v * 10;
  const r = Math.round(tenths);
  const exact = Math.abs(tenths - r) < 1e-7;
  return `${exact ? "" : "≈ "}${String(r === 0 ? 0 : r / 10).replace("-", "−")}`;
}
export const deg = (v: number) => `${one(v)} °C`;
/** "9 am", "noon", "3 pm", for whole hours. */
export const clock = (t: number) => (t === 12 ? "noon" : t === 0 || t === 24 ? "midnight" : t < 12 ? `${t} am` : `${t - 12} pm`);
export const hours = (h: number) => `${one(h)} hour${h === 1 ? "" : "s"}`;

// ---------- the graphs ----------

export interface Base {
  label: string;
  f: (x: number) => number;
  /** Where f is defined. */
  domain: readonly [number, number];
  /** The corners, for graphs that are made of straight pieces. */
  corners?: readonly number[];
  /** The points that can be followed. */
  points: readonly [number, number];
}
const ZIG: readonly (readonly [number, number])[] = [[0, 0], [1, 2], [2, 0], [3, -1], [4, 0]];
/** Made-up corners on whole numbers: (0, 0), (1, 2), (2, 0), (3, −1), (4, 0). */
export function zigzag(x: number): number {
  const i = Math.min(3, Math.max(0, Math.floor(x)));
  return ZIG[i][1] + (x - i) * (ZIG[i + 1][1] - ZIG[i][1]);
}
/** Goes up to 1 at x = 1 and repeats every 4. Exact at whole numbers. */
export function wave(x: number): number {
  if (Number.isInteger(x)) return [0, 1, 0, -1][((x % 4) + 4) % 4];
  return Math.sin((Math.PI * x) / 2);
}
/** All of them go through (0, 0), so the place (h, k) is where that point lands. */
export const BASES: Record<BaseName, Base> = {
  parabola: { label: "x²", f: (x) => x * x, domain: [-Infinity, Infinity], points: [-2, 2] },
  vee: { label: "|x|", f: Math.abs, domain: [-Infinity, Infinity], corners: [0], points: [-4, 4] },
  root: { label: "√x", f: Math.sqrt, domain: [0, Infinity], points: [0, 4] },
  wave: { label: "Wave", f: wave, domain: [-Infinity, Infinity], points: [-4, 4] },
  zigzag: { label: "Zigzag", f: zigzag, domain: [0, 4], corners: [0, 1, 2, 3, 4], points: [0, 4] },
};
export const BASE_NAMES = Object.keys(BASES) as BaseName[];

type Moves = Pick<MoveState, "a" | "b" | "h" | "k">;
/** Where the point above x = p of the old graph lands. */
export const land = (s: Moves, p: number, y: number): [number, number] => [tidy(p / s.b + s.h), tidy(s.a * y + s.k)];
export const followed = (s: Moves & Pick<MoveState, "base" | "p">) => {
  const y = BASES[s.base].f(s.p);
  return { from: [s.p, tidy(y)] as [number, number], to: land(s, s.p, y) };
};

/** The two orders in the step about order: after `stage` moves, the height that started as y. */
export const doubleFirst = (y: number, stage: number) => tidy(y * (1 + Math.min(stage, 1)) + Math.max(0, stage - 1));
export const addFirst = (y: number, stage: number) => tidy((y + Math.min(stage, 1)) * (1 + Math.max(0, stage - 1)));

// ---------- texts ----------

/** "(1, 2)", "≈ (1, 2.346)": one sign in front speaks for both numbers. */
export function spot([x, y]: readonly [number, number]): string {
  const t = `(${num(x)}, ${num(y)})`;
  return t.includes("≈") ? `≈ ${t.replace(/≈ /g, "")}` : t;
}
const term = (v: number) => (tidy(v) === 0 ? "" : ` ${v < 0 ? "−" : "+"} ${num(Math.abs(v))}`);
/** A factor in front of something: "", "−", "2", "≈ 1.002". A rounded 1 leaves only its sign, "≈ ", because nobody writes 1x. */
const factor = (v: number) => (v === 1 ? "" : v === -1 ? "−" : num(v).replace(/^(≈ −?)1$/, "$1"));
/** What stands in the brackets: "x", "x − 3", "2x", "2(x − 3)", "−(x + 1)". */
export function inside(b: number, h: number): string {
  const shift = term(-h);
  const front = factor(b);
  if (!shift) return `${front}x`;
  return front ? `${front}(x${shift})` : `x${shift}`;
}
/** "y = 2f(x − 1) + 3", "y ≈ −1.2346x²": the whole formula, with one sign for all of its numbers. */
export function formula(s: Moves & Pick<MoveState, "base">): string {
  const u = inside(s.b, s.h);
  const plain = u === "x" || u === "≈ x";
  const core = s.base === "parabola" ? (plain ? "x²" : `(${u})²`) : s.base === "vee" ? `|${u}|` : s.base === "root" ? (plain ? "√x" : `√(${u})`) : `f(${u})`;
  const a = tidy(s.a);
  const k = tidy(s.k);
  const right = a === 0 ? num(k) : `${factor(a)}${core}${term(k)}`;
  return right.includes("≈") ? `y ≈ ${right.replace(/≈ /g, "")}` : `y = ${right}`;
}

// ---------- state ----------

/** Solves none of the challenges. */
export const initialState: MoveState = { look: "free", base: "parabola", a: 1, b: 1, h: 2, k: 1, p: 1, t: 9, turn: 0, fold: 0, stage: 0 };

export function normalize(s: MoveState): MoveState {
  const [lo, hi] = BASES[s.base].points;
  const sign = s.b < 0 ? -1 : 1;
  return {
    ...s,
    a: clamp(s.a, -A_MAX, A_MAX),
    // Never 0: then the graph would have no width at all.
    b: sign * clamp(Math.abs(s.b), B_MIN, B_MAX),
    h: clamp(s.h, -H_MAX, H_MAX),
    k: clamp(s.k, -K_MAX, K_MAX),
    p: clamp(s.p, lo, hi),
    t: clamp(s.t, T_MIN, T_MAX),
    turn: clamp(s.turn, 0, 1),
    fold: clamp(s.fold, 0, 1),
    stage: clamp(s.stage, 0, 2),
  };
}
export function interpolate(from: MoveState, to: MoveState, t: number): MoveState {
  const lerp = (p: number, q: number) => (t === 1 ? q : p + (q - p) * t);
  return normalize({
    ...to,
    a: lerp(from.a, to.a),
    b: from.b * to.b > 0 ? lerp(from.b, to.b) : to.b,
    h: lerp(from.h, to.h),
    k: lerp(from.k, to.k),
    p: from.base === to.base ? lerp(from.p, to.p) : to.p,
    t: to.t,
    turn: lerp(from.turn, to.turn),
    fold: lerp(from.fold, to.fold),
    stage: lerp(from.stage, to.stage),
  });
}
