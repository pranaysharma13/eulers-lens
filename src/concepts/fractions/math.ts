// Pure math for the fractions page. No React, so Node can check it.
//
// Every fraction is a pair of whole numbers, so sums, products and comparisons are exact. Only the window of the picture
// (how far it is zoomed in) moves smoothly, and no number on the page depends on that.

import { addFractions, compareFractions, fraction, lcm, mulFractions, subFractions, type Fraction } from "@/lib/math/exact";
import { fmt } from "@/lib/format";

/** One fraction, two fractions, halfway again and again, or the diagonal of the unit square. */
export type View = "one" | "two" | "between" | "root";
export type Op = "cmp" | "add" | "sub" | "mul";
/** As written: 2/4 stays 2/4. */
export interface Frac {
  n: number;
  d: number;
}

export interface FracState {
  view: View;
  op: Op;
  p: Frac;
  q: Frac;
  /** One fraction: every part is cut into this many smaller ones. */
  split: number;
  /** Adding and subtracting: how far the second piece has slid into place, 0 to 1. */
  slide: number;
  /** Draw the grid that both fractions sit on. */
  grid: boolean;
  /** Mark √2 on the line. */
  root: boolean;
  /** 1, 10 or 100 times larger, and in between while it zooms. */
  zoom: number;
  /** Halfway again: how many times. In between while the picture zooms. */
  halvings: number;
  /** The diagonal: 0 = across the square, 1 = lying on the line. */
  swing: number;
  /** The guess: show the names, not the points. */
  hide: boolean;
  /** Explore: fractions up to 2, so the line is longer. */
  wide: boolean;
}

export type FracControl = "p" | "q" | "split" | "op" | "grid" | "root" | "zoom" | "halvings" | "swing" | "pairs" | "slide";

export const MAX_D = 20;
export const MAX_HALVINGS = 8;
export const LO: Frac = { n: 3, d: 5 };
export const HI: Frac = { n: 5, d: 8 };

export const ratio = ({ n, d }: Frac) => ({ num: n, den: d });
export const reduced = (f: Frac): Fraction => fraction(f.n, f.d)!;
export const raw = ({ n, d }: Frac) => (d === 1 ? String(n) : `${n}/${d}`);
/** "3/8 = 0.375", "2/4 = 1/2 = 0.5", "8/4 = 2". */
export function fullText(f: Frac): string {
  const r = reduced(f);
  return raw(f) === r.text ? r.full : `${raw(f)} = ${r.full}`;
}
export const same = (a: Frac, b: Frac) => a.n === b.n && a.d === b.d;

export function combine(op: Op, p: Frac, q: Frac): Fraction {
  if (op === "add") return addFractions(ratio(p), ratio(q));
  if (op === "mul") return mulFractions(ratio(p), ratio(q));
  return subFractions(ratio(p), ratio(q));
}

/** The parts of the grid that both fractions sit on; for a product, the parts it is counted in. */
export const gridOf = (op: Op, p: Frac, q: Frac) => (op === "mul" ? p.d * q.d : lcm(p.d, q.d));
/** p written with the denominator D, a multiple of its own. */
export const over = (f: Frac, D: number) => `${(f.n * D) / f.d}/${D}`;

export function gapOf(p: Frac, q: Frac): Fraction {
  const g = combine("sub", p, q);
  return g.num < 0 ? fraction(-g.num, g.den)! : g;
}

/** "5/8 > 3/5, by 1/40", "2/4 = 1/2". */
export function comparison(p: Frac, q: Frac): string {
  const c = compareFractions(ratio(p), ratio(q));
  return c === 0 ? `${raw(p)} = ${raw(q)}` : `${raw(p)} ${c > 0 ? ">" : "<"} ${raw(q)}, by ${gapOf(p, q).text}`;
}

/** "1/2 + 1/3 = 3/6 + 2/6 = 5/6", "2/3 × 3/4 = 6/12 = 1/2". */
export function working(op: Op, p: Frac, q: Frac): string {
  if (op === "cmp") return comparison(p, q);
  const r = combine(op, p, q);
  const D = gridOf(op, p, q);
  const parts: string[] = [];
  if (op === "mul") {
    parts.push(`${raw(p)} × ${raw(q)}`, raw({ n: p.n * q.n, d: D }));
  } else {
    const sign = op === "add" ? "+" : "−";
    parts.push(`${raw(p)} ${sign} ${raw(q)}`, `${raw({ n: (p.n * D) / p.d, d: D })} ${sign} ${raw({ n: (q.n * D) / q.d, d: D })}`);
    const top = (p.n * D) / p.d + ((op === "add" ? 1 : -1) * q.n * D) / q.d;
    parts.push(D === 1 ? r.text : `${top < 0 ? "−" : ""}${Math.abs(top)}/${D}`);
  }
  parts.push(r.text);
  return parts.filter((t, i) => i === 0 || t !== parts[i - 1]).join(" = ");
}

