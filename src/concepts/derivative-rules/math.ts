// Pure math for the derivative rules page. No React, so Node can check it.
//
// The café: the price is 3 + rise · t dollars and 200 − lost · t cups are sold, t days from now. All control values are short decimals,
// so every amount of money on the controls' grids has at most four decimals and is shown exactly.

import { fmt } from "@/lib/format";
import { eq, factor, num, tidy } from "@/lib/math/terms";

export type View = "cafe" | "powers" | "cafe-chain" | "divide" | "functions" | "chain";
/** What the text beside the café's rectangle says. */
export type Panel = "takings" | "plan" | "change" | "per-day" | "corner" | "now";
export type FnId = "const" | "line" | "x" | "square" | "cube" | "root";
export type InnerId = "minus" | "triple" | "square" | "line";
export type OuterId = "square" | "cube" | "triple" | "inverse";

export interface RulesState {
  view: View;
  panel: Panel;
  /** Dollars the price goes up per day. */
  rise: number;
  /** Cups fewer sold per day. */
  lost: number;
  /** Days from now. */
  h: number;
  /** 2: a square. 3: a cube. */
  n: 2 | 3;
  f: FnId;
  g: FnId;
  inner: InnerId;
  outer: OuterId;
  x: number;
  dx: number;
}

export type RulesControl = "view" | "rise" | "lost" | "h" | "n" | "x" | "dx" | "fns" | "chain";

export const PRICE = 3;
export const CUPS = 200;
/** Cups lost per dollar, for the café's chain: 320 − 40 · price cups are sold. */
export const CUPS_PER_DOLLAR = 40;
export const RISE_RANGE = [0, 0.2] as const;
export const LOST_RANGE = [0, 10] as const;
export const H_MAX = 10;
/** The slider's stops for the length of the step, in days. */
export const H_STOPS: readonly number[] = [...Array.from({ length: 9 }, (_, i) => (i + 1) / 10), ...Array.from({ length: 10 }, (_, i) => i + 1)];
export const DX_STOPS: readonly number[] = [0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5];
export function stopOf(stops: readonly number[], v: number): number {
  let best = 0;
  stops.forEach((s, i) => {
    if (Math.abs(s - v) < Math.abs(stops[best] - v)) best = i;
  });
  return best;
}
export const X_RANGE: Record<View, readonly [number, number]> = { cafe: [0.2, 3], powers: [1, 3], "cafe-chain": [0.2, 3], divide: [0.5, 3], functions: [0.2, 2], chain: [0.2, 2] };

export interface Fn {
  /** "x²" */
  label: string;
  tex: string;
  dlabel: string;
  f: (x: number) => number;
  df: (x: number) => number;
}

export const FNS: Record<FnId, Fn> = {
  const: { label: "3", tex: "3", dlabel: "0", f: () => 3, df: () => 0 },
  line: { label: "4 − x", tex: "4 - x", dlabel: "−1", f: (x) => 4 - x, df: () => -1 },
  x: { label: "x", tex: "x", dlabel: "1", f: (x) => x, df: () => 1 },
  square: { label: "x²", tex: "x^2", dlabel: "2x", f: (x) => x * x, df: (x) => 2 * x },
  cube: { label: "x³", tex: "x^3", dlabel: "3x²", f: (x) => x ** 3, df: (x) => 3 * x * x },
  root: { label: "√x", tex: "\\sqrt{x}", dlabel: "1/(2√x)", f: Math.sqrt, df: (x) => 1 / (2 * Math.sqrt(x)) },
};
export const FN_IDS: readonly FnId[] = ["const", "line", "x", "square", "cube", "root"];

export const INNER: Record<InnerId, Fn> = {
  minus: { label: "−2x", tex: "-2x", dlabel: "−2", f: (x) => -2 * x, df: () => -2 },
  triple: { label: "3x", tex: "3x", dlabel: "3", f: (x) => 3 * x, df: () => 3 },
  square: { label: "x²", tex: "x^2", dlabel: "2x", f: (x) => x * x, df: (x) => 2 * x },
  line: { label: "3x + 1", tex: "3x + 1", dlabel: "3", f: (x) => 3 * x + 1, df: () => 3 },
};
export const OUTER: Record<OuterId, Fn> = {
  square: { label: "u²", tex: "u^2", dlabel: "2u", f: (u) => u * u, df: (u) => 2 * u },
  cube: { label: "u³", tex: "u^3", dlabel: "3u²", f: (u) => u ** 3, df: (u) => 3 * u * u },
  triple: { label: "3u", tex: "3u", dlabel: "3", f: (u) => 3 * u, df: () => 3 },
  inverse: { label: "1/u", tex: "\\frac{1}{u}", dlabel: "−1/u²", f: (u) => 1 / u, df: (u) => -1 / (u * u) },
};
export const INNER_IDS: readonly InnerId[] = ["minus", "triple", "square", "line"];
export const OUTER_IDS: readonly OuterId[] = ["square", "cube", "triple", "inverse"];

/** A product's change, cut into a strip for each factor and the corner. In the state's own units. */
export interface Parts {
  /** The two factors now, and how much each one changes. */
  a: number;
  b: number;
  da: number;
  db: number;
  /** da · b, a · db and da · db. */
  first: number;
  second: number;
  corner: number;
  total: number;
}
const parts = (a: number, b: number, da: number, db: number): Parts => ({ a, b, da, db, first: tidy(da * b), second: tidy(a * db), corner: tidy(da * db), total: tidy(da * b + a * db + da * db) });

