// Pure math for the dot product page. No React, so Node can check it.
//
// u and v always sit on the 0.01 grid (the sliders and drags snap to 0.5 or 0.01, and animation frames are
// rounded to 0.01). Each coordinate is held as an integer number of hundredths, so u·v (in units of 10⁻⁴),
// |u|² and |v|² are exact integers, and every "=" on the page comes from integer arithmetic.

import { exactSqrt, fraction, gcd, scaledText, simplifySqrt, toScaled, type ExactSqrt } from "@/lib/math/exact";

export type Vec = [number, number];

export interface DotState {
  u: Vec;
  v: Vec;
  /** v is locked to u (u·u). */
  same: boolean;
  /** The shadow of u on the line of v, and the drop line from u's tip. */
  showProjection: boolean;
  /** The angle θ between u and v. */
  showAngle: boolean;
  /** Snap drags to 0.5 (otherwise 0.01). */
  snap: boolean;
}

export type DotControl = "dragU" | "dragV" | "sweep" | "projection" | "angle" | "same" | "snap";

/** u and v stay in [−VEC_LIMIT, VEC_LIMIT]². */
export const VEC_LIMIT = 4;

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function roundTo(x: number, step: number): number {
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  const r = Number((Math.round(x / step) * step).toFixed(decimals));
  return r === 0 ? 0 : r; // no −0
}

export const gridStep = (snap: boolean) => (snap ? 0.5 : 0.01);

export function snapVec([x, y]: Vec, snap: boolean): Vec {
  const st = gridStep(snap);
  return [roundTo(clamp(x, -VEC_LIMIT, VEC_LIMIT), st), roundTo(clamp(y, -VEC_LIMIT, VEC_LIMIT), st)];
}

export function normalize(next: DotState): DotState {
  const u = snapVec(next.u, next.snap);
  const v = next.same ? u : snapVec(next.v, next.snap);
  return { ...next, u, v };
}

const r01 = (x: number) => roundTo(x, 0.01);

/**
 * Blends one arrow along an arc: the angle turns the short way round and the length changes linearly, so a
 * "swing" keeps its length. An endpoint at the origin falls back to a straight blend. Coordinates are
 * rounded to 0.01, so every number shown mid-animation is exact for the arrow drawn.
 */
export function arcBlend(a: Vec, b: Vec, t: number): Vec {
  const la = Math.hypot(a[0], a[1]);
  const lb = Math.hypot(b[0], b[1]);
  if (la < 1e-9 || lb < 1e-9) return [r01(a[0] + (b[0] - a[0]) * t), r01(a[1] + (b[1] - a[1]) * t)];
  const ta = Math.atan2(a[1], a[0]);
  let d = Math.atan2(b[1], b[0]) - ta;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const ang = ta + d * t;
  const len = la + (lb - la) * t;
  return [r01(len * Math.cos(ang)), r01(len * Math.sin(ang))];
}

export function interpolate(from: DotState, to: DotState, t: number): DotState {
  const u = arcBlend(from.u, to.u, t);
  return { ...to, u, v: to.same ? u : arcBlend(from.v, to.v, t) };
}

// ---------- exact values ----------

/** A coordinate as an integer number of hundredths. */
export function hund(x: number): number {
  const n = toScaled(x, 2);
  if (n === null) throw new Error("dot-product: value off the 0.01 grid");
  return n;
}

const H = ([x, y]: Vec): [number, number] => [hund(x), hund(y)];

/** u·v in units of 10⁻⁴ (an exact integer). */
export const dotN = (u: Vec, v: Vec): number => {
  const [a, b] = H(u);
  const [c, d] = H(v);
  return a * c + b * d;
};

/** |w|² in units of 10⁻⁴. */
export const sqN = (w: Vec): number => dotN(w, w);

/** u·v as an exact decimal ("5", "−2.5", "0.0125"). */
export const dotText = (u: Vec, v: Vec): string => scaledText(dotN(u, v), 4);