/** 5/8, then halfway to 3/5, then halfway again: the point after k halvings. */
export function halfway(k: number): Fraction {
  let f = fraction(HI.n, HI.d)!;
  for (let i = 0; i < k; i++) {
    const s = addFractions(ratio(LO), f);
    f = fraction(s.num, 2 * s.den)!;
  }
  return f;
}

/** "≈ 0.01421": how far a fraction is from √2. Never exact, because √2 is not a fraction. */
export const fromRoot = (f: Frac) => `≈ ${fmt(Math.abs(f.n / f.d - Math.SQRT2)).text}`;

/** The whole stretch of the line for an operation. It depends only on the operation, so it never changes during a drag. */
export function stretch(s: Pick<FracState, "view" | "op" | "wide">): [number, number] {
  if (s.view === "one" || s.op === "cmp") return [0, s.wide ? 2 : 1];
  if (s.op === "add") return [0, s.wide ? 4 : 1];
  if (s.op === "sub") return s.wide ? [-2, 2] : [-1, 1];
  return [0, s.wide ? 4 : 1];
}

/** What the picture zooms in on: the first fraction, or the result. */
export const focusOf = (s: FracState) => (s.view === "one" || s.op === "cmp" ? s.p.n / s.p.d : combine(s.op, s.p, s.q).value);

/** The part of the line in view. The focus keeps its place on screen while the picture zooms. */
export function windowOf(s: FracState): [number, number] {
  const [lo, hi] = stretch(s);
  const at = focusOf(s);
  return [at - (at - lo) / s.zoom, at + (hi - at) / s.zoom];
}

/** The window for "halfway again": 3/5 stays put, and the point before the newest one moves to the right edge. */
export function halvingWindow(halvings: number): [number, number] {
  const w = (1 / 40) * 2 ** (1 - halvings) * 1.5;
  return [0.6 - 0.2 * w, 0.6 + 0.8 * w];
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function normalize(next: FracState): FracState {
  const fix = (f: Frac): Frac => {
    const d = clamp(Math.round(f.d), 1, MAX_D);
    const n = clamp(Math.round(f.n), 0, 2 * d);
    return n === f.n && d === f.d ? f : { n, d };
  };
  return {
    ...next,
    p: fix(next.p),
    q: fix(next.q),
    split: clamp(Math.round(next.split), 1, 8),
    slide: clamp(next.slide, 0, 1),
    zoom: clamp(next.zoom, 1, 1000),
    halvings: clamp(next.halvings, 1, MAX_HALVINGS),
    swing: clamp(next.swing, 0, 1),
  };
}

export function interpolate(from: FracState, to: FracState, t: number): FracState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  // The count moves one part at a time while the cut stays the same.
  const slideTo = (a: Frac, b: Frac): Frac => (a.d === b.d ? { n: Math.round(lerp(a.n, b.n)), d: b.d } : b);
  return {
    ...to,
    p: slideTo(from.p, to.p),
    q: slideTo(from.q, to.q),
    split: Math.round(lerp(from.split, to.split)),
    slide: lerp(from.slide, to.slide),
    zoom: from.zoom * (to.zoom / from.zoom) ** t,
    halvings: lerp(from.halvings, to.halvings),
    swing: lerp(from.swing, to.swing),
  };
}

export const ADD_PAIRS: readonly (readonly [Frac, Frac])[] = [
  [{ n: 1, d: 2 }, { n: 1, d: 3 }],
  [{ n: 1, d: 4 }, { n: 1, d: 6 }],
  [{ n: 2, d: 5 }, { n: 1, d: 2 }],
];
export const MUL_PAIRS: readonly (readonly [Frac, Frac])[] = [
  [{ n: 2, d: 3 }, { n: 3, d: 4 }],
  [{ n: 1, d: 2 }, { n: 4, d: 5 }],
  [{ n: 3, d: 2 }, { n: 1, d: 2 }],
];
export const CMP_PAIRS: readonly (readonly [Frac, Frac])[] = [
  [HI, LO],
  [{ n: 3, d: 7 }, { n: 4, d: 9 }],
  [{ n: 7, d: 12 }, { n: 4, d: 7 }],
];

export const initialState: FracState = {
  view: "two",
  op: "cmp",
  p: { n: 3, d: 4 },
  q: { n: 5, d: 6 },
  split: 1,
  slide: 1,
  grid: false,
  root: false,
  zoom: 1,
  halvings: 1,
  swing: 0,
  hide: false,
  wide: true,
};
