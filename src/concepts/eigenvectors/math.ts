// Pure math for the eigenvectors concept. eigen2x2 and the 2D helpers live in src/lib/math/linear2d.ts;
// exact display of eigenvalues uses src/lib/math/exact.ts.

import { fmt } from "@/lib/format";
import { exactSqrt, scaledTex, scaledText, simplifySqrt, toScaled } from "@/lib/math/exact";
import { apply, cross, dot, eigen2x2, lerpMatrix, norm, type Eigen2x2, type Mat, type Vec } from "@/lib/math/linear2d";

export { apply, eigen2x2 } from "@/lib/math/linear2d";
export type { Eigen2x2, Mat, Vec } from "@/lib/math/linear2d";

export interface EigenState extends Mat {
  /** Angle of the unit vector v = (cos θ, sin θ), in radians, kept in [0, 2π). */
  theta: number;
  /**
   * True only while a Sweep runs. The tween engine normalizes each keyframe's target, so a sweep to
   * θ = 2π needs θ = 2π to survive normalize; an instant last keyframe then clears this flag, which
   * wraps 2π to 0 (the same point, so nothing jumps). A drag or any step's first keyframe clears it.
   */
  sweeping: boolean;
  showGrid: boolean;
  showLine: boolean;
  showEigenLines: boolean;
  /** Drag snaps v onto an eigen-line within MAGNET_DEG. */
  magnet: boolean;
  snap: boolean;
}

export type EigenControl = "dragV" | "sweep" | "entries" | "presets" | "grid" | "line" | "eigenLines" | "magnet" | "snap";

export const ENTRY_LIMIT = 5;
export const MAGNET_DEG = 3;
/** Relative tolerance for "Av ∥ v": |cross(Av, v)| ≤ TOL·|Av|·|v|. */
export const TOL = 1e-9;

export const unitAt = (theta: number): Vec => [Math.cos(theta), Math.sin(theta)];

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function roundTo(x: number, step: number): number {
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  const r = Number((Math.round(x / step) * step).toFixed(decimals));
  return r === 0 ? 0 : r;
}

export const snapValue = (x: number, snap: boolean) => roundTo(clamp(x, -ENTRY_LIMIT, ENTRY_LIMIT), snap ? 0.5 : 0.01);

export function sameMatrix(x: Mat, y: Mat): boolean {
  return x.a === y.a && x.b === y.b && x.c === y.c && x.d === y.d;
}

export type PresetId = "symmetric" | "triangular" | "reflection" | "shear" | "rotation" | "scalar" | "fibonacci";

/** typeset: the button shows the matrix itself, and `label` is what a screen reader says. */
export const PRESETS: readonly { id: PresetId; label: string; m: Mat; typeset?: boolean }[] = [
  { id: "symmetric", label: "Rows (2, 1) and (1, 2)", typeset: true, m: { a: 2, b: 1, c: 1, d: 2 } },
  { id: "triangular", label: "Rows (3, 1) and (0, 2)", typeset: true, m: { a: 3, b: 1, c: 0, d: 2 } },
  { id: "reflection", label: "Reflect (x-axis)", m: { a: 1, b: 0, c: 0, d: -1 } },
  { id: "shear", label: "Shear", m: { a: 1, b: 1, c: 0, d: 1 } },
  { id: "rotation", label: "Rotate 90°", m: { a: 0, b: -1, c: 1, d: 0 } },
  { id: "scalar", label: "2I (scale by 2)", m: { a: 2, b: 0, c: 0, d: 2 } },
  { id: "fibonacci", label: "Rows (1, 1) and (1, 0)", typeset: true, m: { a: 1, b: 1, c: 1, d: 0 } },
];

/** Av ∥ v (Av = λv for some real λ), with a relative tolerance. Av = 0 counts (λ = 0). */
export function isEigenDirection(m: Mat, v: Vec): boolean {
  const Av = apply(m, v);
  return Math.abs(cross(Av, v)) <= TOL * norm(Av) * norm(v);
}

/** For a unit v with Av ∥ v: λ = Av · v. */
export const stretchOf = (m: Mat, v: Vec) => dot(apply(m, v), v) / dot(v, v);

/** Angle from v to Av in degrees, in (−180, 180]. */
export function turnDeg(m: Mat, v: Vec): number {
  const Av = apply(m, v);
  return (Math.atan2(cross(v, Av), dot(v, Av)) * 180) / Math.PI;
}

/** Unit directions of the real eigen-lines (none for complex eigenvalues or for A = kI, where every line is one). */
export function eigenLines(e: Eigen2x2): { dir: Vec; value: number }[] {
  const unit = (w: Vec): Vec => {
    const L = norm(w);
    return [w[0] / L, w[1] / L];
  };
  if (e.kind === "two-real") return [0, 1].map((i) => ({ dir: unit(e.vectors[i]), value: e.values[i] }));
  if (e.kind === "repeated-one") return [{ dir: unit(e.vector), value: e.value }];
  return [];
}

