// Pure math for the mean value theorem. No React, so Node can check it.
//
// A trip is a smooth curve through five places: 0 km, three places you choose (a quarter, half and three quarters of the time), and 10 km.
// Between them it is made of cubics. At an inner place the slope is the harmonic mean of the two neighboring average slopes, and 0 if the
// car stops on one side. With these slopes the curve never goes backward, and it has no corners. At the two ends the slope is
// (3a − b)/2, or 0 if that is negative.

import { num, tidy } from "@/lib/math/terms";

export type View = "trip" | "gap";
export type Look = "photos" | "trips" | "guess" | "slide" | "beside" | "break" | "pair" | "limit" | "answer" | "free";
/** smooth: the curve above. corner: 100, then 140 km/h. skip: 96 km/h, with 2 km left out. */
export type Trip = "smooth" | "corner" | "skip";

export interface MeanState {
  view: View;
  look: Look;
  trip: Trip;
  /** Kilometers after a quarter, half and three quarters of the time. */
  p1: number;
  p2: number;
  p3: number;
  /** Minutes between the two photos. */
  T: number;
  /** The moment you look at, in seconds after 10:00. */
  t: number;
  /** How far the line has moved toward the place where it only touches, 0 to 1. */
  slide: number;
  /** Kilometers the second car is ahead. */
  lead: number;
  /** The speed limit, in km/h. */
  limit: number;
}

export type MeanControl = "view" | "trip" | "clock" | "t" | "slide" | "break" | "lead" | "limit";

export const ROAD = 10;
export const GRID = 0.5;
export const CLOCK_RANGE = [4, 8] as const;
export const T_STEP = 5;
export const LEAD_RANGE = [0, 3] as const;
export const LIMIT_RANGE = [80, 130] as const;

type Places = Pick<MeanState, "p1" | "p2" | "p3">;
export const placesOf = (s: Places): readonly number[] => [0, s.p1, s.p2, s.p3, ROAD];

/** The slopes at the five places, in km per quarter of the time. */
export function knotSlopes(q: readonly number[]): number[] {
  const d = q.slice(1).map((v, i) => v - q[i]);
  const end = (a: number, b: number) => Math.max(0, (3 * a - b) / 2);
  const inner = (a: number, b: number) => (a <= 0 || b <= 0 ? 0 : (2 * a * b) / (a + b));
  return [end(d[0], d[1]), inner(d[0], d[1]), inner(d[1], d[2]), inner(d[2], d[3]), end(d[3], d[2])];
}

/** One piece: place = q + m·w + c2·w² + c3·w³, with w from 0 to 1. */
interface Piece {
  q: number;
  m: number;
  c2: number;
  c3: number;
}
export function pieces(s: Places): Piece[] {
  const q = placesOf(s);
  const m = knotSlopes(q);
  return [0, 1, 2, 3].map((i) => {
    const d = q[i + 1] - q[i];
    return { q: q[i], m: m[i], c2: 3 * d - 2 * m[i] - m[i + 1], c3: m[i] + m[i + 1] - 2 * d };
  });
}
const pieceAt = (u: number): [number, number] => {
  const i = Math.min(3, Math.max(0, Math.floor(u * 4)));
  return [i, u * 4 - i];
};
/** Kilometers after the share u of the time. */
function smoothPlace(s: Places, u: number): number {
  const [i, w] = pieceAt(u);
  const p = pieces(s)[i];
  return p.q + w * (p.m + w * (p.c2 + w * p.c3));
}
/** Kilometers per whole time. */
function smoothSlope(s: Places, u: number): number {
  const [i, w] = pieceAt(u);
  const p = pieces(s)[i];
  return 4 * (p.m + w * (2 * p.c2 + w * 3 * p.c3));
}

