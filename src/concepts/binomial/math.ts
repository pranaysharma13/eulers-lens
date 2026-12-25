// Pure math for the binomial page. No React, so Node can check it.
//
// The chance of heads is a whole number of twentieths (p20 = 10 is a fair coin), so every probability is an exact fraction
// over 20ⁿ. Numbers of flips, balls and heads are whole. Animations only pass through such settings (see interpolate), so no
// number on screen belongs to an in-between state.

import { choose, exactSqrt, fractionBig, scaledText, type FractionBig } from "@/lib/math/exact";
import { flip, mulberry32 } from "@/lib/math/random";
import { exactShare } from "@/lib/share";

/** Paths with their counts, balls falling into slots, or the bars of the probabilities. */
export type BinView = "paths" | "balls" | "bars";

export interface BinState {
  view: BinView;
  /** Number of flips. */
  n: number;
  /** The chance of heads, in twentieths: 1 to 19. */
  p20: number;
  /** The number of heads you ask about. */
  k: number;
  /** One sequence of n flips as a binary number, first flip first, 1 = heads. It always has k heads in the paths picture. */
  seq: number;
  seed: number;
  balls: number;
  /** Draw the way down of the last ball. */
  trace: boolean;
  /** Dashed outlines: the average number of balls to expect. */
  expected: boolean;
  /** Stand out the numbers of heads from 40% to 60% of the flips. */
  band: boolean;
  /** Draw the mean and the standard deviation. */
  marks: boolean;
}

export type BinControl = "view" | "all-paths" | "same-slot" | "slot" | "flips" | "tens" | "chance" | "one-ball" | "run" | "band" | "marks";

export const MAX_FLIPS: Record<BinView, number> = { paths: 6, balls: 10, bars: 100 };
export const MAX_BALLS = 1000;

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

// ---------- sequences ----------

export const headsIn = (seq: number): number => (seq === 0 ? 0 : (seq & 1) + headsIn(seq >> 1));
/** Flip r (0 = first) of a sequence of n flips. */
export const flipAt = (seq: number, n: number, r: number): 0 | 1 => ((seq >> (n - 1 - r)) & 1) as 0 | 1;
/** "HTHT" */
export const seqText = (seq: number, n: number): string => Array.from({ length: n }, (_, r) => (flipAt(seq, n, r) ? "H" : "T")).join("");
/** All sequences of n flips with k heads, starting with the ones that begin with heads. */
export const pathsTo = (n: number, k: number): number[] => Array.from({ length: 2 ** n }, (_, i) => 2 ** n - 1 - i).filter((s) => headsIn(s) === k);

/** The next sequence of n flips with the same number of heads; after the last one, the first again. */
export function nextPath(seq: number, n: number): number {
  const all = pathsTo(n, headsIn(seq));
  return all[(all.indexOf(seq) + 1) % all.length];
}

// ---------- probabilities ----------

const cache = new Map<string, { weights: bigint[]; total: bigint }>();

/** weights[k] / total = P(k heads) for k = 0 … n. */
function weightsOf(n: number, p20: number) {
  const key = `${n}/${p20}`;
  let hit = cache.get(key);
  if (!hit) {
    const [h, t] = [BigInt(p20), BigInt(20 - p20)];
    const weights = Array.from({ length: n + 1 }, (_, k) => choose(n, k) * h ** BigInt(k) * t ** BigInt(n - k));
    hit = { weights, total: BigInt(20) ** BigInt(n) };
    if (cache.size > 200) cache.clear();
    cache.set(key, hit);
  }
  return hit;
}

/** P(a ≤ heads ≤ b), exact. */
export function chanceBetween(n: number, p20: number, a: number, b: number): FractionBig {
  const { weights, total } = weightsOf(n, p20);
  return fractionBig(weights.slice(Math.max(0, a), b + 1).reduce((x, y) => x + y, BigInt(0)), total);
}
export const chanceOf = (n: number, p20: number, k: number): FractionBig => chanceBetween(n, p20, k, k);

/** Bar heights as floats, for drawing only. */
export function heightsOf(n: number, p20: number): number[] {
  const { weights, total } = weightsOf(n, p20);
  const all = Number(total);
  return weights.map((w) => Number(w) / all);
}

/** "63/256 ≈ 24.61%"; a fraction with many digits is left out: "≈ 7.959%". */
export function shareText(f: FractionBig): string {
  const share = exactShare(f);
  return f.den === BigInt(1) || f.text.length > 13 ? share : `${f.text} ${share.startsWith("under") || share.startsWith("over") ? `(${share})` : share}`;
}
export { exactShare };

/** The whole numbers of heads from 40% to 60% of n. Empty (from > to) for a few small n. */
export const bandOf = (n: number): { from: number; to: number } => ({ from: Math.ceil((2 * n) / 5), to: Math.floor((3 * n) / 5) });

