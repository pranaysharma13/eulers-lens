// Pure math for the conditional probability page. No React, so Node can check it.
//
// Out of 100 people, p are sick. The test flags d% of the sick and f% of the healthy. p moves in steps of 1 and d and f in
// steps of 10, so among 1000 people every group is a whole number of people. Animations only pass through such settings,
// so every count and every fraction on the page is exact, also while something moves.

import { fraction, percentOf } from "@/lib/math/exact";

export interface CondState {
  /** Sick people per 100. */
  p: number;
  /** Percent of the sick that the test flags. */
  d: number;
  /** Percent of the healthy that the test flags by mistake. */
  f: number;
  /** Who has been tested so far. */
  tested: "none" | "sick" | "all";
  /** 0 = everyone is shown, 1 = only the flagged people are left, moved together. */
  gather: number;
  /** 1 = 1000 people take the test. 2 = everyone flagged once in a town of 10,000 takes it again. */
  round: 1 | 2;
}

export type CondControl = "p" | "d" | "f" | "gather" | "presets";

export interface Counts {
  all: number;
  sick: number;
  well: number;
  /** Sick and flagged. */
  hit: number;
  /** Sick but not flagged. */
  miss: number;
  /** Healthy but flagged. */
  wrong: number;
  /** Healthy and not flagged. */
  clear: number;
  flagged: number;
  unflagged: number;
}

function split(sick: number, well: number, d: number, f: number): Counts {
  // Each product is a whole multiple of 100 on the control grid, so these divisions are exact.
  const hit = (sick * d) / 100;
  const wrong = (well * f) / 100;
  return { all: sick + well, sick, well, hit, miss: sick - hit, wrong, clear: well - wrong, flagged: hit + wrong, unflagged: sick + well - hit - wrong };
}

export function countsOf(s: CondState): Counts {
  return s.round === 1 ? split(10 * s.p, 10 * (100 - s.p), s.d, s.f) : split(s.p * s.d, (100 - s.p) * s.f, s.d, s.f);
}

/** "9/108 = 1/12 ≈ 8.333%", "90/180 = 1/2 = 50%", "0/99 = 0%". */
export function shareText(part: number, whole: number): string {
  const f = fraction(part, whole)!;
  const reduced = f.den !== 1 && f.den !== whole ? ` = ${f.text}` : "";
  return `${part}/${whole}${reduced} ${percentOf(f).full}`;
}
/** The same for TeX, with the parts colored by the caller. */
export function shareTex(part: number, whole: number, partTex = String(part), wholeTex = String(whole)): string {
  const f = fraction(part, whole)!;
  const reduced = f.den !== 1 && f.den !== whole ? ` = ${f.tex}` : "";
  return `\\frac{${partTex}}{${wholeTex}}${reduced} ${percentOf(f).fullTex}`;
}

/** Does a flag make being sick more likely, less likely, or neither? null when nobody is flagged. */
export function effectOfFlag(s: CondState): "more" | "less" | "same" | null {
  const c = countsOf(s);
  if (c.flagged === 0) return null;
  const diff = c.hit * c.all - c.sick * c.flagged;
  return diff > 0 ? "more" : diff < 0 ? "less" : "same";
}

/** Everyone flagged twice, when the two tests make their mistakes independently: d²p sick and f²(100 − p) healthy, in proportion. */
export function flaggedTwice(s: CondState): { sick: number; all: number } {
  const sick = s.p * s.d * s.d;
  return { sick, all: sick + (100 - s.p) * s.f * s.f };
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const tens = (x: number) => clamp(Math.round(x / 10) * 10, 0, 100);

export const QUESTION = { p: 1, d: 90, f: 10 } as const;

export function normalize(next: CondState): CondState {
  // The second round is one fixed picture: the 1080 people flagged once in a town of 10,000.
  const s: CondState = { ...next, p: clamp(Math.round(next.p), 1, 99), d: tens(next.d), f: tens(next.f), ...(next.round === 2 ? QUESTION : {}) };
  // Only a fully tested group can be gathered, and only when somebody is flagged.
  const gather = s.tested === "all" && countsOf(s).flagged > 0 ? clamp(next.gather, 0, 1) : 0;
  return { ...s, gather };
}

export function interpolate(from: CondState, to: CondState, t: number): CondState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  const sameTest = from.round === to.round;
  return {
    ...to,
    p: sameTest ? Math.round(lerp(from.p, to.p)) : to.p,
    d: sameTest ? tens(lerp(from.d, to.d)) : to.d,
    f: sameTest ? tens(lerp(from.f, to.f)) : to.f,
    gather: Math.round(lerp(from.gather, to.gather) * 1000) / 1000,
  };
}

export const PRESETS: readonly { id: string; label: string; to: Pick<CondState, "p" | "d" | "f"> }[] = [
  { id: "question", label: "The question", to: QUESTION },
  { id: "clinic", label: "A clinic: 20% sick", to: { p: 20, d: 90, f: 10 } },
  { id: "coin", label: "Flip a coin instead", to: { p: 1, d: 50, f: 50 } },
];

export const initialState: CondState = { ...QUESTION, tested: "all", gather: 0, round: 1 };

// ---------- the picture ----------

export interface Layout {
  /** People per column. */
  rows: number;
  /** Pixels from one person to the next. */
  pitch: number;
}

/** The biggest dots for groups of these sizes, drawn in columns side by side (`gap`: columns left free between groups). */
export function layoutFor(groups: readonly number[], width: number, height: number, maxPitch: number, gap: number): Layout {
  const used = groups.filter((g) => g > 0);
  const columns = (rows: number) => used.reduce((n, g) => n + Math.ceil(g / rows), 0) + gap * Math.max(0, used.length - 1);
  const pitchAt = (rows: number) => Math.min(maxPitch, width / columns(rows), height / rows);
  let best = 1;
  for (let rows = 1; rows <= 60; rows++) if (pitchAt(rows) > pitchAt(best) + 1e-9) best = rows;
  // Prefer full columns in every group when the dots stay nearly as big: 9 and 99 people fill 1 and 11 columns of 9.
  for (let rows = 60; rows >= 2; rows--) {
    if (used.every((g) => g % rows === 0) && pitchAt(rows) >= 0.78 * pitchAt(best)) return { rows, pitch: pitchAt(rows) };
  }
  return { rows: best, pitch: pitchAt(best) };
}
