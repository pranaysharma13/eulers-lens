// Pure math for the sine waves page. No React, so Node can check it.
//
// A wave is h(t) = c + A sin(2π(t − t₀)/T): lengths in meters, times in minutes. t₀ is the moment it passes its center line going up.
// Sliders move A, c and T in whole numbers, t₀ in half minutes and the clock in steps of 20 seconds. Heights are written exactly
// when the angle is a multiple of 30° or 45°, and with "≈" everywhere else, also while something moves.

import { fmt, rel } from "@/lib/format";
import { exactSqrt, exactTrig, fraction } from "@/lib/math/exact";

/** off: one wave. compare: a second wave beside it. add: both waves and their sum. */
export type Second = "off" | "compare" | "add";
export type Span = 8 | 16 | 40;

export interface SineState {
  /** Minutes on the clock. */
  t: number;
  A: number;
  c: number;
  T: number;
  t0: number;
  second: Second;
  A2: number;
  T2: number;
  t02: number;
  /** The turning wheel beside the graph. */
  wheel: boolean;
  /** Draw the part of the wave that is still to come. */
  future: boolean;
  /** The dashed line a quarter of the way from the bottom to the top. */
  quarter: boolean;
  /** Minutes shown on the time axis. */
  span: Span;
}

export type SineControl = "time" | "amplitude" | "center" | "period" | "shift" | "second" | "second-shape" | "second-shift" | "wheel" | "span";

export const LIMITS = { A: [1, 20], c: [0, 30], T: [2, 16], t0: [0, 8] } as const;
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
/** The clock on its grid of 20 seconds. */
export const snapTime = (t: number) => Math.round(t * 3) / 3;

// ---------- one wave ----------

export interface Wave {
  A: number;
  T: number;
  t0: number;
}
export const wave1 = (s: SineState): Wave => ({ A: s.A, T: s.T, t0: s.t0 });
export const wave2 = (s: SineState): Wave => ({ A: s.A2, T: s.T2, t0: s.t02 });

/** The angle turned since t₀, in degrees. */
export const angleAt = (w: Wave, t: number) => (360 * (t - w.t0)) / w.T;
export const angleRad = (w: Wave, t: number) => (2 * Math.PI * (t - w.t0)) / w.T;
/** Height above the center line. */
export const swing = (w: Wave, t: number) => w.A * Math.sin(angleRad(w, t));

export interface Value {
  value: number;
  /** "= 35", "= 25 − 10√2 ≈ 10.86", "≈ 10.1" */
  text: string;
  /** Without the exact form: "≈ 10.86". */
  short: string;
}

/** c + A sin(angle). */
export function heightOf(w: Wave, c: number, t: number): Value {
  const value = c + swing(w, t);
  const deg = Math.round(angleAt(w, t));
  const e = Math.abs(angleAt(w, t) - deg) < 1e-9 ? exactTrig(deg) : null;
  const whole = fmt(w.A).approx || fmt(c).approx;
  if (!e || whole || !Number.isInteger(w.A) || !Number.isInteger(c)) return { value, text: `${rel(value) === "=" && e ? "=" : "≈"} ${fmt(value).text}`, short: `${rel(value) === "=" && e ? "=" : "≈"} ${fmt(value).text}` };
  const root = e.sin.text.match(/√\d/)?.[0];
  if (!root) {
    const v = fmt(c + w.A * e.sin.value).text;
    return { value, text: `= ${v}`, short: `= ${v}` };
  }
  const half = w.A / 2;
  const term = `${half === 1 ? "" : fmt(half).text}${root}`;
  const minus = e.sin.value < 0;
  const exact = c === 0 ? `${minus ? "−" : ""}${term}` : `${c} ${minus ? "−" : "+"} ${term}`;
  return { value, text: `= ${exact} ≈ ${fmt(value).text}`, short: `≈ ${fmt(value).text}` };
}

// ---------- two waves ----------

/** How far apart the two arrows point, in degrees, when both waves have the same speed. Whole when it is exact. */
function apart(a: Wave, b: Wave): number {
  const d = (360 * (a.t0 - b.t0)) / a.T;
  return Math.abs(d - Math.round(d)) < 1e-9 ? Math.round(d) : d;
}

