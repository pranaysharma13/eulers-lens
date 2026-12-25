// Pure math for the matrix multiplication page. No React, so Node can check it.
//
// A and B have entries on the 0.5 grid in [−3, 3] (animation frames are rounded to 0.01). Each entry is held
// as an integer number of hundredths, so every product entry (units of 10⁻⁴), determinant (10⁻⁴) and
// determinant of a product (10⁻⁸) is an exact integer, and every "=" on the page comes from integer arithmetic.

import { fraction, scaledTex, scaledText, toScaled } from "@/lib/math/exact";
import { IDENTITY, lerpMatrix, type Mat, type Vec } from "@/lib/math/linear2d";

export { IDENTITY } from "@/lib/math/linear2d";
export type { Mat, Vec } from "@/lib/math/linear2d";

/** One entry of a 2×2 matrix: row i, column j, both 1 or 2. */
export type EntryId = "11" | "12" | "21" | "22";

export interface MMState {
  A: Mat;
  B: Mat;
  /** false: the product AB (B acts first, then A). true: the product BA (A acts first, then B). */
  swap: boolean;
  /** 0 → 1: the plane blends from I to the first matrix. 1 → 2: the second matrix acts on the result. */
  progress: number;
  showSquare: boolean;
  /** The other order's unit square, dashed, for comparison (shown at the end of stage 2). */
  showGhost: boolean;
  /** The entry of the product whose row·column sum is spelled out. */
  entry: EntryId;
}

export type MMControl = "play" | "stage" | "presetsA" | "presetsB" | "entriesA" | "entriesB" | "swap" | "square" | "ghost" | "entry";

export const ENTRY_LIMIT = 3;
export const ENTRY_STEP = 0.5;

export type PresetId = "identity" | "turn" | "shear" | "stretchX" | "stretchY" | "reflect" | "squash" | "m" | "mInv";

export const PRESETS: readonly { id: PresetId; label: string; m: Mat }[] = [
  { id: "identity", label: "Identity I", m: { a: 1, b: 0, c: 0, d: 1 } },
  { id: "turn", label: "Quarter turn R", m: { a: 0, b: -1, c: 1, d: 0 } },
  { id: "shear", label: "Shear S", m: { a: 1, b: 1, c: 0, d: 1 } },
  { id: "stretchX", label: "Stretch x by 2", m: { a: 2, b: 0, c: 0, d: 1 } },
  { id: "stretchY", label: "Stretch y by 3", m: { a: 1, b: 0, c: 0, d: 3 } },
  { id: "reflect", label: "Reflect in the x-axis", m: { a: 1, b: 0, c: 0, d: -1 } },
  { id: "squash", label: "Squash onto a line", m: { a: 1, b: 2, c: 0.5, d: 1 } },
  { id: "m", label: "M = [2 1; 1 1]", m: { a: 2, b: 1, c: 1, d: 1 } },
  { id: "mInv", label: "M⁻¹ = [1 −1; −1 2]", m: { a: 1, b: -1, c: -1, d: 2 } },
];

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function roundTo(x: number, step: number): number {
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  const r = Number((Math.round(x / step) * step).toFixed(decimals));
  return r === 0 ? 0 : r; // no −0
}

const snapEntry = (x: number) => roundTo(clamp(x, -ENTRY_LIMIT, ENTRY_LIMIT), ENTRY_STEP);
const snapMat = (m: Mat): Mat => ({ a: snapEntry(m.a), b: snapEntry(m.b), c: snapEntry(m.c), d: snapEntry(m.d) });

export function normalize(next: MMState): MMState {
  return { ...next, A: snapMat(next.A), B: snapMat(next.B), progress: clamp(next.progress, 0, 2) };
}

const r01 = (x: number) => roundTo(x, 0.01);
const lerp01 = (p: Mat, q: Mat, t: number): Mat => {
  const m = lerpMatrix(p, q, t);
  return { a: r01(m.a), b: r01(m.b), c: r01(m.c), d: r01(m.d) };
};

/** Entries blend linearly (rounded to 0.01, so readouts mid-animation are exact); progress blends linearly. */
export function interpolate(from: MMState, to: MMState, t: number): MMState {
  return {
    ...to,
    A: lerp01(from.A, to.A, t),
    B: lerp01(from.B, to.B, t),
    progress: from.progress + (to.progress - from.progress) * t,
  };
}

// ---------- products ----------

/** P·Q: entry (i, j) = row i of P · column j of Q. */
export function mul(P: Mat, Q: Mat): Mat {
  return {
    a: P.a * Q.a + P.b * Q.c,
    b: P.a * Q.b + P.b * Q.d,
    c: P.c * Q.a + P.d * Q.c,
    d: P.c * Q.b + P.d * Q.d,
  };
}

/** The matrix that acts first, and the one that acts second. */
export const first = (s: MMState): Mat => (s.swap ? s.A : s.B);
export const second = (s: MMState): Mat => (s.swap ? s.B : s.A);
/** Names in the order they are written: "AB" (B first) or "BA" (A first). */
export const productName = (s: MMState): "AB" | "BA" => (s.swap ? "BA" : "AB");
export const otherName = (s: MMState): "AB" | "BA" => (s.swap ? "AB" : "BA");
export const firstName = (s: MMState): "A" | "B" => (s.swap ? "A" : "B");
export const secondName = (s: MMState): "A" | "B" => (s.swap ? "B" : "A");

/** The product the page is about: second · first. Exact on the 0.01 grid (see productN). */
export const product = (s: MMState): Mat => fromN(productN(s));
export const otherProduct = (s: MMState): Mat => fromN(mulN(toN(first(s)), toN(second(s))));