/** Drag constraint: v on the unit circle; with the magnet on, within MAGNET_DEG of an eigen-line it lands exactly on it. */
export function constrainTheta(m: Mat, p: Vec, magnet: boolean): number {
  if (p[0] === 0 && p[1] === 0) return 0;
  const th = Math.atan2(p[1], p[0]);
  if (!magnet) return th;
  for (const { dir } of eigenLines(eigen2x2(m))) {
    for (const s of [1, -1]) {
      const cand = Math.atan2(s * dir[1], s * dir[0]);
      let diff = Math.abs(th - cand);
      diff = Math.min(diff, 2 * Math.PI - diff);
      if ((diff * 180) / Math.PI <= MAGNET_DEG) return cand;
    }
  }
  return th;
}

// ---------- exact display ----------

export interface Exact {
  text: string;
  tex: string;
  /** True when text is the exact value. Otherwise approx holds the decimal. */
  exact: boolean;
  value: number;
}

const num3 = (n: number): Exact => ({ text: scaledText(n, 3), tex: scaledTex(n, 3), exact: true, value: n / 1000 });

export interface ExactEigen {
  /** Entries are whole hundredths, so tr, det and D are exact decimals. */
  ok: boolean;
  trText: string;
  detText: string;
  discText: string;
  /** λ² − (tr)λ + det = 0 with the numbers substituted. */
  charTex: string;
  /** "λ = 3, 1", "λ = (1 ± √5)/2 ≈ 1.618, −0.618", "λ = ±i", … */
  valuesText: string;
  valuesTex: string;
}

function polyTex(tr100: number, det1e4: number): string {
  const tr = scaledTex(Math.abs(tr100), 2);
  const lin = tr100 === 0 ? "" : `${tr100 > 0 ? " - " : " + "}${Math.abs(tr100) === 100 ? "" : tr}\\lambda`;
  const cst = det1e4 === 0 ? "" : `${det1e4 > 0 ? " + " : " - "}${scaledTex(Math.abs(det1e4), 4)}`;
  return `\\lambda^2${lin}${cst} = 0`;
}

/**
 * √(n/10⁴)/2 as c√m when n/10⁴ is a whole number whose square factor k² has k even (c = k/2),
 * e.g. √8/2 = √2. Otherwise null (the value stays as a fraction over 2).
 */
function surdHalf(n: number): { txt: string; tex: string } | null {
  if (n % 10000 !== 0) return null;
  const { k, m } = simplifySqrt(n / 10000);
  if (k % 2 !== 0) return null;
  const c = k / 2;
  return { txt: c === 1 ? `√${m}` : `${c}√${m}`, tex: c === 1 ? `\\sqrt{${m}}` : `${c}\\sqrt{${m}}` };
}

const fmtDec = (x: number) => fmt(x).text;

/**
 * Exact eigenvalues when the entries are whole hundredths: tr = tr₁₀₀/100, D = D₁₀₀₀₀/10⁴ and
 * λ = (tr ± √D)/2 = (tr₁₀₀ ± √D₁₀₀₀₀)/200. Rational when D₁₀₀₀₀ is a perfect square, otherwise a surd
 * with a ≈ decimal. Complex for D < 0: tr/2 ± i·√(−D)/2.
 */
