// Pure math for endless regions. No React, so Node can check it.
//
// A snail's speed is 1/tᵖ meters per hour, on a clock that starts at hour 1. So the distance by hour b is the area under 1/tᵖ from 1 to b.
// The spike is the same curve between 0 and 1, where it grows without end. Its area is cut off at x = 1/b.

import { num, tidy } from "@/lib/math/terms";

export type Side = "tail" | "spike";
/** What the picture is about. Tail: race, guess, square, one, limit, border, answer. Spike: spike. The bell: above. */
export type Look = "race" | "guess" | "square" | "one" | "limit" | "border" | "spike" | "above" | "answer" | "free";

export interface EndlessState {
  look: Look;
  side: Side;
  /** The power p in 1/tᵖ. */
  p: number;
  /** How far we look: to hour b on the tail, and down to 1/b on the spike. */
  b: number;
  /** Cut the tail where the clock doubles: 1 to 2, 2 to 4, 4 to 8, … */
  blocks: boolean;
  /** The place where the bell and the bigger curve are compared. */
  x: number;
}
export type EndlessControl = "side" | "p" | "pair" | "b" | "blocks" | "x";

export const P_MIN = 0.5;
export const P_MAX = 3;
export const P_STEP = 0.05;
export const LEAF = 10;
export const X_MAX = 5;
/** The stops of the slider for b: even steps on a log scale, with round numbers. */
export const STOPS: readonly number[] = [
  1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25, 30, 40, 50, 64, 80, 100, 125, 150, 200, 250, 300, 400, 500, 600, 800, 1000, 1500, 2000, 3000, 4000, 5000, 6000, 8000, 10000, 12000, 15000, 20000, 22000, 25000, 30000, 50000, 100000,
];
export const B_MAX = STOPS[STOPS.length - 1];
export const stopIndex = (b: number) => STOPS.reduce((best, v, i) => (Math.abs(Math.log(v / b)) < Math.abs(Math.log(STOPS[best] / b)) ? i : best), 0);

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v)) + 0;
export const snapP = (p: number) => tidy(clamp(Math.round(p / P_STEP) * P_STEP, P_MIN, P_MAX));

export const speed = (p: number, t: number) => t ** -p;
/** The area under 1/tᵖ from 1 to b. Near p = 1 the usual formula loses digits, so it goes through expm1. */
export function tail(p: number, b: number): number {
  const L = Math.log(b);
  return p === 1 ? L : Math.expm1((1 - p) * L) / (1 - p);
}
/** The area under 1/xᵖ from 1/b to 1. It is the tail for the power 2 − p. */
export const spike = (p: number, b: number) => tail(2 - p, b);
/** The whole area, or null when it grows past every number. */
export const wholeTail = (p: number): number | null => (p > 1 ? 1 / (p - 1) : null);
export const wholeSpike = (p: number): number | null => (p < 1 ? 1 / (1 - p) : null);
export const areaOf = (s: Pick<EndlessState, "side" | "p" | "b">) => (s.side === "tail" ? tail(s.p, s.b) : spike(s.p, s.b));
export const wholeOf = (s: Pick<EndlessState, "side" | "p">) => (s.side === "tail" ? wholeTail(s.p) : wholeSpike(s.p));

export interface Block {
  from: number;
  to: number;
  area: number;
  /** False for the last one, when b lies inside it. */
  full: boolean;
}
/** From hour 1 on, each block ends when the clock has doubled. */
export function doublings(p: number, b: number): Block[] {
  const list: Block[] = [];
  for (let from = 1; from < b - 1e-9; from *= 2) {
    const to = Math.min(2 * from, b);
    list.push({ from, to, area: tail(p, to) - tail(p, from), full: to === 2 * from });
  }
  return list;
}

/** The bell and the curve above it. They meet at x = 1. */
export const bell = (x: number) => Math.exp((-x * x) / 2);
export const cover = (x: number) => Math.exp(-x / 2);
/** The whole area under the bigger curve from 1 on: 2/√e. */
export const COVER_TAIL = 2 * Math.exp(-0.5);

/** The hour in which the first snail reaches the leaf: e¹⁰. */
export const LEAF_HOUR = Math.exp(LEAF);

// ---------- texts ----------

/** "22,000" */
export function big(v: number): string {
  const [whole, rest] = num(v).split(".");
  const t = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return rest ? `${t}.${rest}` : t;
}
/**
 * The area so far, as text. It never quite reaches the whole area, so when rounding would hide that, the text says "just under".
 */
export function areaText(s: Pick<EndlessState, "side" | "p" | "b">): string {
  const t = big(areaOf(s));
  const whole = wholeOf(s);
  return whole !== null && s.b > 1 && t.replace("≈ ", "") === big(whole).replace("≈ ", "") ? `just under ${big(whole)}` : t;
}
/** The same for a snail: "0.99 m", "just under 1 m". */
export const gone = (p: number, b: number) => `${areaText({ side: "tail", p, b })} m`;
const SUP: Record<string, string> = { "2": "²", "3": "³" };
/** "1/t", "1/t²", "1/t^1.5": the speed as text. */
export function powerText(p: number, letter: string): string {
  const r = tidy(p);
  if (r === 1) return `1/${letter}`;
  if (r === 0.5) return `1/√${letter}`;
  return Number.isInteger(r) ? `1/${letter}${SUP[String(r)]}` : `1/${letter}^${num(r)}`;
}

// ---------- state ----------

/** Solves none of the challenges: the whole tail is 1. */
export const initialState: EndlessState = { look: "free", side: "tail", p: 2, b: 10, blocks: false, x: 2 };
/** What the other side starts with. */
export const fresh = (side: Side): Partial<EndlessState> => ({ side, p: side === "tail" ? 2 : 0.5, b: 10 });

export function normalize(s: EndlessState): EndlessState {
  return { ...s, p: clamp(s.p, P_MIN, P_MAX), b: clamp(s.b, 1, B_MAX), x: clamp(s.x, 0, X_MAX) };
}
/** b moves evenly on a log scale: each doubling takes the same time. */
export function interpolate(from: EndlessState, to: EndlessState, t: number): EndlessState {
  const lerp = (p: number, q: number) => (t === 1 ? q : p + (q - p) * t);
  return normalize({ ...to, p: lerp(from.p, to.p), b: t === 1 ? to.b : from.b * (to.b / from.b) ** t, x: lerp(from.x, to.x) });
}
