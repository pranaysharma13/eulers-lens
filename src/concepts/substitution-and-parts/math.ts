// Pure math for substitution and integration by parts. No React, so Node can check it.
//
// The tap: the real flow is f(u) = ¾u(4 − u) liters per minute after u minutes, so 8 liters run out in 4 minutes. After x minutes the screen
// shows film minute u = x², so the film runs at the speed 2x and the flow on the screen is f(x²) · 2x.
// The sine hump: f(u) = sin u from 0 to π, and u = x³. On the "screen" that is sin(x³) · 3x².
// The crowd: t²/20 people have come after t minutes. The doors open after T minutes.
// x · cos x: the sine curve in a box b wide and sin b tall.

import { num, tidy } from "@/lib/math/terms";

export type Scene = "tap" | "hump" | "crowd" | "cosine";
/** What the picture is about. Tap: real, guess, strips, rule, answer. Hump: hump. Crowd: twice, parts. x · cos x: row. */
export type Look = "real" | "guess" | "strips" | "rule" | "hump" | "twice" | "parts" | "row" | "answer" | "free";

export interface UndoState {
  scene: Scene;
  look: Look;
  /** How far the film has come: the film minute u (tap), or the angle u (hump). */
  u: number;
  /** Which of the ten strips is lit up, 0 to 9. */
  k: number;
  strips: boolean;
  /** How much of the second curve has faded in, 0 to 1. */
  both: number;
  /** A person in the crowd, 1 to 180, counted in the order in which they come. */
  person: number;
  /** The doors open after T minutes. */
  T: number;
  /** x · cos x: the end b and the row, in steps of 15° (π/12). */
  j: number;
  q: number;
}
export type UndoControl = "scene" | "u" | "k" | "strips" | "person" | "T" | "j" | "q";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v)) + 0;

// ---------- the two films ----------

export interface Film {
  /** The film's own length, and the screen's. */
  uMax: number;
  xMax: number;
  uOf: (x: number) => number;
  xOf: (u: number) => number;
  /** How fast the film runs: the slope of uOf. */
  speed: (x: number) => number;
  /** The height in reality, and the area from 0 to u. */
  f: (u: number) => number;
  F: (u: number) => number;
  /** Top of the graph. */
  top: number;
  /** The places where the film can be stopped. */
  stops: number;
  stop: (i: number) => number;
}
export const FILMS: Record<"tap" | "hump", Film> = {
  tap: {
    uMax: 4,
    xMax: 2,
    uOf: (x) => x * x,
    xOf: Math.sqrt,
    speed: (x) => 2 * x,
    f: (u) => 0.75 * u * (4 - u),
    F: (u) => 1.5 * u * u - u ** 3 / 4,
    top: 9.3,
    stops: 80,
    stop: (i) => i / 20,
  },
  hump: {
    uMax: Math.PI,
    xMax: Math.cbrt(Math.PI),
    uOf: (x) => x ** 3,
    xOf: Math.cbrt,
    speed: (x) => 3 * x * x,
    f: Math.sin,
    F: (u) => 1 - Math.cos(u),
    top: 4.55,
    stops: 12,
    stop: (i) => (i * Math.PI) / 12,
  },
};
export const filmOf = (s: Pick<UndoState, "scene">): Film => FILMS[s.scene === "hump" ? "hump" : "tap"];
/** The height on the screen: f at the film's place, times the film's speed. */
export const onScreen = (m: Film, x: number) => m.f(Math.min(m.uMax, m.uOf(x))) * m.speed(x);
export const nearestStop = (m: Film, u: number) => m.stop(clamp(Math.round((u / m.uMax) * m.stops), 0, m.stops));

export const STRIPS = 10;
export interface StripPair {
  /** On the screen, from x0 to x1. In reality, from u0 to u1. */
  x0: number;
  x1: number;
  u0: number;
  u1: number;
  area: number;
  /** How many times faster the film runs here, on average. */
  speed: number;
}
/** Ten strips that are equally wide on the screen, and the pieces of reality that they show. */
export function stripOf(m: Film, k: number): StripPair {
  const at = (i: number) => (m.xMax * i) / STRIPS;
  const [x0, x1] = [at(k), at(k + 1)];
  const [u0, u1] = [m.uOf(x0), k + 1 === STRIPS ? m.uMax : m.uOf(x1)];
  return { x0, x1, u0, u1, area: m.F(u1) - m.F(u0), speed: (u1 - u0) / (x1 - x0) };
}

