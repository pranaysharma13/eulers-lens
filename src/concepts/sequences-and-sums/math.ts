// Pure math for the page on sequences and sums. No React, so Node can check it.
//
// The first term is a whole number, and the step and the factor are multiples of 1/2. Up to 20 terms with a factor and up to 50 with a
// step, every term and every sum is a number that JavaScript holds exactly. Long decimals are rounded only as text, with a "≈".

import { fraction } from "@/lib/math/exact";
import { big, num } from "@/lib/math/terms";

export type Look = "steps" | "factors" | "guess" | "pair" | "double" | "half" | "diff" | "collapse" | "answer" | "free";
export type Kind = "add" | "times";

export interface SeqState {
  look: Look;
  kind: Kind;
  first: number;
  /** What is added at each step. */
  d: number;
  /** What each term is multiplied by. */
  q: number;
  /** The number of terms. Always whole, also while something moves. */
  n: number;
  /** 0: one staircase. 1: the second one lies on top of it. */
  fit: number;
  /** Explore: show why the sum has a short formula. */
  why: boolean;
}
export type SeqControl = "kind" | "first" | "d" | "q" | "n" | "fit" | "why";

export const FIRST_MAX = 10;
export const D_RANGE = [-5, 10] as const;
export const Q_RANGE = [-2, 3] as const;
export const GRID = 0.5;
/** The fewest and the most terms in each picture. */
export function nRange(s: Pick<SeqState, "look" | "kind">): readonly [number, number] {
  switch (s.look) {
    case "steps":
      return [1, 10];
    case "factors":
      return [1, 6];
    case "double":
    case "half":
      return [1, 10];
    case "diff":
      return [1, 6];
    case "collapse":
      return [1, 20];
    case "guess":
    case "pair":
    case "answer":
      return [2, 40];
    default:
      return s.kind === "add" ? [1, 50] : [1, 20];
  }
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v)) + 0;

// ---------- terms and sums ----------

export type Rule = Pick<SeqState, "kind" | "first" | "d" | "q">;
/** Term n, counted from 1. */
export function term(s: Rule, n: number): number {
  if (s.kind === "add") return s.first + (n - 1) * s.d;
  let v = s.first;
  for (let i = 1; i < n; i++) v *= s.q;
  return v + 0;
}
export const termsOf = (s: Rule & Pick<SeqState, "n">): number[] => Array.from({ length: s.n }, (_, i) => term(s, i + 1));
export const sumOf = (s: Rule & Pick<SeqState, "n">): number => termsOf(s).reduce((a, b) => a + b, 0);
/** 1 + 2 + … + n */
export const stairs = (n: number) => (n * (n + 1)) / 2;
/** With a factor between −1 and 1: the number that the sums close in on, first ÷ (1 − q). */
export const limitOf = (s: Rule) => (s.kind === "times" && Math.abs(s.q) < 1 ? fraction(s.first, 1 - s.q) : null);

// ---------- texts ----------

const RAISED = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const LOWERED = "₀₁₂₃₄₅₆₇₈₉";
const digits = (n: number, set: string) => [...String(n)].map((d) => set[Number(d)]).join("");
export const sup = (n: number) => digits(n, RAISED);
export const sub = (n: number) => digits(n, LOWERED);
export const par = (v: number) => (v < 0 ? `(${num(v)})` : num(v));
/** "= 50", "≈ 1,478" */
export const eqBig = (v: number) => {
  const t = big(v);
  return t.startsWith("≈") ? t : `= ${t}`;
};
/** "3, 7, 11, …, 39" */
export function listText(values: readonly number[]): string {
  const t = values.map(big);
  return t.length <= 5 ? t.join(", ") : `${t.slice(0, 3).join(", ")}, …, ${t[t.length - 1]}`;
}
/** "1 + 2 + 3 + … + 40" */
export function sumText(parts: readonly string[], most = 5): string {
  return parts.length <= most ? parts.join(" + ") : `${parts.slice(0, 2).join(" + ")} + … + ${parts[parts.length - 1]}`;
}
/** 1, 1/2, 1/4, … as text. */
export const halfText = (i: number) => (i === 0 ? "1" : `1/${2 ** i}`);
/** 1 + 1/2 + … with n terms: 2 − 1/2ⁿ⁻¹. */
export const halfSum = (n: number) => fraction(2 ** n - 1, 2 ** (n - 1))!;
/** Term n of the rule in words of numbers: "3 + 4 · 4 = 19", "3 · 2⁴ = 48". */
export function termWork(s: Rule, n: number): string {
  const v = eqBig(term(s, n));
  return s.kind === "add" ? `${num(s.first)} + ${n - 1} · ${par(s.d)} ${v}` : `${num(s.first)} · ${par(s.q)}${sup(n - 1)} ${v}`;
}
/** "10 · (5 + 50) ÷ 2 = 275", "(243 − 1) ÷ (3 − 1) = 121" */
export function sumWork(s: Rule & Pick<SeqState, "n">): string {
  const v = eqBig(sumOf(s));
  const last = term(s, s.n);
  if (s.kind === "add") return `${s.n} · (${num(s.first)} + ${par(last)}) ÷ 2 ${v}`;
  if (s.q === 1) return `${s.n} · ${par(s.first)} ${v}`;
  const next = big(term(s, s.n + 1));
  const top = `${next.replace("≈ ", "")} − ${par(s.first)}`;
  return `${next.startsWith("≈") ? "≈ " : ""}(${top}) ÷ (${num(s.q)} − 1) ${v}`;
}

// ---------- state ----------

/** Solves none of the challenges. */
export const initialState: SeqState = { look: "free", kind: "add", first: 3, d: 4, q: 2, n: 5, fit: 1, why: false };

export function normalize(s: SeqState): SeqState {
  const [lo, hi] = nRange(s);
  return {
    ...s,
    first: clamp(Math.round(s.first), -FIRST_MAX, FIRST_MAX),
    d: clamp(s.d, D_RANGE[0], D_RANGE[1]),
    q: clamp(s.q, Q_RANGE[0], Q_RANGE[1]),
    n: clamp(Math.round(s.n), lo, hi),
    fit: clamp(s.fit, 0, 1),
  };
}
/** Only the second staircase moves smoothly. Terms are added one at a time. */
export function interpolate(from: SeqState, to: SeqState, t: number): SeqState {
  const lerp = (p: number, q: number) => (t === 1 ? q : p + (q - p) * t);
  return normalize({ ...to, n: Math.round(lerp(from.n, to.n)), fit: lerp(from.fit, to.fit) });
}
