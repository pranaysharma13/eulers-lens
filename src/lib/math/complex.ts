// Complex numbers a + bi as pairs [a, b]. Pure, so Node can run it directly.
//
// Numbers on a grid of halves give products on a grid of quarters. Floats hold those exactly, and so do their powers as long as
// they stay below 2^53, so "=" and "≈" can be decided from the value itself.

import { fmt } from "@/lib/format";
import { exactSqrt, toScaled } from "@/lib/math/exact";

/** [real part, imaginary part] */
export type Complex = [number, number];

export const add = (p: Complex, q: Complex): Complex => [p[0] + q[0], p[1] + q[1]];
export const sub = (p: Complex, q: Complex): Complex => [p[0] - q[0], p[1] - q[1]];
/** (a + bi)(c + di) = (ac − bd) + (ad + bc)i, because i² = −1. */
export const mul = (p: Complex, q: Complex): Complex => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
/** The mirror image in the real axis. */
export const conj = ([a, b]: Complex): Complex => [a, -b];
/** The length |z|. */
export const modulus = ([a, b]: Complex): number => Math.hypot(a, b);
export const same = (p: Complex, q: Complex): boolean => Math.abs(p[0] - q[0]) < 1e-9 && Math.abs(p[1] - q[1]) < 1e-9;

/** p/q = p · q̄ / |q|², or null when q = 0. */
export function div(p: Complex, q: Complex): Complex | null {
  const m = q[0] ** 2 + q[1] ** 2;
  if (m === 0) return null;
  const [a, b] = mul(p, conj(q));
  return [a / m, b / m];
}

/** zⁿ for a whole number n ≥ 0, multiplied out step by step. */
export function power(z: Complex, n: number): Complex {
  let r: Complex = [1, 0];
  for (let k = 0; k < n; k++) r = mul(r, z);
  return r;
}

export interface ComplexText {
  /** "2 − i", "−4", "0.5i", "0". Never "2 + −1i". */
  text: string;
  /** True when a part is rounded: write "≈". */
  approx: boolean;
}

export function complexText([a, b]: Complex, sig = 4): ComplexText {
  const re = fmt(a, sig);
  const im = fmt(Math.abs(b), sig);
  const approx = re.approx || im.approx;
  const bi = im.text === "1" ? "i" : `${im.text}i`;
  if (im.text === "0") return { text: re.text, approx };
  if (re.text === "0") return { text: `${b < 0 ? "−" : ""}${bi}`, approx };
  return { text: `${re.text} ${b < 0 ? "−" : "+"} ${bi}`, approx };
}

/** "= 2 + 4i" or "≈ −1.593 + 0.1561i" */
export function eqComplex(z: Complex): string {
  const t = complexText(z);
  return `${t.approx ? "≈" : "="} ${t.text}`;
}

/** The length of z: "= 5", "= √10 ≈ 3.162", "= 2√5 ≈ 4.472", or "≈ 7.123" when z is off the grid of hundredths. */
export function lengthText(z: Complex): string {
  const [a, b] = [toScaled(z[0]), toScaled(z[1])];
  const v = fmt(modulus(z));
  if (a === null || b === null) return `${v.approx ? "≈" : "="} ${v.text}`;
  const s = exactSqrt(a * a + b * b, 2);
  if (s.exact) return `= ${s.simplified}`;
  return `= ${s.simplified ?? s.radical} ≈ ${v.text}`;
}

/** The angle of z in degrees, in [0, 360). Null for 0, which has no angle. */
export function angleOf([a, b]: Complex): number | null {
  if (a === 0 && b === 0) return null;
  const d = (Math.atan2(b, a) * 180) / Math.PI;
  return d < 0 ? d + 360 : d;
}

/**
 * "= 45°" on the axes and the diagonals, "≈ 18.43°" otherwise. On a grid of halves no other point sits at a multiple of 15°,
 * because the tangent of its angle would have to be irrational.
 */
export function angleText(z: Complex): string {
  const d = angleOf(z);
  if (d === null) return "none";
  const exact = z[0] === 0 || z[1] === 0 || Math.abs(z[0]) === Math.abs(z[1]);
  return exact ? `= ${Math.round(d)}°` : `≈ ${fmt(d).text}°`;
}