/** "0.3" */
export const pText = (p20: number) => scaledText(p20 * 5, 2);
export const percentText = (p20: number) => `${p20 * 5}%`;
export const meanText = (n: number, p20: number) => scaledText(n * p20 * 5, 2);
/** √(np(1 − p)): the radicand is n · p20 · (20 − p20) / 400, a whole number of ten-thousandths. */
export const sdOf = (n: number, p20: number) => exactSqrt(n * p20 * (20 - p20) * 25, 2);
/** "√2.5 ≈ 1.581", "√4 = 2", "√8 = 2√2 ≈ 2.828". */
export function sdText(n: number, p20: number, sep = ""): string {
  const s = sdOf(n, p20);
  if (s.exact) return `${s.radical} = ${s.simplified}`;
  return `${s.radical}${s.simplified ? ` = ${s.simplified}` : ""} ≈ ${s.value.toPrecision(4)}${sep}`;
}

// ---------- balls ----------

const runs = new Map<string, readonly number[]>();

/** The way down of each of the 1000 balls of a run, as sequences. */
export function runOf(seed: number, n: number, p20: number): readonly number[] {
  const key = `${seed}/${n}/${p20}`;
  let hit = runs.get(key);
  if (!hit) {
    const rng = mulberry32(seed);
    hit = Array.from({ length: MAX_BALLS }, () => {
      let s = 0;
      for (let i = 0; i < n; i++) s = 2 * s + (flip(rng, p20 / 20) ? 1 : 0);
      return s;
    });
    if (runs.size > 50) runs.clear();
    runs.set(key, hit);
  }
  return hit;
}

/** How many of the first `balls` balls landed in each slot. */
export function landed(s: BinState): number[] {
  const counts = Array<number>(s.n + 1).fill(0);
  for (const b of runOf(s.seed, s.n, s.p20).slice(0, s.balls)) counts[headsIn(b)]++;
  return counts;
}

/** The average number of balls in slot k: "250", or "about 246" when it isn't whole. */
export function expectedText(s: BinState, k: number): string {
  const f = chanceOf(s.n, s.p20, k);
  const e = fractionBig(f.num * BigInt(s.balls), f.den);
  if (e.den === BigInt(1)) return e.text;
  return e.value < 1 ? "fewer than 1" : `about ${Math.round(e.value)}`;
}

/** "Run 1, 1000 balls: 265 in slot 5, about 246 expected." */
export function runText(s: BinState): string {
  if (s.balls === 0) return `Run ${s.seed}: no ball has fallen yet.`;
  return `Run ${s.seed}, ${s.balls} ${s.balls === 1 ? "ball" : "balls"}: ${landed(s)[s.k]} in slot ${s.k}, ${expectedText(s, s.k)} expected on average.`;
}

export const headsText = (k: number) => `${k} ${k === 1 ? "head" : "heads"}`;
export const flipsText = (n: number) => `${n} ${n === 1 ? "flip" : "flips"}`;

// ---------- state ----------

export function normalize(next: BinState, prev: BinState): BinState {
  const n = clamp(Math.round(next.n), 1, MAX_FLIPS[next.view]);
  const p20 = next.view === "paths" ? 10 : clamp(Math.round(next.p20), 1, 19);
  let k = clamp(Math.round(next.k), 0, n);
  let seq = next.seq;
  if (next.view === "paths") {
    const fits = seq < 2 ** n;
    // A new sequence decides the slot; a new slot or number of flips decides the sequence.
    if (fits && seq !== prev.seq) k = headsIn(seq);
    else if (!fits || headsIn(seq) !== k) seq = pathsTo(n, k)[0];
  }
  const newRun = next.balls === prev.balls && (n !== prev.n || p20 !== prev.p20);
  return { ...next, n, p20, k, seq, seed: Math.max(1, Math.round(next.seed)), balls: newRun ? 0 : clamp(Math.round(next.balls), 0, MAX_BALLS) };
}

/** Every in-between state is a true setting: whole flips (tens in the 40%–60% picture), whole balls, whole twentieths. */
export function interpolate(from: BinState, to: BinState, t: number): BinState {
  if (from.view !== to.view) return to;
  const lerp = (a: number, b: number) => Math.round(a + (b - a) * t);
  const tens = to.band && from.n % 10 === 0 && to.n % 10 === 0;
  const n = to.view === "paths" ? to.n : tens ? 10 * lerp(from.n / 10, to.n / 10) : lerp(from.n, to.n);
  const k = tens && 2 * to.k === to.n ? n / 2 : Math.min(n, to.k);
  return { ...to, n, k, p20: lerp(from.p20, to.p20), balls: from.seed === to.seed && from.n === to.n && from.p20 === to.p20 ? lerp(from.balls, to.balls) : to.balls };
}

export const initialState: BinState = { view: "bars", n: 10, p20: 10, k: 5, seq: 0b1010, seed: 1, balls: 0, trace: false, expected: true, band: false, marks: true };