/** The height of the sum of two waves of one speed: √(A² + B² + 2AB cos δ). Null when the speeds differ. */
export function sumHeight(a: Wave, b: Wave): Value | null {
  if (Math.abs(a.T - b.T) > 1e-9) return null;
  const d = apart(a, b);
  const value = Math.sqrt(Math.max(0, a.A ** 2 + b.A ** 2 + 2 * a.A * b.A * Math.cos((d * Math.PI) / 180)));
  const e = Number.isInteger(d) ? exactTrig(d) : null;
  // cos δ is 0, ±1/2 or ±1: then the number under the root is whole.
  if (e && Number.isInteger(a.A) && Number.isInteger(b.A) && !e.cos.text.includes("√")) {
    const s = exactSqrt(Math.round(a.A ** 2 + b.A ** 2 + 2 * a.A * b.A * e.cos.value), 0);
    if (s.exact) return { value, text: `= ${s.simplified}`, short: `= ${s.simplified}` };
    return { value, text: `= ${s.simplified ?? s.radical} ≈ ${fmt(value).text}`, short: `≈ ${fmt(value).text}` };
  }
  return { value, text: `≈ ${fmt(value).text}`, short: `≈ ${fmt(value).text}` };
}

/** True when the two waves cancel at every moment. */
export const cancels = (s: SineState): boolean => s.second === "add" && s.T === s.T2 && s.A === s.A2 && Math.abs(Math.abs(apart(wave1(s), wave2(s))) % 360) === 180;

/** The slowly changing height of the sum when the speeds differ (the outline of the beats). */
export const outline = (a: Wave, b: Wave, t: number) => Math.sqrt(Math.max(0, a.A ** 2 + b.A ** 2 + 2 * a.A * b.A * Math.cos(angleRad(a, t) - angleRad(b, t))));

/** The sum at time t, above the center line c. */
export function sumAt(s: SineState, t: number): Value {
  const [a, b] = [heightOf(wave1(s), 0, t), heightOf(wave2(s), 0, t)];
  const value = s.c + a.value + b.value;
  // Exact when both parts are plain decimals; otherwise the rounded value.
  const plain = !a.text.includes("√") && !b.text.includes("√") && a.text.startsWith("=") && b.text.startsWith("=");
  const f = fmt(plain ? Math.round(value * 100) / 100 : value);
  const text = `${plain && !f.approx ? "=" : "≈"} ${f.text}`;
  return { value, text, short: text };
}

// ---------- text ----------

/** "1 minute", "2 min 40 s", "40 s", or "≈ 1.37 min" between the steps of the clock. */
export function timeText(t: number): string {
  const n = Math.round(t * 3);
  if (Math.abs(t * 3 - n) > 1e-9) return `≈ ${fmt(t, 3).text} min`;
  const min = Math.floor(n / 3);
  const sec = (n % 3) * 20;
  if (sec === 0) return `${min} min`;
  return min === 0 ? `${sec} s` : `${min} min ${sec} s`;
}
/** "20", or "≈ 11.54" while a value is moving. */
export const num = (x: number) => {
  const f = fmt(x);
  return f.approx ? `≈ ${f.text}` : f.text;
};
/** "1/8 of a turn per minute" as "1/8 = 0.125". A moving period gives a rounded number. */
export function frequencyText(T: number): string {
  if (!Number.isInteger(T)) return `≈ ${fmt(1 / T).text}`;
  return `= ${fraction(1, T)!.full}`;
}

// ---------- picture ----------

/** The heights the picture shows. It changes only when the kind of picture does, so a taller wave looks taller. */
export function heightsShown(s: SineState): readonly [number, number] {
  if (s.second === "add") return s.c === 0 && s.A + s.A2 <= 20.5 ? [-21, 21] : [-40, 70];
  return s.c - s.A >= -1e-9 && (s.second === "off" || s.c - s.A2 >= -1e-9) ? [0, 51] : [-20, 50];
}
/** The ground is drawn when every car stays above it. */
export const hasGround = (s: SineState) => heightsShown(s)[0] === 0;

// ---------- state ----------

export function normalize(next: SineState): SineState {
  const lim = (v: number, k: keyof typeof LIMITS) => clamp(v, LIMITS[k][0], LIMITS[k][1]);
  return { ...next, t: clamp(next.t, 0, next.span), A: lim(next.A, "A"), c: lim(next.c, "c"), T: lim(next.T, "T"), t0: lim(next.t0, "t0"), A2: lim(next.A2, "A"), T2: lim(next.T2, "T"), t02: lim(next.t02, "t0") };
}

export function interpolate(from: SineState, to: SineState, k: number): SineState {
  const lerp = (a: number, b: number) => a + (b - a) * k;
  return { ...to, t: lerp(from.t, to.t), A: lerp(from.A, to.A), c: lerp(from.c, to.c), T: lerp(from.T, to.T), t0: lerp(from.t0, to.t0), A2: lerp(from.A2, to.A2), T2: lerp(from.T2, to.T2), t02: lerp(from.t02, to.t02) };
}

export const initialState: SineState = { t: 3, A: 20, c: 25, T: 8, t0: 2, second: "off", A2: 10, T2: 8, t02: 4, wheel: true, future: true, quarter: false, span: 16 };