type Timed = Places & Pick<MeanState, "trip" | "T">;
export const shareOf = (s: Pick<MeanState, "T">, t: number) => Math.min(1, Math.max(0, t / (60 * s.T)));
/** The average speed between the photos, in km/h. */
export const average = (s: Pick<MeanState, "T">) => tidy((60 * ROAD) / s.T);
/** Where the car is, in km. At the moment of the jump it is still at the near side. */
export function placeAt(s: Timed, t: number): number {
  const u = shareOf(s, t);
  if (s.trip === "corner") return tidy(u <= 0.5 ? (25 / 3) * u : 25 / 6 + (35 / 3) * (u - 0.5));
  if (s.trip === "skip") return tidy(u <= 0.5 ? 8 * u : 2 + 8 * u);
  return tidy(smoothPlace(s, u));
}
/** The speed in km/h. null at the corner and at the jump. */
export function speedAt(s: Timed, t: number): number | null {
  const u = shareOf(s, t);
  if (s.trip === "corner") return u === 0.5 ? null : u < 0.5 ? 100 : 140;
  if (s.trip === "skip") return u === 0.5 ? null : 96;
  return tidy((60 / s.T) * smoothSlope(s, u));
}
/** Kilometers ahead of (+) or behind (−) a car that always drives the average. */
export const gapAt = (s: Timed, t: number) => tidy(placeAt(s, t) - ROAD * shareOf(s, t));

const EPS = 1e-9;
/**
 * The moments when the smooth trip has exactly the average speed, as shares of the time. `whole` counts the quarters that are driven at
 * the average all the way; those have no single moments.
 */
export function momentsOf(s: Places): { at: number[]; whole: number } {
  const at: number[] = [];
  let whole = 0;
  pieces(s).forEach((p, i) => {
    // m + 2·c2·w + 3·c3·w² = 10/4
    const [A, B, C] = [3 * p.c3, 2 * p.c2, p.m - ROAD / 4];
    const roots: number[] = [];
    if (Math.abs(A) < EPS) {
      if (Math.abs(B) < EPS) {
        if (Math.abs(C) < EPS) whole++;
      } else roots.push(-C / B);
    } else {
      const D = B * B - 4 * A * C;
      if (D > EPS) roots.push((-B - Math.sqrt(D)) / (2 * A), (-B + Math.sqrt(D)) / (2 * A));
      else if (D > -EPS) roots.push(-B / (2 * A));
    }
    roots.filter((w) => w > -EPS && w < 1 + EPS).forEach((w) => at.push((i + Math.min(1, Math.max(0, w))) / 4));
  });
  at.sort((a, b) => a - b);
  // Only moments between the photos count, as in the theorem.
  return { at: at.filter((u, i) => u > EPS && u < 1 - EPS && (i === 0 || u - at[i - 1] > 1e-7)), whole };
}
/** The slowest and the fastest speed of the smooth trip, in km/h. */
export function extremes(s: Places & Pick<MeanState, "T">): { slow: number; fast: number } {
  const v: number[] = [];
  pieces(s).forEach((p) => {
    const at = (w: number) => p.m + 2 * p.c2 * w + 3 * p.c3 * w * w;
    v.push(at(0), at(1));
    const w = -p.c2 / (3 * p.c3);
    if (Number.isFinite(w) && w > 0 && w < 1) v.push(at(w));
  });
  return { slow: tidy((240 / s.T) * Math.min(...v)), fast: tidy((240 / s.T) * Math.max(...v)) };
}
export const isStraight = (s: Places) => s.p1 === 2.5 && s.p2 === 5 && s.p3 === 7.5;
/** The moment of the biggest gap, as a share of the time, and that gap in km (with its sign). null on the straight trip. */
export function biggest(s: Places): { u: number; gap: number } | null {
  const { at } = momentsOf(s);
  let best: { u: number; gap: number } | null = null;
  for (const u of at) {
    const gap = smoothPlace(s, u) - ROAD * u;
    if (!best || Math.abs(gap) > Math.abs(best.gap) + EPS) best = { u, gap };
  }
  return best && Math.abs(best.gap) > EPS ? best : null;
}
/** Parts of the trip that are faster (+), slower (−) or at the average (0). */
export function speedParts(s: Places): { from: number; to: number; sign: -1 | 0 | 1 }[] {
  const cuts = [...new Set([0, ...momentsOf(s).at, ...[0.25, 0.5, 0.75].filter(() => momentsOf(s).whole > 0), 1])].sort((a, b) => a - b);
  const parts = cuts.slice(1).map((to, i) => {
    const v = smoothSlope(s, (cuts[i] + to) / 2) - ROAD;
    return { from: cuts[i], to, sign: (Math.abs(v) < 1e-7 ? 0 : Math.sign(v)) as -1 | 0 | 1 };
  });
  return parts.reduce<typeof parts>((out, p) => {
    const last = out[out.length - 1];
    if (last && last.sign === p.sign) last.to = p.to;
    else out.push({ ...p });
    return out;
  }, []);
}

