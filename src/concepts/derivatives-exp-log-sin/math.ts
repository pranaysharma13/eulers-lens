// Pure math for the slopes of eˣ, ln x and sin x. No React, so Node can check it.
//
// A slider can't stop at e, because e has endless decimals. So the base is held in hundredths, and three stops stand for the exact
// numbers beside them: 0.37 is 1/e, 2.72 is e and 7.39 is e². In the same way, 2.7 on the ln curve is e. The page always names them.

import { eq, num, tidy } from "@/lib/math/terms";

export type View = "power" | "mirror" | "circle";
/** What is drawn on top of the curve bˣ. */
export type Look = "secant" | "factor" | "guess" | "angle" | "run" | "stretch" | "free";

export interface SlopesState {
  view: View;
  look: Look;
  /** The base, in hundredths. */
  b: number;
  /** The point on bˣ. */
  x: number;
  /** The step of the secant at 0. */
  h: number;
  /** The point on ln x, in tenths. */
  a: number;
  deg: number;
}

export type SlopesControl = "view" | "base" | "x" | "h" | "a" | "deg";

export const B_RANGE = [20, 1000] as const;
export const B_E = 272;
export const B_E2 = 739;
export const A_RANGE = [3, 30] as const;
export const A_E = 27;
export const X_REACH = 2;
export const H_STOPS: readonly number[] = [0.001, 0.01, 0.1, 0.2, 0.5, 1];

/** The part of the plane in view, with the same scale on both axes. */
export const VIEW_BOX: Record<"power" | "mirror", { x: [number, number]; y: [number, number] }> = {
  power: { x: [-2.8, 2.8], y: [-0.7, 3.5] },
  mirror: { x: [-1.9, 4.1], y: [-1.4, 3.1] },
};
/** The highest point that can be dragged on bˣ. */
const TOP = 3.2;

const NAMED: Record<number, { name: string; value: number }> = { 37: { name: "1/e", value: 1 / Math.E }, [B_E]: { name: "e", value: Math.E }, [B_E2]: { name: "e²", value: Math.E ** 2 } };

export interface Base {
  value: number;
  /** "2", "e", "≈ 2.413" */
  name: string;
  /** "ln 2", "ln (1/e)". A moving base that has to be rounded is just called b: "ln b". */
  log: string;
  /** "2", "e ≈ 2.718" */
  text: string;
  /** "2ˣ", "(e²)ˣ", "bˣ" */
  curve: string;
  /** The slope at 0, which is also slope ÷ height everywhere. */
  ln: number;
}
export function baseOf(s: Pick<SlopesState, "b">): Base {
  const named = NAMED[s.b];
  const value = named?.value ?? tidy(s.b / 100);
  const name = named?.name ?? num(value);
  const short = name.startsWith("≈") ? "b" : name;
  return { value, name, text: named ? `${name} ${eq(value)}` : name, log: `ln ${short.includes("/") ? `(${short})` : short}`, curve: named && name.length > 1 ? `(${name})ˣ` : `${short}ˣ`, ln: tidy(Math.log(value)) };
}

/** The point on the curve. A steep curve soon leaves the picture, so there the point stops earlier. */
export function xOf(s: Pick<SlopesState, "b" | "x">): number {
  const { ln } = baseOf(s);
  const reach = ln === 0 ? X_REACH : Math.min(X_REACH, Math.floor((10 * Math.log(TOP)) / Math.abs(ln)) / 10);
  return ln >= 0 ? Math.min(s.x, reach) : Math.max(s.x, -reach);
}
export const heightAt = (s: Pick<SlopesState, "b" | "x">) => baseOf(s).value ** xOf(s);
export const slopeAt = (s: Pick<SlopesState, "b" | "x">) => baseOf(s).ln * heightAt(s);
export const secantAt0 = (s: Pick<SlopesState, "b" | "h">) => (baseOf(s).value ** s.h - 1) / s.h;
/** The angle between the graph at (0, 1) and the horizontal, in degrees. */
export const angleAt0 = (s: Pick<SlopesState, "b">) => (Math.atan(baseOf(s).ln) * 180) / Math.PI;

/** The place on the x-axis of ln x. */
export const aOf = (s: Pick<SlopesState, "a">) => (s.a === A_E ? Math.E : tidy(s.a / 10));
export const aText = (s: Pick<SlopesState, "a">) => (s.a === A_E ? "e" : num(aOf(s)));
/** "1/2", "1/e", "≈ 1/1.732": the slope of ln x. */
export const oneOver = (s: Pick<SlopesState, "a">) => aText(s).replace(/^(≈ )?/, "$11/");

const RAD = Math.PI / 180;
export const sinOf = (s: Pick<SlopesState, "deg">) => tidy(Math.sin(s.deg * RAD));
export const cosOf = (s: Pick<SlopesState, "deg">) => tidy(Math.cos(s.deg * RAD));
export const radians = (s: Pick<SlopesState, "deg">) => s.deg * RAD;

export function stopOf(stops: readonly number[], v: number): number {
  let best = 0;
  stops.forEach((s, i) => {
    if (Math.abs(Math.log(s / v)) < Math.abs(Math.log(stops[best] / v))) best = i;
  });
  return best;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v)) + 0;

export function normalize(s: SlopesState): SlopesState {
  return {
    ...s,
    b: clamp(s.b, B_RANGE[0], B_RANGE[1]),
    x: clamp(s.x, -X_REACH, X_REACH),
    h: clamp(s.h, H_STOPS[0], 1),
    a: clamp(s.a, A_RANGE[0], A_RANGE[1]),
    deg: clamp(s.deg, 0, 360),
  };
}

export function interpolate(from: SlopesState, to: SlopesState, t: number): SlopesState {
  const lerp = (a: number, b: number) => a + (b - a) * t;
  return normalize({ ...to, b: lerp(from.b, to.b), x: lerp(from.x, to.x), h: from.h * (to.h / from.h) ** t, a: lerp(from.a, to.a), deg: lerp(from.deg, to.deg) });
}

export const initialState: SlopesState = { view: "power", look: "free", b: 200, x: 1, h: 1, a: 20, deg: 30 };
