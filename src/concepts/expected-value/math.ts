// Pure math for the expected value page. No React, so Node can check it.
//
// A game is six results in dollars, one per face of a fair die, after paying the $1 ticket: a face that wins nothing gives −1,
// a $5 prize gives +4. Results are whole dollars, so every average is an exact fraction. Only while a dot slides between two
// whole dollars are the numbers rounded, and then they say "≈".

import { fraction, sqrtOfFraction } from "@/lib/math/exact";
import { fmt } from "@/lib/format";
import { rollDie, sample } from "@/lib/math/random";

/** The game on a balance, a run of many games, one die, or the total of two dice. */
export type EvView = "game" | "run" | "one" | "two";

export interface EvState {
  view: EvView;
  /** What faces 1 to 6 leave you with, in dollars. */
  nets: readonly number[];
  /** Draw the balance point. */
  showMean: boolean;
  /** Which simulated run, and how many of its games have been played. */
  seed: number;
  games: number;
}

export type EvControl = "view" | "drag" | "presets" | "one-game" | "games" | "again" | "dice";

export const TICKET = 1;
export const RANGE = [-1, 9] as const;
export const MAX_GAMES = 1000;
export const START = [-1, -1, -1, -1, -1, 4] as const;
export const FAIR = [-1, -1, -1, -1, -1, 5] as const;
export const FACES = [1, 2, 3, 4, 5, 6] as const;
/** The totals of the 36 equally likely outcomes of two dice. */
export const TOTALS_36: readonly number[] = FACES.flatMap((a) => FACES.map((b) => a + b));

export interface Shown {
  value: number;
  /** "−1/6", "0", "7/2"; "≈ −0.05" while a dot is moving. */
  text: string;
  /** With its decimal: "−1/6 ≈ −0.1667", "7/2 = 3.5", "0"; "≈ −0.05" while a dot is moving. */
  full: string;
  exact: boolean;
  tex: string;
}

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
export const isSettled = (xs: readonly number[]) => xs.every(Number.isInteger);

function moving(value: number): Shown {
  const { text } = fmt(value, 3);
  return { value, text: `≈ ${text}`, full: `≈ ${text}`, exact: false, tex: `\\approx ${text.replace("−", "-")}` };
}

/** The mean of equally likely results. */
export function meanOf(xs: readonly number[]): Shown {
  if (!isSettled(xs)) return moving(sum(xs) / xs.length);
  const f = fraction(sum(xs), xs.length)!;
  return { value: f.value, text: f.text, full: f.full, exact: true, tex: f.fullTex };
}

/** "E = −1/6 ≈ −0.1667", "E ≈ −0.05". */
export const eText = (m: Shown) => `E ${m.exact ? "= " : ""}${m.full}`;
export const eShort = (m: Shown) => `E ${m.exact ? "= " : ""}${m.text}`;

/** Variance = (nQ − S²)/n², for whole results. */
export function varianceOf(xs: readonly number[]) {
  const n = xs.length;
  return fraction(n * sum(xs.map((x) => x * x)) - sum(xs) ** 2, n * n)!;
}
export function sdOf(xs: readonly number[]) {
  const v = varianceOf(xs);
  return sqrtOfFraction(v.num, v.den);
}

/** The different results, lowest first, with the number of faces that give each. */
export function weightsOf(xs: readonly number[]): { result: number; faces: number }[] {
  return [...new Set(xs)].sort((a, b) => a - b).map((result) => ({ result, faces: xs.filter((x) => x === result).length }));
}

/** "−$1", "$0", "$4". */
export const dollars = (v: number) => (v < 0 ? `−$${-v}` : `$${v}`);
/** "you lose $1", "you win $4", "you break even". */
export const outcomeText = (v: number) => (v < 0 ? `you lose $${-v}` : v > 0 ? `you win $${v}` : "you break even");

/** The faces rolled in the first n games of a run. */
export const rollsOf = (seed: number, n: number): number[] => sample(seed, n, rollDie);

/** Everything won and lost in the first n games of a run: a whole number of dollars. */
export function totalAfter(nets: readonly number[], seed: number, n: number): number {
  return rollsOf(seed, n).reduce((t, face) => t + Math.round(nets[face - 1]), 0);
}

/** "$5 ahead", "$215 behind", "exactly even". */
export const standing = (total: number) => (total > 0 ? `$${total} ahead` : total < 0 ? `$${-total} behind` : "exactly even");

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function normalize(next: EvState): EvState {
  const nets = next.nets.map((v) => clamp(Math.round(v), RANGE[0], RANGE[1]) + 0);
  return {
    ...next,
    nets: nets.length === next.nets.length && nets.every((v, i) => v === next.nets[i]) ? next.nets : nets,
    seed: Math.max(1, Math.round(next.seed)),
    games: clamp(Math.round(next.games), 0, MAX_GAMES),
  };
}

export function interpolate(from: EvState, to: EvState, t: number): EvState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  return {
    ...to,
    nets: from.view === to.view ? to.nets.map((v, i) => Math.round(lerp(from.nets[i], v) * 100) / 100) : to.nets,
    games: from.seed === to.seed ? Math.round(lerp(from.games, to.games)) : to.games,
  };
}

export const PRESETS: readonly { id: string; label: string; nets: readonly number[] }[] = [
  { id: "five", label: "$5 for a six", nets: START },
  { id: "six", label: "$6 for a six", nets: FAIR },
  { id: "pips", label: "As many dollars as the die shows", nets: [0, 1, 2, 3, 4, 5] },
];

export const initialState: EvState = { view: "game", nets: START, showMean: true, seed: 1, games: 0 };

/** "Run 1, 1000 games: $215 behind, an average of −0.215 dollars per game." */
export function runText(s: EvState): string {
  if (s.games === 0) return `Run ${s.seed}: no games played yet.`;
  const total = totalAfter(s.nets, s.seed, s.games);
  const average = fraction(total, s.games)!;
  const about = average.den === 1 || average.terminates ? "" : "about ";
  return `Run ${s.seed}, ${s.games} ${s.games === 1 ? "game" : "games"}: ${standing(total)}, an average of ${about}${average.decimal} ${Math.abs(average.value) === 1 ? "dollar" : "dollars"} per game.`;
}

/** The average per game after each of the first `n` games of a run (index 0 = after one game). */
export function runningAverages(nets: readonly number[], seed: number, n: number): number[] {
  const out: number[] = [];
  let total = 0;
  for (const face of rollsOf(seed, n)) {
    total += Math.round(nets[face - 1]);
    out.push(total / (out.length + 1));
  }
  return out;
}