// ---------- the crowd ----------

export const HOUR = 60;
export const PEOPLE = 180;
export const DOOR_STEP = 10;
export const crowd = (t: number) => (t * t) / 20;
/** The minute in which a person comes. */
export const arrival = (person: number) => Math.sqrt(20 * person);
/** All times in person-minutes. The box is people × T. */
export function crowdSums(T: number) {
  const people = crowd(T);
  const waiting = T ** 3 / 60;
  const box = people * T;
  return { people, waiting, box, arrivals: box - waiting, average: waiting / people };
}

// ---------- x · cos x ----------

export const J_MAX = 18;
export const angleAt = (j: number) => (j * Math.PI) / 12;
/** The box, the area under the sine curve, and what is left: the area for x · cos x from 0 to b. */
export function cosineSums(j: number) {
  const b = angleAt(j);
  const box = tidy(b * Math.sin(b));
  const under = tidy(1 - Math.cos(b));
  return { b, box, under, rest: tidy(box - under) };
}

// ---------- texts ----------

/** "7,200" */
export function big(v: number): string {
  const [whole, rest] = num(v).split(".");
  const t = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return rest ? `${t}.${rest}` : t;
}
/** "π/2", "5π/12"; "≈ 1.2" between the steps. */
export function angleText(j: number): string {
  if (Math.abs(j - Math.round(j)) > 1e-9) return num(angleAt(j));
  const i = Math.round(j);
  if (i === 0) return "0";
  const g = [12, 6, 4, 3, 2, 1].find((d) => i % d === 0 && 12 % d === 0) ?? 1;
  const [top, bottom] = [i / g, 12 / g];
  return `${top === 1 ? "" : top}π${bottom === 1 ? "" : `/${bottom}`}`;
}
/** The film's place: "1.5" minutes, or "π/3". */
export const placeText = (s: Pick<UndoState, "scene" | "u">) => (s.scene === "hump" ? angleText((s.u * 12) / Math.PI) : num(s.u));
/** "= π/2", "≈ 1.2" */
export const eqAngle = (j: number) => {
  const t = angleText(j);
  return t.startsWith("≈") ? t : `= ${t}`;
};

// ---------- state ----------

export const initialState: UndoState = { scene: "tap", look: "free", u: 4, k: 7, strips: true, both: 1, person: 45, T: 60, j: 6, q: 4 };
/** The state for a newly chosen picture. It never solves a challenge. */
export const fresh = (scene: Scene): Partial<UndoState> => ({ scene, u: scene === "hump" ? Math.PI : 4, k: 7, both: 1, T: 60, j: 6 });

export function normalize(s: UndoState): UndoState {
  return {
    ...s,
    u: clamp(s.u, 0, filmOf(s).uMax),
    k: clamp(Math.round(s.k), 0, STRIPS - 1),
    both: clamp(s.both, 0, 1),
    person: clamp(Math.round(s.person), 1, PEOPLE),
    T: clamp(s.T, DOOR_STEP, HOUR),
    j: clamp(s.j, 0, J_MAX),
    q: clamp(s.q, 0, 6),
  };
}
export function interpolate(from: UndoState, to: UndoState, t: number): UndoState {
  const lerp = (p: number, q: number) => (t === 1 ? q : p + (q - p) * t);
  // The film's place moves the way the screen's clock does: evenly in x.
  const m = filmOf(to);
  const u = t === 1 ? to.u : m.uOf(lerp(m.xOf(Math.min(from.u, m.uMax)), m.xOf(to.u)));
  return normalize({ ...to, u, k: lerp(from.k, to.k), both: lerp(from.both, to.both), person: lerp(from.person, to.person), T: lerp(from.T, to.T), j: lerp(from.j, to.j), q: lerp(from.q, to.q) });
}
