// Pure math for the page on polynomials. No React, so Node can check it.
//
// In the story and in Explore a polynomial is a · (x − r₁)(x − r₂)… with up to four roots. In Explore the roots are whole numbers, and a
// and the level are multiples of 1/2. So "how often does the level meet the curve" is counted exactly, with whole numbers.

import { big, num, once, tidy } from "@/lib/math/terms";

export type Look = "powers" | "roots" | "scale" | "guess" | "touch" | "far" | "level" | "factor" | "answer" | "free";

export interface PolyState {
  look: Look;
  /** The step about powers: the degree of the example. */
  deg: number;
  /** How many of the four roots are used. */
  n: number;
  r1: number;
  r2: number;
  r3: number;
  r4: number;
  /** The number in front. Never 0. */
  a: number;
  /** The height of the level line. 0 is the x-axis. */
  level: number;
  /** The x that is looked at. */
  x: number;
  /** The step about far out: the x at the right edge. */
  wide: number;
  /** The step about dividing: how many factors have been taken out. */
  out: number;
}
export type PolyControl = "deg" | "n" | "roots" | "a" | "level" | "x" | "wide" | "out" | "meet";

export const ROOT_MAX = 5;
export const A_MAX = 2;
export const GRID = 0.5;
export const LEVEL_MAX = 20;
export const WIDES = [6, 10, 20, 50, 100] as const;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v)) + 0;
export const snapTo = (v: number, step: number, lo: number, hi: number) => tidy(clamp(Math.round(v / step) * step, lo, hi));
/** The slider for a steps over 0, because then no polynomial would be left. */
export const skipZero = (next: number, now: number) => (next !== 0 ? next : now > 0 ? -GRID : GRID);

// ---------- polynomials as lists of numbers, the constant first ----------

export type Coefs = readonly number[];
/** The examples of the first step, by degree. */
export const EXAMPLES: Record<number, Coefs> = { 1: [1, 1], 2: [-3, 0, 1], 3: [-1, -1, 2, 1], 4: [1, 1, -4, 0, 1] };

export const valueOf = (c: Coefs, x: number) => c.reduceRight((sum, v) => sum * x + v, 0);
export const times = (c: Coefs, r: number): number[] => [...c, 0].map((_, i) => (c[i - 1] ?? 0) - r * (c[i] ?? 0));
const slopeCoefs = (c: Coefs): number[] => c.slice(1).map((v, i) => v * (i + 1));
type Roots = Pick<PolyState, "n" | "r1" | "r2" | "r3" | "r4">;
export const rootsOf = (s: Roots): number[] => [s.r1, s.r2, s.r3, s.r4].slice(0, s.n);
export const coefsOf = (s: Roots & Pick<PolyState, "a">): number[] => rootsOf(s).reduce<number[]>(times, [s.a]).map(tidy);
/** Worked out from the factors, so that it is exactly 0 at the roots. */
export const heightAt = (s: Roots & Pick<PolyState, "a">, x: number) => rootsOf(s).reduce((p, r) => p * (x - r), s.a);

/** The real roots of any polynomial here, from left to right, each one once. Between two turns there is at most one. */
export function realRoots(c: Coefs): number[] {
  if (c.length < 2) return [];
  if (c.length === 2) return [-c[0] / c[1]];
  const turns = realRoots(slopeCoefs(c));
  const reach = 1 + Math.max(...c.slice(0, -1).map((v) => Math.abs(v / c[c.length - 1])));
  const edges = [-reach, ...turns, reach];
  const tiny = 1e-9 * Math.max(1, ...c.map(Math.abs));
  const found: number[] = turns.filter((t) => Math.abs(valueOf(c, t)) < tiny);
  for (let i = 1; i < edges.length; i++) {
    let [lo, hi] = [edges[i - 1], edges[i]];
    const [p, q] = [valueOf(c, lo), valueOf(c, hi)];
    if (Math.abs(p) < tiny || Math.abs(q) < tiny || p * q > 0) continue;
    for (let k = 0; k < 80; k++) {
      const mid = (lo + hi) / 2;
      if (valueOf(c, mid) * p > 0) lo = mid;
      else hi = mid;
    }
    found.push((lo + hi) / 2);
  }
  return found.sort((u, v) => u - v);
}
/** The heights of the turns. */
export const turnHeights = (c: Coefs) => realRoots(slopeCoefs(c)).map((x) => valueOf(c, x));

// ---------- counting exactly ----------