/** The farthest place within the time T at the limit, in km. */
export const reachOf = (s: Pick<MeanState, "limit" | "T">) => tidy((s.limit * s.T) / 60);

// ---------- words ----------

/** "10:02", "10:02:30", "≈ 10:02:06" */
export function clock(t: number): string {
  const r = Math.round(t);
  const sec = r % 60;
  const two = (v: number) => String(v).padStart(2, "0");
  return `${Math.abs(t - r) < 1e-9 ? "" : "≈ "}10:${two(Math.floor(r / 60))}${sec ? `:${two(sec)}` : ""}`;
}
export const atClock = (t: number) => `At ${clock(t)}`;
export const kmh = (v: number | null) => (v === null ? "no speed" : `${num(v)} km/h`);
export const km = (v: number) => `${num(v)} km`;
export const TIMES = ["once", "twice", "three times", "four times", "five times", "six times", "seven times", "eight times"] as const;
/** "three times", "all the way" */
export const howOften = (s: Places) => {
  const { at, whole } = momentsOf(s);
  return whole === 4 ? "all the way" : whole > 0 ? "for a whole stretch" : TIMES[at.length - 1];
};
export const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

// ---------- state ----------

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v)) + 0;
export const snap = (v: number, step: number, lo: number, hi: number) => clamp(tidy(Math.round(v / step) * step), lo, hi);

export function normalize(s: MeanState): MeanState {
  const p1 = clamp(s.p1, 0, ROAD);
  const p2 = clamp(s.p2, p1, ROAD);
  const T = clamp(s.T, CLOCK_RANGE[0], CLOCK_RANGE[1]);
  return { ...s, p1, p2, p3: clamp(s.p3, p2, ROAD), T, t: clamp(s.t, 0, 60 * T), slide: clamp(s.slide, 0, 1), lead: clamp(s.lead, LEAD_RANGE[0], LEAD_RANGE[1]), limit: clamp(s.limit, LIMIT_RANGE[0], LIMIT_RANGE[1]) };
}

export function interpolate(from: MeanState, to: MeanState, t: number): MeanState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  return normalize({ ...to, p1: lerp(from.p1, to.p1), p2: lerp(from.p2, to.p2), p3: lerp(from.p3, to.p3), T: lerp(from.T, to.T), t: lerp(from.t, to.t), slide: lerp(from.slide, to.slide), lead: lerp(from.lead, to.lead), limit: lerp(from.limit, to.limit) });
}

/** Slow at first, then fast. */
export const SLOW_START = { p1: 1, p2: 3, p3: 7.5 } as const;
/** Fast, then a traffic jam, then fast again. */
export const WITH_JAM = { p1: 3.5, p2: 5, p3: 6.5 } as const;
export const STRAIGHT = { p1: 2.5, p2: 5, p3: 7.5 } as const;

export const initialState: MeanState = { view: "trip", look: "free", trip: "smooth", ...SLOW_START, T: 5, t: 60, slide: 0, lead: 2, limit: 100 };
/** The moment of the biggest gap of the slow start, in seconds. */
export const SLOW_TOUCH = (biggest(SLOW_START)?.u ?? 0) * 300;
