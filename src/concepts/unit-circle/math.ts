// Pure math for the unit circle page. No React, so Node can check it.
//
// θ is stored in whole degrees. Exact cos, sin and tan come from exactTrig (multiples of 30° and 45°)
// and exact radians from radiansOf; every other value is a ≈ decimal.

import { exactTrig, fraction, radiansOf } from "@/lib/math/exact";

export type Units = "deg" | "rad";

export interface UCState {
  /** Whole degrees in [0, 360); 360 is allowed only while `sweep` is true (the unroll animation). */
  deg: number;
  sweep: boolean;
  /** Largest angle traced so far on the sine panel (whole degrees, 0..360). */
  traced: number;
  /** Explore: snap θ to multiples of 15°. */
  snap15: boolean;
  showTriangle: boolean;
  showTan: boolean;
  showWave: boolean;
  /** A marker arc of exactly 1 radian. */
  showRadian: boolean;
  /** The point at −θ and the chord to it (the equilateral triangle at 30°). */
  showMirror: boolean;
  units: Units;
}

export type UCControl = "drag" | "theta" | "snap" | "triangle" | "tan" | "wave" | "radian" | "units" | "play";

export const R_DEG = 180 / Math.PI;

/** 4 significant figures, Unicode minus, never exponent notation; tiny float noise becomes 0. */
export function decimal4(x: number): string {
  if (Math.abs(x) < 1e-12) return "0";
  return String(Number(x.toPrecision(4))).replace("-", "−");
}

export interface TrigValue {
  /** "√3/2", "−1/2", or "≈ 0.766". */
  text: string;
  /** TeX: "\\frac{\\sqrt{3}}{2}" or "\\approx 0.766". */
  tex: string;
  /** The decimal alone ("0.766", "−0.5"), for coordinates and squares. */
  dec: string;
  value: number;
  exact: boolean;
}

function approxValue(v: number): TrigValue {
  const d = decimal4(v);
  return { text: `≈ ${d}`, tex: `\\approx ${d.replace("−", "-")}`, dec: d, value: v, exact: false };
}

export interface Trig {
  deg: number;
  cos: TrigValue;
  sin: TrigValue;
  /** undefined at 90° and 270°, where cos θ = 0. */
  tan: TrigValue | "undefined";
}

/** cos, sin and tan of a whole-degree angle: exact at multiples of 30° and 45°, otherwise ≈. */
export function trig(deg: number): Trig {
  const d = ((Math.round(deg) % 360) + 360) % 360;
  const e = exactTrig(d);
  if (e) {
    const ex = (v: { text: string; tex: string; value: number }): TrigValue => ({ ...v, dec: decimal4(v.value), exact: true });
    return { deg: d, cos: ex(e.cos), sin: ex(e.sin), tan: e.tan === "undefined" ? "undefined" : ex(e.tan) };
  }
  const r = d / R_DEG;
  // Away from multiples of 90°, cos θ ≠ 0, so tan is defined.
  return { deg: d, cos: approxValue(Math.cos(r)), sin: approxValue(Math.sin(r)), tan: approxValue(Math.tan(r)) };
}

/** A value used as a coordinate: "√3/2", "−1/2", "0.766" (the caller marks the pair with ≈ when not exact). */
export const coord = (v: TrigValue) => (v.exact ? v.text : v.dec);

/** "(√3/2, 1/2)" or "≈ (0.766, 0.6428)". */
export function pointText(t: Trig): string {
  const pair = `(${coord(t.cos)}, ${coord(t.sin)})`;
  return t.cos.exact && t.sin.exact ? pair : `≈ ${pair}`;
}

/**
 * cos²θ + sin²θ = 1, written with the values shown. At the special angles the squares are exact
 * fractions ("3/4 + 1/4 = 1"); elsewhere the rounded decimals only combine to ≈ 1.
 */
export function identityText(t: Trig): string {
  if (t.cos.exact && t.sin.exact) {
    const sq = (v: number) => fraction(Math.round(v * v * 4), 4)!.text;
    return `cos²θ + sin²θ = ${sq(t.cos.value)} + ${sq(t.sin.value)} = 1`;
  }
  const p = (s: string) => (s.startsWith("−") ? `(${s})` : s);
  return `cos²θ + sin²θ ≈ ${p(t.cos.dec)}² + ${p(t.sin.dec)}² ≈ 1`;
}

/** θ in radians: "π/6 ≈ 0.5236", "π ≈ 3.142", "0". */
export function radText(deg: number): { exact: string; tex: string; full: string; value: number } {
  const r = radiansOf(Math.round(deg))!;
  return { exact: r.text, tex: r.tex, full: r.text === r.decimal ? r.text : `${r.text} ${r.rel} ${r.decimal}`, value: r.value };
}

/** The quadrant of a whole-degree angle, or the axis it is on. */
export function quadrant(deg: number): string {
  const d = ((deg % 360) + 360) % 360;
  if (d === 0) return "on the positive x-axis";
  if (d === 90) return "on the positive y-axis";
  if (d === 180) return "on the negative x-axis";
  if (d === 270) return "on the negative y-axis";
  return d < 90 ? "quadrant I (+, +)" : d < 180 ? "quadrant II (−, +)" : d < 270 ? "quadrant III (−, −)" : "quadrant IV (+, −)";
}

/** Degrees of a point near the circle, rounded to whole degrees (or to `step`), in [0, 360). */
export function degOf([x, y]: [number, number], step = 1): number {
  const d = Math.atan2(y, x) * R_DEG;
  const r = Math.round(d / step) * step;
  return ((r % 360) + 360) % 360;
}

export function normalize(next: UCState): UCState {
  let deg = Math.round(next.deg);
  if (!next.sweep) {
    if (next.snap15) deg = Math.round(deg / 15) * 15;
    deg = ((deg % 360) + 360) % 360;
  } else {
    deg = Math.min(360, Math.max(0, deg));
  }
  const traced = Math.min(360, Math.max(0, Math.round(next.traced)));
  return { ...next, deg, traced };
}

/** Frames stay on whole degrees. */
export function interpolate(from: UCState, to: UCState, t: number): UCState {
  return {
    ...to,
    deg: Math.round(from.deg + (to.deg - from.deg) * t),
    traced: Math.round(from.traced + (to.traced - from.traced) * t),
  };
}

/** The unroll: sweep θ from 0° to 360° while tracing sin θ, then wrap back to 0°. */
export const UNROLL = [
  { to: { deg: 0, traced: 0, sweep: true, showWave: true }, durationMs: 0 },
  { to: { deg: 360, traced: 360 }, durationMs: 6000 },
  { to: { deg: 0, sweep: false }, durationMs: 0 },
] as const;

// ---------- picture layout ----------

/** The sine panel sits to the right of the circle: θ (radians) → x = WAVE_X0 + θ·WAVE_S. */
export const WAVE_X0 = 1.75;
export const WAVE_S = 0.5;
export const HALF = 1.45;
export const viewFor = (wave: boolean) => ({
  x: [-HALF, wave ? WAVE_X0 + 2 * Math.PI * WAVE_S + 0.3 : HALF] as [number, number],
  y: [-HALF, HALF] as [number, number],
});