const B0 = BigInt(0);
const abs = (v: bigint) => (v < B0 ? -v : v);
type Big = bigint[];
const trim = (c: Big): Big => {
  const end = c.reduce((last, v, i) => (v === B0 ? last : i + 1), 0);
  const cut = c.slice(0, end);
  const g = cut.reduce((a, b) => {
    let [x, y] = [abs(a), abs(b)];
    while (y > B0) [x, y] = [y, x % y];
    return x;
  }, B0);
  return g > B0 ? cut.map((v) => v / g) : cut;
};
/** The remainder of p ÷ q times a positive number, so its signs are right and it stays whole. */
function rest(p: Big, q: Big): Big {
  let r = p;
  const lead = q[q.length - 1];
  while (r.length >= q.length) {
    const top = r[r.length - 1];
    const by = lead < B0 ? -top : top;
    const shift = r.length - q.length;
    const next = r.map((v, i) => v * abs(lead) - by * (q[i - shift] ?? B0));
    r = trim(next.slice(0, -1));
    if (r.length === 0) break;
  }
  return r;
}
/** How many different real numbers x give p(x) = level. Sturm's theorem, with whole numbers only. Needs 2·p and 2·level to be whole. */
export function countMeetings(c: Coefs, level: number): number {
  const first = trim(c.map((v, i) => BigInt(Math.round(2 * (i === 0 ? v - level : v)))));
  const chain: Big[] = [first, trim(first.slice(1).map((v, i) => v * BigInt(i + 1)))];
  while (chain[chain.length - 1].length > 1) {
    const r = rest(chain[chain.length - 2], chain[chain.length - 1]);
    if (r.length === 0) break;
    chain.push(r.map((v) => -v));
  }
  const changes = (signs: number[]) => signs.filter((v, i) => i > 0 && v !== signs[i - 1]).length;
  const lead = (p: Big) => (p[p.length - 1] > B0 ? 1 : -1);
  return changes(chain.map((p) => (p.length % 2 === 0 ? -lead(p) : lead(p)))) - changes(chain.map(lead));
}
const onGrid = (s: PolyState) => [s.r1, s.r2, s.r3, s.r4].every(Number.isInteger) && Number.isInteger(2 * s.a) && Number.isInteger(2 * s.level);
/** Where the level line meets the curve. On the grid of Explore the number of places is exact. */
export function meetings(s: PolyState): { count: number; xs: number[] } {
  const c = coefsOf(s);
  const xs = s.level === 0 ? [...new Set(rootsOf(s))].sort((p, q) => p - q) : realRoots([c[0] - s.level, ...c.slice(1)]);
  return { count: onGrid(s) ? countMeetings(c, s.level) : xs.length, xs };
}

/** The parts of the axis between the roots, each with the sign of the curve there. */
export function signParts(s: PolyState, from: number, to: number): { from: number; to: number; sign: 1 | -1 }[] {
  const roots = [...rootsOf(s)].sort((p, q) => p - q);
  const inside = [...new Set(roots)].filter((r) => r > from && r < to);
  const edges = [from, ...inside, to];
  return edges.slice(1).map((end, i) => {
    const mid = (edges[i] + end) / 2;
    const flips = roots.filter((r) => r > mid).length;
    return { from: edges[i], to: end, sign: (flips % 2 === 0) === s.a > 0 ? 1 : -1 };
  });
}

// ---------- texts ----------

const POWERS = ["", "x", "x²", "x³", "x⁴"];
/** "x³ + 2x² − x − 1", "−0.5x² + 3" */
export function polyText(c: Coefs): string {
  const parts = c
    .map((v, i) => ({ v: tidy(v), i }))
    .filter(({ v }) => v !== 0)
    .reverse()
    .map(({ v, i }, k) => {
      const size = Math.abs(v) === 1 && i > 0 ? "" : num(Math.abs(v));
      const sign = v < 0 ? (k ? " − " : "−") : k ? " + " : "";
      return `${sign}${size}${POWERS[i]}`;
    });
  return once(parts.join("") || "0");
}
/** "x + 2", "x", "x − 5" */
export const minus = (r: number) => (tidy(r) === 0 ? "x" : `x ${r < 0 ? "+" : "−"} ${num(Math.abs(r))}`);
const front = (a: number) => (a === 1 ? "" : a === -1 ? "−" : a === 0.5 ? "½" : a === -0.5 ? "−½" : num(a));
const RAISED = ["", "", "²", "³", "⁴"];
/** "½(x + 2)(x − 3)²": equal roots are put together. */
export function factored(s: Roots & Pick<PolyState, "a">): string {
  const roots = [...rootsOf(s)].sort((p, q) => p - q);
  const groups = [...new Set(roots)].map((r) => ({ r, k: roots.filter((q) => q === r).length }));
  // A plain x comes first.
  groups.sort((p, q) => Number(q.r === 0) - Number(p.r === 0) || p.r - q.r);
  const alone = groups.length === 1 && groups[0].k === 1 && s.a === 1;
  return once(front(s.a) + groups.map(({ r, k }) => `${r === 0 ? "x" : alone ? minus(r) : `(${minus(r)})`}${RAISED[k]}`).join(""));
}
/** "y = x²", "y ≈ 1.2x²" */
export const yIs = (t: string) => (t.startsWith("≈") ? `y ${t}` : `y = ${t}`);
const par = (v: number) => (tidy(v) < 0 ? `(${num(v)})` : num(v));
/** "½ · 5 · 2 · (−2) = −10" */
export function worked(s: Roots & Pick<PolyState, "a">, x: number): string {
  const parts = [...(s.a === 1 ? [] : [s.a === 0.5 ? "½" : par(s.a)]), ...rootsOf(s).map((r) => par(x - r))];
  const left = once(parts.join(" · "));
  const v = big(heightAt(s, x));
  return `${left} ${left.includes("≈") ? `≈ ${v.replace("≈ ", "")}` : v.includes("≈") ? v : `= ${v}`}`;
}
/** "x = 3", "x ≈ 2.346" */
export const named = (name: string, v: number): string => {
  const t = big(v);
  return t.startsWith("≈") ? `${name} ${t}` : `${name} = ${t}`;
};
export const timesWord = (n: number) => (n === 0 ? "never" : n === 1 ? "once" : n === 2 ? "twice" : `${["three", "four"][n - 3]} times`);
/** What the curve does far out on the left and on the right. */
export function ends(s: Pick<PolyState, "n" | "a">): { left: "up" | "down"; right: "up" | "down" } {
  const right = s.a > 0 ? "up" : "down";
  return { left: s.n % 2 === 0 ? right : right === "up" ? "down" : "up", right };
}
/** How high the curve is compared with its highest power alone, as a share: "54%", "≈ 91.7%". */
export function shareText(s: PolyState): string {
  const pct = (100 * heightAt(s, s.wide)) / (s.a * s.wide ** s.n);
  const tenths = Math.round(pct * 10);
  return `${Math.abs(pct * 10 - tenths) < 1e-9 ? "" : "≈ "}${tenths / 10}%`;
}

