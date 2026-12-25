// Pure math for the page on Euler's formula. No React, so Node can check it.
//
// θ is stored in whole degrees (the sliders stop at multiples of 15°). e^{iθ} is exact at multiples of 30° and 45°.
// The walk (1 + iθ/n)ⁿ is multiplied out step by step and always shown as a rounded number.

import { VIEWS } from "@/components/landing/helix";
import { fmt } from "@/lib/format";
import { exactTrig, radiansOf } from "@/lib/math/exact";
import { complexText, mul, type Complex } from "@/lib/math/complex";

/** grow: the real walk (1 + 1/n)ⁿ. walk: the plane with the walk and e^{iθ}. */
export type View = "grow" | "walk" | "helix" | "roots";

export interface EulerState {
  view: View;
  /** Number of equal steps. */
  n: number;
  /** θ in whole degrees, 0 to 360. */
  deg: number;
  /** How much of the walk is drawn, 0 to 1. */
  walked: number;
  chain: boolean;
  /** The arrow to e^{iθ}, with the arc walked along the circle. */
  target: boolean;
  /** Legs of length cos θ and sin θ. */
  legs: boolean;
  /** An extra arrow that adds 1 to e^{iθ}. */
  plusOne: boolean;
  /** The camera of the helix, in degrees. */
  yaw: number;
  pitch: number;
  /** Corners of the polygon in the story. */
  corners: number;
  /** Explore: the chosen points among the twelve at multiples of 30° (0 to 11), in order. */
  picked: readonly number[];
  /** Roots view: choose points yourself instead of seeing the polygon. */
  pick: boolean;
}

export type EulerControl = "view" | "n" | "theta" | "chain" | "legs" | "turn" | "corners" | "pick" | "play";

/** 1, 2, …, 100, 200, 500, 1000: the numbers of steps the slider offers. */
export const N_STOPS: readonly number[] = [...Array.from({ length: 100 }, (_, i) => i + 1), 200, 500, 1000];
export const stopOf = (n: number) => {
  let best = 0;
  N_STOPS.forEach((v, i) => {
    if (Math.abs(v - n) < Math.abs(N_STOPS[best] - n)) best = i;
  });
  return best;
};
export const THETA_STEP = 15;
export const CORNERS_MIN = 2;
export const CORNERS_MAX = 12;
/** Above this many steps the triangles are too thin to see, so only the path is drawn. */
export const TRIANGLES_MAX = 100;

export const rad = (deg: number) => (deg * Math.PI) / 180;

/** The stops of the walk: 1, then n multiplications by 1 + iθ/n. */
export function walk(n: number, deg: number): Complex[] {
  const step: Complex = [1, rad(deg) / n];
  const out: Complex[] = [[1, 0]];
  for (let k = 0; k < n; k++) out.push(mul(out[k], step));
  return out;
}
/** (1 + iθ/n)ⁿ */
export const walkEnd = (n: number, deg: number): Complex => walk(n, deg)[n];
/** 1, (1 + 1/n), …, (1 + 1/n)ⁿ */
export function growth(n: number): number[] {
  const out = [1];
  for (let k = 0; k < n; k++) out.push(out[k] * (1 + 1 / n));
  return out;
}

export const unit = (deg: number): Complex => {
  const e = exactTrig(deg);
  return e ? [e.cos.value, e.sin.value] : [Math.cos(rad(deg)), Math.sin(rad(deg))];
};

/** e^{iθ} in words: { text: "1/2 + (√3/2)i", exact: true } or { text: "0.9659 + 0.2588i", exact: false }. */
export function unitText(deg: number): { text: string; exact: boolean } {
  const e = exactTrig(deg);
  if (!e) return { text: complexText(unit(deg)).text, exact: false };
  const [c, s] = [e.cos.text, e.sin.text];
  if (s === "0") return { text: c, exact: true };
  const minus = s.startsWith("−");
  const size = minus ? s.slice(1) : s;
  const i = size === "1" ? "i" : `(${size})i`;
  if (c === "0") return { text: (minus ? "−" : "") + i, exact: true };
  return { text: `${c} ${minus ? "−" : "+"} ${i}`, exact: true };
}
/** "= −1" or "≈ 0.9659 + 0.2588i" */
export const eqUnit = (deg: number) => {
  const t = unitText(deg);
  return `${t.exact ? "=" : "≈"} ${t.text}`;
};

/** "π/2", "0", "2π" */
export const thetaText = (deg: number) => radiansOf(deg)!.text;

/** How far the walk ends from e^{iθ}. */
export function distance(n: number, deg: number): number {
  const [a, b] = walkEnd(n, deg);
  const [c, s] = unit(deg);
  return Math.hypot(a - c, b - s);
}
/** "0.09871", never exponent notation */
export const distanceText = (n: number, deg: number) => {
  const f = fmt(distance(n, deg));
  return `${f.approx ? "≈" : "="} ${f.text}`;
};

/** Half the width of the picture: enough for the whole walk and the unit circle. */
export function reach(s: EulerState): number {
  let r = 1.5;
  if (s.view === "walk" && s.chain) for (const [a, b] of walk(s.n, s.deg)) r = Math.max(r, 1.16 * Math.abs(a), 1.16 * Math.abs(b));
  return r;
}

export { VIEWS };
/** The view button that matches the camera, or −1 in between. */
export const viewIndex = (s: EulerState) => VIEWS.findIndex((v) => Math.abs(v.yaw - s.yaw) < 0.01 && Math.abs(v.pitch - s.pitch) < 0.01);

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

export function normalize(next: EulerState): EulerState {
  return {
    ...next,
    n: clamp(Math.round(next.n), 1, 1000),
    deg: clamp(Math.round(next.deg), 0, 360),
    walked: clamp(next.walked, 0, 1),
    // Between these angles the three walls stay behind the helix.
    yaw: clamp(next.yaw, 0, 90),
    pitch: clamp(next.pitch, 0, 90),
    corners: clamp(Math.round(next.corners), CORNERS_MIN, CORNERS_MAX),
    picked: [...new Set(next.picked)].filter((k) => k >= 0 && k < 12).sort((a, b) => a - b),
  };
}

export function interpolate(from: EulerState, to: EulerState, t: number): EulerState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  return {
    ...to,
    // Geometric, so 10 → 100 → 1000 takes even strides.
    n: Math.round(from.n * (to.n / from.n) ** t),
    deg: Math.round(lerp(from.deg, to.deg)),
    walked: lerp(from.walked, to.walked),
    yaw: lerp(from.yaw, to.yaw),
    pitch: lerp(from.pitch, to.pitch),
    corners: Math.round(lerp(from.corners, to.corners)),
  };
}

export const initialState: EulerState = {
  view: "walk",
  n: 10,
  deg: 180,
  walked: 1,
  chain: true,
  target: true,
  legs: false,
  plusOne: false,
  yaw: VIEWS[0].yaw,
  pitch: VIEWS[0].pitch,
  corners: 6,
  picked: [0],
  pick: true,
};
