// Pure math for the probability page. No React, so Node can check it.
//
// An outcome of two dice is an index 0–35: (first − 1)·6 + (second − 1). With one die it is 0–5.
// Every probability is a whole count over 36 (or 6), so it is exact. Rolls come from the seeded generator.

import { fraction, percentOf, type Fraction } from "@/lib/math/exact";
import { rollDie, sample } from "@/lib/math/random";

/** One die, the 36 outcomes of two dice, or a run of simulated rolls. */
export type ProbMode = "one" | "two" | "rolls";

export interface ProbState {
  mode: ProbMode;
  /** The selected outcomes, in increasing order: the event. */
  event: readonly number[];
  /** 0 = the grid of outcomes, 1 = the same squares stacked by total. */
  t: number;
  /** Write the total in each square instead of the two dice. */
  showTotals: boolean;
  seed: number;
  rolls: number;
}

export type ProbControl = "mode" | "pick" | "totals" | "presets" | "stack" | "labels" | "rolls" | "again";

export const MAX_ROLLS = 3000;
export const ROLL_STEP = 10;
export const TOTALS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

export const dice = (i: number): [number, number] => [Math.floor(i / 6) + 1, (i % 6) + 1];
export const totalOf = (i: number) => dice(i)[0] + dice(i)[1];
export const ALL = Array.from({ length: 36 }, (_, i) => i);

/** The outcomes of two dice for which `test(first, second)` holds. */
export const outcomes = (test: (a: number, b: number) => boolean) => ALL.filter((i) => test(...dice(i)));
export const withTotal = (total: number) => outcomes((a, b) => a + b === total);
export const EVEN_FACES = [1, 3, 5] as const; // faces 2, 4 and 6 of one die

export const sizeOf = (mode: ProbMode) => (mode === "one" ? 6 : 36);
export const chance = (count: number, of = 36): Fraction => fraction(count, of)!;

/** "6/36 = 1/6 ≈ 0.1667 (≈ 16.67%)", "18/36 = 1/2 = 0.5 (= 50%)". */
export function chanceText(count: number, of = 36): string {
  const f = chance(count, of);
  return `${count}/${of}${f.den === of ? "" : ` = ${f.text}`}${f.den === 1 ? "" : ` ${f.rel} ${f.decimal}`} (${percentOf(f).full})`;
}

export function toggle(event: readonly number[], outcome: number): number[] {
  return event.includes(outcome) ? event.filter((i) => i !== outcome) : [...event, outcome].sort((a, b) => a - b);
}
/** Adds all outcomes with this total, or takes them out when they are all in already. */
export function toggleTotal(event: readonly number[], total: number): number[] {
  const all = withTotal(total);
  const rest = event.filter((i) => totalOf(i) !== total);
  return all.every((i) => event.includes(i)) ? rest : [...rest, ...all].sort((a, b) => a - b);
}
export const sameEvent = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/** The totals whose outcomes are all selected, when the event is made of whole totals; otherwise null. */
export function wholeTotals(event: readonly number[]): number[] | null {
  const totals = TOTALS.filter((t) => event.some((i) => totalOf(i) === t));
  return totals.every((t) => withTotal(t).every((i) => event.includes(i))) ? totals : null;
}

export const EVENTS: readonly { id: string; label: string; event: readonly number[] }[] = [
  { id: "seven", label: "Total 7", event: withTotal(7) },
  { id: "doubles", label: "Doubles", event: outcomes((a, b) => a === b) },
  { id: "a-six", label: "At least one six", event: outcomes((a, b) => a === 6 || b === 6) },
  { id: "first-even", label: "First die even", event: outcomes((a) => a % 2 === 0) },
];

/** How often each total 2–12 came up in the first n rolls of run `seed`. Index 0 is total 2. */
export function tally(seed: number, n: number): number[] {
  const counts = TOTALS.map(() => 0);
  for (const total of sample(seed, n, (rng) => rollDie(rng) + rollDie(rng))) counts[total - 2]++;
  return counts;
}

/** The biggest distance between an observed share and its prediction, in percentage points, over all totals. */
export function biggestGap(counts: readonly number[], n: number): { total: number; points: Fraction } {
  const gaps = TOTALS.map((total, i) => ({ total, points: fraction(Math.abs(36 * counts[i] - withTotal(total).length * n) * 100, 36 * n)! }));
  return gaps.reduce((a, b) => (b.points.value > a.points.value ? b : a));
}

/** "6 and 7", "2, 3 and 7". */
export const listOf = (xs: readonly number[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
export const mostCommon = (counts: readonly number[]) => TOTALS.filter((_, i) => counts[i] === Math.max(...counts));

export function normalize(next: ProbState): ProbState {
  const size = sizeOf(next.mode);
  const event = next.event.every((i) => i < size) ? next.event : next.event.filter((i) => i < size);
  return {
    ...next,
    event,
    t: Math.min(1, Math.max(0, next.t)),
    rolls: Math.min(MAX_ROLLS, Math.max(0, Math.round(next.rolls / ROLL_STEP) * ROLL_STEP)),
  };
}

export function interpolate(from: ProbState, to: ProbState, t: number): ProbState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  return { ...to, t: Math.round(lerp(from.t, to.t) * 1000) / 1000, rolls: Math.round(lerp(from.rolls, to.rolls)) };
}

export const initialState: ProbState = { mode: "two", event: withTotal(7), t: 0, showTotals: false, seed: 1, rolls: 600 };