/** |w| = √(|w|²): exact when it terminates, else a surd ("√10", "2√2") with a decimal. */
export const lengthOf = (w: Vec): ExactSqrt => exactSqrt(sqN(w), 2);

/** 4 significant figures, Unicode minus, never exponent notation. */
export function decimal4(x: number): string {
  if (Math.abs(x) < 1e-12) return "0";
  return String(Number(x.toPrecision(4))).replace("-", "−");
}

export interface SurdValue {
  /** value = (p/q)·√m with q > 0, m square-free, p/q reduced. */
  p: number;
  q: number;
  m: number;
  value: number;
  /** True when the value is a terminating decimal (m = 1 and q has only the factors 2 and 5). */
  terminates: boolean;
  /** The exact form: "√2/2", "−√5", "7√5/5", "1/2", "−1", "0". */
  text: string;
  tex: string;
  /** The exact form with "= decimal" or "≈ decimal" after it when that adds anything ("√5 ≈ 2.236", "1/2 = 0.5"). */
  full: string;
  fullTex: string;
}

/**
 * num / (den·√rad) for integers num, den > 0 and rad > 0, simplified to (p/q)·√m.
 * Example: 5/√50 → √50 = 5√2, so 5/(5√2) = 1/√2 = √2/2.
 */
export function overSqrt(num: number, rad: number, den = 1): SurdValue {
  if (!(rad > 0) || !(den > 0) || !Number.isInteger(num) || !Number.isInteger(rad) || !Number.isInteger(den)) {
    throw new Error("overSqrt: needs integers, rad > 0, den > 0");
  }
  const { k, m } = simplifySqrt(rad); // √rad = k√m
  // num / (den·k·√m) = num·√m / (den·k·m)
  let P = num;
  let Q = den * k * m;
  const g = gcd(P, Q) || 1;
  P /= g;
  Q /= g;
  const value = (P / Q) * Math.sqrt(m);
  const sign = P < 0 ? "−" : "";
  const texSign = P < 0 ? "-" : "";
  const aP = Math.abs(P);
  if (P === 0) {
    return { p: 0, q: 1, m: 1, value: 0, terminates: true, text: "0", tex: "0", full: "0", fullTex: "0" };
  }
  if (m === 1) {
    const f = fraction(P, Q)!;
    return { p: P, q: Q, m, value, terminates: f.terminates, text: f.text, tex: f.tex, full: f.full, fullTex: f.fullTex };
  }
  const coef = aP === 1 ? "" : String(aP);
  const text = `${sign}${coef}√${m}${Q === 1 ? "" : `/${Q}`}`;
  const rootTex = `${coef}\\sqrt{${m}}`;
  const tex = Q === 1 ? `${texSign}${rootTex}` : `${texSign}\\frac{${rootTex}}{${Q}}`;
  const dec = decimal4(value);
  return { p: P, q: Q, m, value, terminates: false, text, tex, full: `${text} ≈ ${dec}`, fullTex: `${tex} \\approx ${dec.replace("−", "-")}` };
}

export type Angle =
  | { kind: "undefined" }
  | {
      kind: "angle";
      /** cos θ = u·v / (|u||v|), exact. */
      cos: SurdValue;
      /** θ in degrees, in [0, 180]. */
      deg: number;
      /** True when θ is a whole number of degrees known exactly (cos θ is 0, ±1/2, ±√2/2, ±√3/2 or ±1). */
      exact: boolean;
      /** "45°" or "≈ 53.13°". */
      text: string;
    };