export const cafe = (s: Pick<RulesState, "rise" | "lost" | "h">): Parts => parts(PRICE, CUPS, s.rise * s.h, -s.lost * s.h);
/** The two parts of the slope right now, in dollars per day. */
export const cafeNow = (s: Pick<RulesState, "rise" | "lost">) => ({ first: tidy(CUPS * s.rise), second: tidy(-PRICE * s.lost), total: tidy(CUPS * s.rise - PRICE * s.lost) });

export function product(s: Pick<RulesState, "f" | "g" | "x" | "dx">): Parts {
  const [f, g] = [FNS[s.f].f, FNS[s.g].f];
  return parts(f(s.x), g(s.x), f(s.x + s.dx) - f(s.x), g(s.x + s.dx) - g(s.x));
}
export function productNow(s: Pick<RulesState, "f" | "g" | "x">) {
  const [f, g] = [FNS[s.f], FNS[s.g]];
  const first = tidy(f.df(s.x) * g.f(s.x));
  const second = tidy(f.f(s.x) * g.df(s.x));
  return { first, second, total: tidy(first + second) };
}

/** The growth of x² or x³: the strips (or slabs) and everything smaller. */
export function power(s: Pick<RulesState, "n" | "x" | "dx">) {
  const { n, x, dx } = s;
  const side = tidy(x ** (n - 1) * dx);
  const total = tidy((x + dx) ** n - x ** n);
  return { value: tidy(x ** n), side, sides: tidy(n * side), rest: tidy(total - n * side), total, slope: tidy(n * x ** (n - 1)) };
}

/** A rectangle x by 1/x. What it gains on the right is exactly what it loses on top. */
export function divide(s: Pick<RulesState, "x" | "dx">) {
  const { x, dx } = s;
  return { height: 1 / x, next: 1 / (x + dx), moved: dx / (x + dx), slope: -1 / (x * x), average: -1 / (x * (x + dx)) };
}

export interface Chain {
  x: number;
  u: number;
  y: number;
  dx: number;
  du: number;
  dy: number;
  /** The rates right now, not over the step. */
  inner: number;
  outer: number;
  total: number;
}
export function chain(s: Pick<RulesState, "inner" | "outer" | "x" | "dx">): Chain {
  const [g, f] = [INNER[s.inner], OUTER[s.outer]];
  const u = g.f(s.x);
  const u2 = g.f(s.x + s.dx);
  const [inner, outer] = [g.df(s.x), f.df(u)];
  return { x: s.x, u, y: f.f(u), dx: s.dx, du: u2 - u, dy: f.f(u2) - f.f(u), inner, outer, total: tidy(inner * outer) };
}
export function cafeChain(s: Pick<RulesState, "rise" | "h">): Chain {
  const du = tidy(s.rise * s.h);
  return { x: 0, u: PRICE, y: CUPS, dx: s.h, du, dy: tidy(-CUPS_PER_DOLLAR * du), inner: s.rise, outer: -CUPS_PER_DOLLAR, total: tidy(-CUPS_PER_DOLLAR * s.rise) };
}

// ---------- numbers as text ----------

/** "$200", "$7.60", "$0.004", "≈ $7.6123": an amount without its sign. */
export function dollars(v: number): string {
  const a = Math.abs(tidy(v));
  const t = num(a);
  if (t.startsWith("≈")) return `≈ $${fmt(a, 4).text}`;
  return `$${Number.isInteger(a) || (Math.round(a * 100) / 100 !== a) ? t : a.toFixed(2)}`;
}
/** "+$200", "−$120", "$0" */
export const moneyChange = (v: number): string => {
  const t = dollars(v);
  const sign = tidy(v) === 0 ? "" : v < 0 ? "−" : "+";
  return t.startsWith("≈") ? `≈ ${sign}${t.slice(2)}` : `${sign}${t}`;
};
/** "3 · 9 = 27", "3 · (−0.3906) ≈ −1.172": one sign speaks for all rounded numbers. */
export function productText(a: number, b: number): string {
  const [s, t] = [num(a), factor(b)];
  const total = eq(tidy(a * b));
  const rounded = [s, t, total].some((v) => v.includes("≈"));
  const bare = (v: string) => v.replace("≈ ", "");
  return `${bare(s)} · ${bare(t)} ${rounded ? "≈" : "="} ${total.replace(/^[=≈] /, "")}`;
}
/** "10 days", "1 day", "0.1 days", "≈ 3.162 days" */
export const days = (h: number): string => `${num(h)} ${tidy(h) === 1 ? "day" : "days"}`;
export const upOrDown = (v: number) => (tidy(v) === 0 ? "neither up nor down" : v > 0 ? "up" : "down");

// ---------- state ----------

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v)) + 0;

export function normalize(s: RulesState): RulesState {
  const [lo, hi] = X_RANGE[s.view];
  return {
    ...s,
    rise: clamp(s.rise, RISE_RANGE[0], RISE_RANGE[1]),
    lost: Math.round(clamp(s.lost, LOST_RANGE[0], LOST_RANGE[1])),
    h: clamp(s.h, 0, H_MAX),
    x: clamp(s.x, lo, hi),
    dx: clamp(s.dx, 0, 1),
  };
}

export function interpolate(from: RulesState, to: RulesState, t: number): RulesState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  // Shrinking by equal factors, so that the small steps get as much time as the big ones.
  const shrink = (a: number, b: number) => (a > 0 && b > 0 && b < a ? a * (b / a) ** t : lerp(a, b));
  return normalize({ ...to, rise: lerp(from.rise, to.rise), h: shrink(from.h, to.h), x: lerp(from.x, to.x), dx: shrink(from.dx, to.dx) });
}

export const initialState: RulesState = { view: "cafe", panel: "per-day", rise: 0.1, lost: 4, h: 10, n: 2, f: "square", g: "line", inner: "triple", outer: "square", x: 1.5, dx: 0.5 };