export function exactEigen(m: Mat): ExactEigen {
  const ints = [m.a, m.b, m.c, m.d].map((x) => toScaled(x));
  const e = eigen2x2(m);
  if (ints.some((x) => x === null)) {
    return { ok: false, trText: fmtDec(e.tr), detText: fmtDec(e.det), discText: fmtDec(e.tr * e.tr - 4 * e.det), charTex: "", valuesText: "", valuesTex: "" };
  }
  const [a, b, c, d] = ints as number[];
  const tr100 = a + d;
  const det1e4 = a * d - b * c;
  const D = tr100 * tr100 - 4 * det1e4;
  const base = { ok: true, trText: scaledText(tr100, 2), detText: scaledText(det1e4, 4), discText: scaledText(D, 4), charTex: polyTex(tr100, det1e4) };
  const half = (n: number) => num3(n * 5); // n/200 as an exact decimal with 3 digits
  if (D === 0) {
    const l = half(tr100);
    return { ...base, valuesText: `λ = ${l.text} (repeated)`, valuesTex: `\\lambda = ${l.tex}\\ \\text{(repeated)}` };
  }
  const root = exactSqrt(Math.abs(D), 2);
  const trTex = scaledTex(tr100, 2);
  const trTxt = scaledText(tr100, 2);
  if (D > 0) {
    if (root.exact) {
      const q = Math.round(root.value * 100);
      const l1 = half(tr100 + q);
      const l2 = half(tr100 - q);
      return { ...base, valuesText: `λ = ${l1.text}, ${l2.text}`, valuesTex: `\\lambda = ${l1.tex},\\ ${l2.tex}` };
    }
    const rTex = root.simplifiedTex ?? root.radicalTex;
    const rTxt = root.simplified ?? root.radical;
    const v1 = (tr100 / 100 + root.value) / 2;
    const v2 = (tr100 / 100 - root.value) / 2;
    const sh = surdHalf(D);
    const trHalf = half(tr100);
    const head = sh
      ? tr100 === 0 ? `±${sh.txt}` : `${trHalf.text} ± ${sh.txt}`
      : tr100 === 0 ? `±${rTxt}/2` : `(${trTxt} ± ${rTxt})/2`;
    const headTex = sh
      ? tr100 === 0 ? `\\pm ${sh.tex}` : `${trHalf.tex} \\pm ${sh.tex}`
      : tr100 === 0 ? `\\pm\\frac{${rTex}}{2}` : `\\frac{${trTex} \\pm ${rTex}}{2}`;
    return {
      ...base,
      valuesText: `λ = ${head} ≈ ${fmtDec(v1)}, ${fmtDec(v2)}`,
      valuesTex: `\\lambda = ${headTex} \\approx ${fmtDec(v1).replace("−", "-")},\\ ${fmtDec(v2).replace("−", "-")}`,
    };
  }
  // D < 0: complex pair re ± i·im with im = √(−D)/2.
  const re = half(tr100);
  const reTxt = tr100 === 0 ? "" : `${re.text} `;
  const reTex = tr100 === 0 ? "" : `${re.tex} `;
  if (root.exact) {
    const q = Math.round(root.value * 100);
    const im = half(q);
    const imTxt = im.text === "1" ? "i" : `${im.text}i`;
    const imTex = im.tex === "1" ? "i" : `${im.tex}i`;
    return { ...base, valuesText: `λ = ${reTxt}± ${imTxt}`.replace("= ± ", "= ±"), valuesTex: `\\lambda = ${reTex}\\pm ${imTex}` };
  }
  const rTex = root.simplifiedTex ?? root.radicalTex;
  const rTxt = root.simplified ?? root.radical;
  const sh = surdHalf(-D);
  if (sh) {
    return {
      ...base,
      valuesText: `λ = ${reTxt}± i${sh.txt} ≈ ${reTxt}± ${fmtDec(root.value / 2)}i`.replace(/= ± /g, "= ±").replace(/≈ ± /g, "≈ ±"),
      valuesTex: `\\lambda = ${reTex}\\pm i${sh.tex} \\approx ${reTex}\\pm ${fmtDec(root.value / 2)}i`,
    };
  }
  return {
    ...base,
    valuesText: `λ = ${reTxt}± i·${rTxt}/2 ≈ ${reTxt}± ${fmtDec(root.value / 2)}i`.replace(/= ± /g, "= ±").replace(/≈ ± /g, "≈ ±"),
    valuesTex: `\\lambda = ${reTex}\\pm i\\,\\frac{${rTex}}{2} \\approx ${reTex}\\pm ${fmtDec(root.value / 2)}i`,
  };
}

// ---------- state ----------

const TAU = 2 * Math.PI;

/** θ wrapped into [0, 2π). Values within float noise of 2π become 0, so a full turn reads 0°. */
export function wrapAngle(theta: number): number {
  if (!Number.isFinite(theta)) return 0;
  let w = theta % TAU;
  if (w < 0) w += TAU;
  if (w >= TAU || TAU - w < 1e-12 || w < 1e-15) w = 0;
  return w;
}

export function normalize(next: EigenState): EigenState {
  const e = (x: number) => snapValue(x, next.snap);
  // While sweeping, θ may reach exactly 2π (the end of the turn); otherwise it is wrapped into [0, 2π).
  const theta = next.sweeping
    ? Number.isFinite(next.theta) ? clamp(next.theta, 0, TAU) : 0
    : wrapAngle(next.theta);
  return { ...next, a: e(next.a), b: e(next.b), c: e(next.c), d: e(next.d), theta };
}

/**
 * Entries blend linearly (rounded to 0.01, so readouts stay exact). θ takes the shorter way round
 * (π/4 → 7π/4 turns clockwise by 90°), except during a Sweep, where it goes linearly from 0 to 2π.
 */
export function interpolate(from: EigenState, to: EigenState, t: number): EigenState {
  const m = lerpMatrix(from, to, t);
  const r = (x: number) => roundTo(x, 0.01);
  let delta = to.theta - from.theta;
  if (!to.sweeping) {
    delta = wrapAngle(delta);
    if (delta > Math.PI) delta -= TAU;
  }
  return { ...to, a: r(m.a), b: r(m.b), c: r(m.c), d: r(m.d), theta: from.theta + delta * t };
}