/**
 * The matrix the picture shows at `progress`. Stage 1 (0 → 1): I + p(F − I). Stage 2 (1 → 2):
 * (I + t(G − I))·F with t = p − 1, which is exactly "G, partly applied, after F": it equals F + t(GF − F).
 */
export function shownMatrix(s: MMState): Mat {
  const F = first(s);
  const p = clamp(s.progress, 0, 2);
  if (p <= 1) return lerpMatrix(IDENTITY, F, p);
  return mul(lerpMatrix(IDENTITY, second(s), p - 1), F);
}

// ---------- exact integers ----------

/** A matrix with each entry as an integer number of hundredths. */
export type MatN = Mat;

export function hund(x: number): number {
  const n = toScaled(x, 2);
  if (n === null) throw new Error("matrix-multiplication: entry off the 0.01 grid");
  return n;
}

export const toN = (m: Mat): MatN => ({ a: hund(m.a), b: hund(m.b), c: hund(m.c), d: hund(m.d) });
/** P·Q for hundredth-integer matrices: the result is in units of 10⁻⁴. */
export const mulN = (P: MatN, Q: MatN): MatN => mul(P, Q);
const fromN = (m: MatN): Mat => ({ a: m.a / 1e4, b: m.b / 1e4, c: m.c / 1e4, d: m.d / 1e4 });

/** The product second·first in units of 10⁻⁴. */
export const productN = (s: MMState): MatN => mulN(toN(second(s)), toN(first(s)));

/** det in units of 10⁻⁴ for a hundredth-integer matrix. */
export const detN = (m: MatN): number => m.a * m.d - m.b * m.c;

/** Exact decimal text of an integer in units of 10^−digits. */
export const exactText = (n: number, digits: number) => scaledText(n, digits);
export const exactTex = (n: number, digits: number) => scaledTex(n, digits);

/** Equal as exact matrices (both hundredth-integer, or both 10⁻⁴-integer). */
export const sameN = (x: MatN, y: MatN) => x.a === y.a && x.b === y.b && x.c === y.c && x.d === y.d;
export const sameMat = (x: Mat, y: Mat) => sameN(toN(x), toN(y));

export const isIdentity = (m: Mat) => sameMat(m, IDENTITY);
export const isZero = (m: Mat) => sameMat(m, { a: 0, b: 0, c: 0, d: 0 });

/** The entry (i, j) of second·first as a row·column dot product, with the numbers that go in. */
export function entryParts(s: MMState, id: EntryId) {
  const L = second(s);
  const R = first(s);
  const i = id[0] === "1" ? 0 : 1;
  const j = id[1] === "1" ? 0 : 1;
  const row: Vec = i === 0 ? [L.a, L.b] : [L.c, L.d];
  const col: Vec = j === 0 ? [R.a, R.c] : [R.b, R.d];
  const P = productN(s);
  const valueN = [P.a, P.b, P.c, P.d][i * 2 + j];
  return { i: i + 1, j: j + 1, row, col, valueN, text: exactText(valueN, 4) };
}

export interface Inverse {
  /** Entries as exact fractions ("1", "−1/3", "2/3 ≈ 0.6667"). */
  entries: { a: string; b: string; c: string; d: string };
  tex: { a: string; b: string; c: string; d: string };
}

/** M⁻¹ = (1/det M)·[d −b; −c a], or null when det M = 0. */
export function inverse(m: Mat): Inverse | null {
  const N = toN(m);
  const D = detN(N); // units of 10⁻⁴
  if (D === 0) return null;
  // Entry d/det = (N.d/100)/(D/10⁴) = 100·N.d / D: a fraction of integers.
  const f = (x: number) => fraction(100 * x, D)!;
  const fa = f(N.d);
  const fb = f(-N.b);
  const fc = f(-N.c);
  const fd = f(N.a);
  return {
    entries: { a: fa.full, b: fb.full, c: fc.full, d: fd.full },
    tex: { a: fa.tex, b: fb.tex, c: fc.tex, d: fd.tex },
  };
}

// ---------- the picture in words ----------

/** What the picture shows right now, in words. */
export function stageCaption(s: MMState): string {
  const F = firstName(s);
  const G = secondName(s);
  const p = s.progress;
  if (p <= 0) return "Start: the plane as it is";
  if (p < 1) return `${F} acting`;
  if (p === 1) return `After ${F}`;
  if (p < 2) return `${G} acting on the result`;
  return `After ${F}, then ${G}: that is ${productName(s)}`;
}

/** The area of the unit square's image at a stop (progress 0, 1 or 2), exact; null while moving. */
export function areaAtStop(s: MMState): { text: string; flipped: boolean } | null {
  if (s.progress === 0) return { text: "1", flipped: false };
  if (s.progress === 1) {
    const D = detN(toN(first(s))); // units of 10⁻⁴
    return { text: exactText(Math.abs(D), 4), flipped: D < 0 };
  }
  if (s.progress === 2) {
    const D = detN(productN(s)); // units of 10⁻⁸
    return { text: exactText(Math.abs(D), 8), flipped: D < 0 };
  }
  return null;
}

// ---------- the two-stage animation ----------

export const TWO_STAGES: readonly { to: Partial<MMState>; durationMs: number; holdMs?: number }[] = [
  { to: { progress: 0 }, durationMs: 0, holdMs: 350 },
  { to: { progress: 1 }, durationMs: 1500, holdMs: 600 },
  { to: { progress: 2 }, durationMs: 1500 },
];
