/**
 * Math for the landing-page hero: the helix (cos t, sin t, t), the path of e^{it} with time as a third
 * axis, seen through an orthographic camera. Pure functions only (the QA math check imports this file).
 *
 * World axes: x = real part (cos t), y = imaginary part (sin t), z = time, scaled: z = K (t − 2π).
 * Looking down the z-axis you see (cos t, sin t): the unit circle. Looking along x you see (t, sin t):
 * the sine wave. Looking along y (from above) you see (t, cos t): the cosine wave.
 */
import { lerpCamera, project, type Camera, type Vec3 } from "@/lib/project3d";

export { lerpCamera, project };
export type { Camera, Vec3 };

/** t runs over two full turns. */
export const T_MAX = 4 * Math.PI;
/** The slider moves t on a grid of π/6, so every value has a short exact form. */
export const K_MAX = 24;
/** Time-axis scale: z = K (t − 2π), so z ∈ [−2πK, 2πK] ≈ [−1.38, 1.38]. */
export const K = 0.22;
/** Walls: the sine wall is x = +W, the cosine floor is y = −W, the circle wall is z = −ZW. */
export const W = 1.5;
export const ZW = 1.72;

/** The point at angle t of a helix over 0 ≤ t ≤ tMax. The time axis keeps the same length for every tMax. */
export function helixAt(t: number, tMax: number = T_MAX): Vec3 {
  return [Math.cos(t), Math.sin(t), K * (T_MAX / tMax) * (t - tMax / 2)];
}

export interface View extends Camera {
  id: "3d" | "circle" | "sine" | "cosine";
  label: string;
  caption: string;
}

export const VIEWS: readonly View[] = [
  { id: "3d", label: "3D", yaw: 35, pitch: 22, caption: "In 3D: the path (cos t, sin t, t), a helix." },
  { id: "circle", label: "Circle", yaw: 0, pitch: 0, caption: "Looking down the t-axis, the helix is the unit circle." },
  { id: "sine", label: "Sine wave", yaw: 90, pitch: 0, caption: "From the side, its shadow is the sine wave, sin t." },
  { id: "cosine", label: "Cosine wave", yaw: 90, pitch: 90, caption: "From above, its shadow is the cosine wave, cos t." },
];

/** Scroll progress (0..1) where each view holds, as [start, end]; between them the camera turns. */
export const STOPS: readonly (readonly [number, number])[] = [
  [0, 0.1],
  [0.3, 0.38],
  [0.6, 0.68],
  [0.9, 1],
];

const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** The camera at scroll progress p, and the view it is closest to. */
export function cameraAt(p: number): { cam: Camera; view: number } {
  const q = clamp01(p);
  for (let i = 0; i < STOPS.length; i++) {
    const [a, b] = STOPS[i];
    if (q <= b) {
      if (q >= a || i === 0) return { cam: VIEWS[i], view: i };
      const prevEnd = STOPS[i - 1][1];
      const s = smooth((q - prevEnd) / (a - prevEnd));
      const A = VIEWS[i - 1];
      const B = VIEWS[i];
      return { cam: { yaw: A.yaw + (B.yaw - A.yaw) * s, pitch: A.pitch + (B.pitch - A.pitch) * s }, view: s < 0.5 ? i - 1 : i };
    }
  }
  return { cam: VIEWS[VIEWS.length - 1], view: VIEWS.length - 1 };
}

/** Middle of a view's hold range, for buttons that scroll to it. */
export function progressForView(i: number): number {
  const [a, b] = STOPS[i];
  return (a + b) / 2;
}

/* ---------- exact values at t = kπ/6 ---------- */

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** t = kπ/6 as a reduced fraction of π, e.g. k = 14 → { num: 7, den: 3 }. */
export function tFraction(k: number): { num: number; den: number } {
  if (k === 0) return { num: 0, den: 1 };
  const g = gcd(k, 6);
  return { num: k / g, den: 6 / g };
}

/** t = kπ/6 as plain text: "0", "π", "7π/3". */
export function tText(k: number): string {
  const { num, den } = tFraction(k);
  if (num === 0) return "0";
  const n = num === 1 ? "π" : `${num}π`;
  return den === 1 ? n : `${n}/${den}`;
}

/** An exact value from the table: rational ones carry their value; √3/2 ones are irrational. */
export interface Exact {
  text: string;
  value: number;
  /** True when the decimal is not the exact value (√3/2 ≈ 0.866). */
  irrational: boolean;
}

const R3 = Math.sqrt(3) / 2;
const E: Record<string, Exact> = {
  "0": { text: "0", value: 0, irrational: false },
  "1": { text: "1", value: 1, irrational: false },
  "-1": { text: "−1", value: -1, irrational: false },
  h: { text: "1/2", value: 0.5, irrational: false },
  "-h": { text: "−1/2", value: -0.5, irrational: false },
  r: { text: "√3/2", value: R3, irrational: true },
  "-r": { text: "−√3/2", value: -R3, irrational: true },
};

/** cos(kπ/6) and sin(kπ/6) for k = 0..11 (the table repeats every 2π, i.e. every 12 steps). */
const COS_K = ["1", "r", "h", "0", "-h", "-r", "-1", "-r", "-h", "0", "h", "r"];
const SIN_K = ["0", "h", "r", "1", "r", "h", "0", "-h", "-r", "-1", "-r", "-h"];

export function exactCos(k: number): Exact {
  return E[COS_K[((k % 12) + 12) % 12]];
}
export function exactSin(k: number): Exact {
  return E[SIN_K[((k % 12) + 12) % 12]];
}