const SPECIAL: readonly { p: number; q: number; m: number; deg: number }[] = [
  { p: 1, q: 1, m: 1, deg: 0 },
  { p: 1, q: 2, m: 3, deg: 30 },
  { p: 1, q: 2, m: 2, deg: 45 },
  { p: 1, q: 2, m: 1, deg: 60 },
  { p: 0, q: 1, m: 1, deg: 90 },
  { p: -1, q: 2, m: 1, deg: 120 },
  { p: -1, q: 2, m: 2, deg: 135 },
  { p: -1, q: 2, m: 3, deg: 150 },
  { p: -1, q: 1, m: 1, deg: 180 },
];

/** The angle between u and v; undefined when either is the zero arrow. */
export function angleBetween(u: Vec, v: Vec): Angle {
  const nu = sqN(u);
  const nv = sqN(v);
  if (nu === 0 || nv === 0) return { kind: "undefined" };
  const cos = overSqrt(dotN(u, v), nu * nv); // (u·v·10⁴) / √(|u|²|v|²·10⁸)
  const special = SPECIAL.find((s) => s.p === cos.p && s.q === cos.q && (s.m === cos.m || s.p === 0));
  if (special) return { kind: "angle", cos, deg: special.deg, exact: true, text: `${special.deg}°` };
  const deg = (Math.acos(clamp(cos.value, -1, 1)) * 180) / Math.PI;
  return { kind: "angle", cos, deg, exact: false, text: `≈ ${decimal4(deg)}°` };
}

export type Shadow =
  | { kind: "undefined" }
  | {
      kind: "shadow";
      /** Signed shadow length u·v/|v|: negative when the shadow falls behind (points away from v). */
      length: SurdValue;
      /** The shadow vector (u·v/|v|²)·v, each coordinate an exact fraction. */
      vector: Vec;
      xText: string;
      yText: string;
      /** True when both coordinates are terminating decimals (so they can be written with "="). */
      vectorExact: boolean;
    };

/** The shadow (projection) of u on the line of v; undefined when v is the zero arrow. */
export function shadowOf(u: Vec, v: Vec): Shadow {
  const nv = sqN(v);
  if (nv === 0) return { kind: "undefined" };
  const D = dotN(u, v);
  // |v| = √nv / 100, so u·v/|v| = (D/10⁴)/(√nv/10²) = D/(100·√nv).
  const length = overSqrt(D, nv, 100);
  // (u·v/|v|²)·v = (D/nv)·v, and v = V/100.
  const [V1, V2] = H(v);
  const fx = fraction(D * V1, nv * 100)!;
  const fy = fraction(D * V2, nv * 100)!;
  const t = (f: NonNullable<ReturnType<typeof fraction>>) => (f.terminates ? f.decimal : f.full);
  return { kind: "shadow", length, vector: [fx.value, fy.value], xText: t(fx), yText: t(fy), vectorExact: fx.terminates && fy.terminates };
}

/** "agree" (u·v > 0), "perpendicular" (u·v = 0, both nonzero), "oppose" (u·v < 0), or "zero arrow". */
export function verdict(u: Vec, v: Vec): "agree" | "perpendicular" | "oppose" | "zero" {
  if (sqN(u) === 0 || sqN(v) === 0) return "zero";
  const D = dotN(u, v);
  return D > 0 ? "agree" : D < 0 ? "oppose" : "perpendicular";
}

// ---------- the swing ----------

/**
 * v swings once around (counterclockwise) at a fixed length √2.5, through the four directions where it agrees
 * with, is square to, opposes and is again square to u = (3, 1). Every stop is on the 0.5 grid.
 */
export const SWING_STOPS: readonly Vec[] = [
  [1.5, 0.5],
  [-0.5, 1.5],
  [-1.5, -0.5],
  [0.5, -1.5],
  [1.5, 0.5],
];

export const SWING: readonly { to: Partial<DotState>; durationMs: number; holdMs?: number }[] = [
  { to: { v: SWING_STOPS[0] }, durationMs: 500, holdMs: 300 },
  ...SWING_STOPS.slice(1).map((v) => ({ to: { v }, durationMs: 1100, holdMs: 500 })),
];
