// Pure math for the negative numbers page. No React, so Node can check it.
//
// a and b are whole numbers, so sums, differences and products are whole and exact. The clock moves in hundredths of an hour,
// so the temperature −3 − 2t always ends within two decimals: every number on the page is exact, also while something moves.

import { fmt } from "@/lib/format";

/** A thermometer, the same thermometer with a clock, the number line, or a list of products. */
export type View = "thermo" | "clock" | "line" | "pattern";
export type Op = "add" | "sub" | "gap" | "mul";
/** How far the line reaches from 0 in each direction. It never changes during a drag. */
export type Reach = 6 | 10 | 20 | 100;

export interface NegState {
  view: View;
  op: Op;
  a: number;
  b: number;
  /** Adding and subtracting: how much of the second arrow is drawn, 0 to 1. */
  walk: number;
  /** Multiplying: how many times the line has been multiplied by a. 0, 1 or 2, and in between while it moves. */
  times: number;
  /** The clock, in hours from now: −2 is 2 hours ago. */
  hours: number;
  /** How many lines of the pattern are shown. */
  rows: number;
  reach: Reach;
}

export type NegControl = "temp" | "ab" | "op" | "drag" | "factor" | "again" | "hours" | "rows" | "b" | "reach";

export const MAX = 10;
export const HOURS = [-3, 1] as const;
export const NOW = -3;
export const PER_HOUR = -2;
export const TEMPS = [-6, 4] as const;
/** The first factor in each line of the pattern, from top to bottom. */
export const PATTERN = [3, 2, 1, 0, -1, -2] as const;
export const REACHES: readonly Reach[] = [10, 20, 100];

export const temperature = (hours: number) => (Math.round(NOW * 100) + PER_HOUR * Math.round(hours * 100)) / 100;

export const result = (op: Op, a: number, b: number): number => (op === "add" ? a + b : op === "sub" ? a - b : op === "gap" ? Math.abs(b - a) : a * b + 0);

/** "−3", "0", "1.5" (Unicode minus). */
export const num = (x: number) => fmt(x).text;
/** A number inside a longer expression: "(−3)" but "3". */
export const inner = (x: number) => (x < 0 ? `(${num(x)})` : num(x));

/** "−3 − (−5) = 2", "|3 − (−4)| = 7", "(−1) × 3 = −3". */
export function statement(op: Op, a: number, b: number): string {
  const r = num(result(op, a, b));
  if (op === "add") return `${num(a)} + ${inner(b)} = ${r}`;
  if (op === "sub") return `${num(a)} − ${inner(b)} = ${r}`;
  if (op === "gap") return `|${num(b)} − ${inner(a)}| = ${r}`;
  return `${inner(a)} × ${inner(b)} = ${r}`;
}

/** "2 hours ago", "now", "in 1 hour". */
export function whenText(hours: number): string {
  if (hours === 0) return "now";
  const h = Math.abs(hours);
  const unit = h === 1 ? "hour" : "hours";
  return hours < 0 ? `${num(h)} ${unit} ago` : `in ${num(h)} ${unit}`;
}

/** Where the number v sits after the line has been multiplied by a `times` times: [along, up], in units of the line. */
export function moved(v: number, a: number, times: number): [number, number] {
  const done = Math.floor(times);
  const k = times - done;
  const from = v * a ** done;
  if (k === 0) return [from + 0, 0];
  const r = Math.abs(from) * (1 + k * (Math.abs(a) - 1));
  const angle = (from < 0 ? Math.PI : 0) + (a < 0 ? k * Math.PI : 0);
  return [r * Math.cos(angle), r * Math.sin(angle)];
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const whole = (x: number) => clamp(Math.round(x), -MAX, MAX) + 0;

export function normalize(next: NegState): NegState {
  return {
    ...next,
    a: whole(next.a),
    b: whole(next.b),
    walk: clamp(next.walk, 0, 1),
    times: clamp(next.times, 0, 2),
    hours: clamp(Math.round(next.hours * 100) / 100, HOURS[0], HOURS[1]) + 0,
    rows: clamp(Math.round(next.rows), 1, PATTERN.length),
  };
}

export function interpolate(from: NegState, to: NegState, t: number): NegState {
  const lerp = (x: number, y: number) => x + (y - x) * t;
  return normalize({ ...to, a: lerp(from.a, to.a), b: lerp(from.b, to.b), walk: lerp(from.walk, to.walk), times: lerp(from.times, to.times), hours: lerp(from.hours, to.hours), rows: Math.floor(lerp(from.rows, to.rows) + 1e-9) });
}

export const initialState: NegState = { view: "line", op: "add", a: 4, b: -3, walk: 1, times: 1, hours: 0, rows: 6, reach: 10 };