// ---------- the division in the story ----------

/** x³ − 4x² − 7x + 10 after 0, 1, 2 and 3 factors have been taken out. */
export const TAKEN = [1, -2, 5] as const;
export const leftOver = (out: number): number[] => TAKEN.slice(out).reduce<number[]>(times, [1]);

// ---------- state ----------

/** The curve of the question. Solves none of the challenges. */
export const initialState: PolyState = { look: "free", deg: 3, n: 3, r1: -2, r2: 1, r3: 5, r4: 4, a: 0.5, level: 0, x: 3, wide: 6, out: 0 };

export function normalize(s: PolyState): PolyState {
  const r = (v: number) => clamp(v, -ROOT_MAX, ROOT_MAX);
  const a = clamp(s.a, -A_MAX, A_MAX);
  return {
    ...s,
    deg: clamp(Math.round(s.deg), 1, 4),
    n: clamp(Math.round(s.n), 1, 4),
    r1: r(s.r1),
    r2: r(s.r2),
    r3: r(s.r3),
    r4: r(s.r4),
    a: a === 0 ? GRID : a,
    level: clamp(s.level, -LEVEL_MAX, LEVEL_MAX),
    x: clamp(s.x, -4, 7),
    wide: clamp(s.wide, WIDES[0], WIDES[WIDES.length - 1]),
    out: clamp(Math.round(s.out), 0, 3),
  };
}
export function interpolate(from: PolyState, to: PolyState, t: number): PolyState {
  const lerp = (p: number, q: number) => (t === 1 ? q : p + (q - p) * t);
  return normalize({
    ...to,
    r1: lerp(from.r1, to.r1),
    r2: lerp(from.r2, to.r2),
    r3: lerp(from.r3, to.r3),
    r4: lerp(from.r4, to.r4),
    a: from.a * to.a > 0 ? lerp(from.a, to.a) : to.a,
    level: lerp(from.level, to.level),
    x: lerp(from.x, to.x),
    // Zooming out is a steady factor, not a steady step.
    wide: t === 1 ? to.wide : from.wide * (to.wide / from.wide) ** t,
  });
}

// ---------- the height scale in Explore ----------

const SCALES: readonly { top: number; every: number }[] = [
  { top: 5, every: 2 },
  { top: 10, every: 5 },
  { top: 15, every: 5 },
  { top: 25, every: 10 },
  { top: 50, every: 20 },
  { top: 100, every: 50 },
  { top: 200, every: 100 },
  { top: 400, every: 200 },
  { top: 800, every: 400 },
  { top: 1600, every: 800 },
  { top: 2400, every: 1000 },
];
/** The smallest scale on which the turns, the height at 0 and the level line are all in the picture. */
export function scaleFor(s: PolyState): { top: number; every: number } {
  const c = coefsOf(s);
  const need = Math.max(Math.abs(s.level), Math.abs(c[0]), ...turnHeights(c).map(Math.abs));
  return SCALES.find((v) => v.top >= need) ?? SCALES[SCALES.length - 1];
}
