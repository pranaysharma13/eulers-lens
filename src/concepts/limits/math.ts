// Pure math for the limits concept. No imports, so Node can run it directly.

export type LimFnId = "hole" | "sinc" | "sign" | "blowup" | "far";

export interface LimFn {
  id: LimFnId;
  label: string;
  /** TeX for f(x). */
  tex: string;
  /** The point x approaches. Infinity: x runs off to the right without end. */
  c: number;
  /** TeX for c. */
  cTex: string;
  /** The real formula (not a simplified one). Never called at x = c. */
  f: (x: number) => number;
  /**
   * "limit": both one-sided limits agree on a finite L.
   * "jump": the one-sided limits differ, so the limit does not exist.
   * "infinite": f grows without bound, so there is no finite limit.
   * "far": the limit as x → ∞.
   */
  kind: "limit" | "jump" | "infinite" | "far";
  /** The limit when it exists. */
  L: number | null;
  /** One-sided limits (finite ones only). */
  leftLimit: number | null;
  rightLimit: number | null;
  /** f(c) if defined, else null, with the reason in words. */
  valueAtC: number | null;
  atCText: string;
  /** Allowed range for x. */
  xRange: [number, number];
  viewBox: { x: [number, number]; y: [number, number] };
  xStep: number;
  yStep: number;
  /** Grid a dragged x snaps to. */
  snap: number;
  /** Distance from c where the "approach" animations start. For x → ∞ the place they start from. */
  approachFrom: number;
  /** The height at which the picture starts, when that isn't 0. The x-axis numbers and the point to drag sit there. */
  floor?: number;
}

export const LIM_FUNCTIONS: Record<LimFnId, LimFn> = {
  hole: {
    id: "hole",
    label: "(x² − 1)/(x − 1)",
    tex: "\\frac{x^2 - 1}{x - 1}",
    c: 1,
    cTex: "1",
    f: (x) => (x * x - 1) / (x - 1),
    kind: "limit",
    L: 2,
    leftLimit: 2,
    rightLimit: 2,
    valueAtC: null,
    atCText: "f(1) = 0/0 is undefined",
    xRange: [-1, 3],
    viewBox: { x: [-1.6, 3.6], y: [-1.2, 4.6] },
    xStep: 1,
    yStep: 1,
    snap: 0.01,
    approachFrom: 0.5,
  },
  sinc: {
    id: "sinc",
    label: "sin x / x",
    tex: "\\frac{\\sin x}{x}",
    c: 0,
    cTex: "0",
    f: (x) => Math.sin(x) / x,
    kind: "limit",
    L: 1,
    leftLimit: 1,
    rightLimit: 1,
    valueAtC: null,
    atCText: "f(0) = 0/0 is undefined",
    xRange: [-8, 8],
    viewBox: { x: [-8.8, 8.8], y: [-0.7, 1.6] },
    xStep: 2,
    yStep: 0.5,
    snap: 0.01,
    approachFrom: 2,
  },
  sign: {
    id: "sign",
    label: "sgn x",
    tex: "\\operatorname{sgn} x",
    c: 0,
    cTex: "0",
    f: (x) => (x < 0 ? -1 : x > 0 ? 1 : 0),
    kind: "jump",
    L: null,
    leftLimit: -1,
    rightLimit: 1,
    valueAtC: 0,
    atCText: "sgn(0) = 0 is defined",
    xRange: [-2, 2],
    viewBox: { x: [-2.6, 2.6], y: [-1.9, 1.9] },
    xStep: 1,
    yStep: 1,
    snap: 0.01,
    approachFrom: 1,
  },
  blowup: {
    id: "blowup",
    label: "1/x²",
    tex: "\\frac{1}{x^2}",
    c: 0,
    cTex: "0",
    f: (x) => 1 / (x * x),
    kind: "infinite",
    L: null,
    leftLimit: null,
    rightLimit: null,
    valueAtC: null,
    atCText: "f(0) = 1/0 is undefined",
    xRange: [-2, 2],
    viewBox: { x: [-2.6, 2.6], y: [-1.2, 11] },
    xStep: 1,
    yStep: 2,
    snap: 0.01,
    approachFrom: 1,
  },
  far: {
    id: "far",
    label: "(2x² + x)/(x² + 1)",
    tex: "\\frac{2x^2 + x}{x^2 + 1}",
    c: Infinity,
    cTex: "\\infty",
    f: (x) => (2 * x * x + x) / (x * x + 1),
    kind: "far",
    L: 2,
    leftLimit: 2,
    rightLimit: null,
    valueAtC: null,
    atCText: "there is no last x to plug in",
    // A close view of the heights near 2, so that the bump above 2 can be seen. Left of x ≈ 0.907 the graph is below it.
    xRange: [1, 20],
    viewBox: { x: [-1.8, 21.6], y: [1.33, 2.35] },
    xStep: 5,
    yStep: 0.5,
    snap: 0.5,
    approachFrom: 1,
    floor: 1.4,
  },
};

/** Where (2x² + x)/(x² + 1) rises above its picture's floor of 1.4: the positive root of 0.6x² + x − 1.4. */
export const FAR_ENTERS = (Math.sqrt(1 + 4 * 0.6 * 1.4) - 1) / (2 * 0.6);

export const LIM_FN_IDS: readonly LimFnId[] = ["hole", "sinc", "sign", "blowup", "far"];

/** Values of x in the table for x → ∞. */
export const FAR_TABLE = [10, 100, 1000] as const;

/** x never equals c: |x − c| ≥ MIN_GAP. */
export const MIN_GAP = 1e-6;
/** Closest point the approach animations reach. */
export const APPROACH_END = 0.001;
/** Distances from c used in the table. */
export const TABLE_GAPS = [0.1, 0.01, 0.001] as const;

export const EPS_RANGE: [number, number] = [0.05, 1];

export interface LimitState {
  fn: LimFnId;
  x: number;
  /** ε: half-height of the band around L. */
  eps: number;
  showTable: boolean;
  showEpsDelta: boolean;
}

export type LimitControl = "function" | "point" | "approach" | "eps" | "table" | "epsDelta";

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function roundTo(x: number, step: number): number {
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)));
  const r = Number((Math.round(x / step) * step).toFixed(decimals));
  return r === 0 ? 0 : r;
}

/** Which side of c x is on: −1 (left) or 1 (right). */
export const sideOf = (fn: LimFnId, x: number, fallback: -1 | 1 = 1): -1 | 1 => {
  const d = x - LIM_FUNCTIONS[fn].c;
  return d < 0 ? -1 : d > 0 ? 1 : fallback;
};

/** Keeps x in range and at least MIN_GAP from c (on the side it came from). */
export function keepAway(fn: LimFnId, x: number, prevX: number): number {
  const { c, xRange } = LIM_FUNCTIONS[fn];
  const v = clamp(x, xRange[0], xRange[1]);
  if (Math.abs(v - c) >= MIN_GAP) return v;
  return c + sideOf(fn, v, sideOf(fn, prevX)) * MIN_GAP;
}

/** A dragged x: snapped to the function's grid; if that lands on c, it stays 0.01 away on its previous side. */
export function snapX(fn: LimFnId, raw: number, prevX: number): number {
  const { c, xRange, snap } = LIM_FUNCTIONS[fn];
  const s = clamp(roundTo(raw, snap), xRange[0], xRange[1]);
  if (Math.abs(s - c) >= 0.01 - 1e-12) return s;
  return roundTo(c + sideOf(fn, raw, sideOf(fn, prevX)) * 0.01, 0.01);
}

export function normalize(next: LimitState, prev: LimitState): LimitState {
  return {
    ...next,
    x: keepAway(next.fn, next.x, prev.fn === next.fn ? prev.x : next.x),
    eps: clamp(next.eps, EPS_RANGE[0], EPS_RANGE[1]),
  };
}

/**
 * x moves geometrically in its distance to c when it stays on one side (so the last
 * stretch toward c is visible), linearly otherwise and for x → ∞. ε is linear; other fields jump.
 */
export function interpolate(from: LimitState, to: LimitState, t: number): LimitState {
  const { c } = LIM_FUNCTIONS[to.fn];
  const d0 = from.x - c;
  const d1 = to.x - c;
  const sameSide = from.fn === to.fn && Number.isFinite(c) && d0 !== 0 && Math.sign(d0) === Math.sign(d1);
  const x = sameSide ? c + d0 * (d1 / d0) ** t : from.x + (to.x - from.x) * t;
  return {
    ...to,
    x: keepAway(to.fn, x, from.x),
    eps: from.eps + (to.eps - from.eps) * t,
  };
}

/**
 * The δ the ε–δ picture shows, only where it is exact:
 * hole: f(x) = x + 1 for x ≠ 1, so |f(x) − 2| = |x − 1| and δ = ε works.
 * Others: none (sin x / x has a δ for every ε but no simple exact formula; sgn has none
 * for ε ≤ 1; 1/x² has no finite L; for x → ∞ the window is "beyond N", see settlesAt).
 */
export function exactDelta(fn: LimFnId, eps: number): number | null {
  return fn === "hole" ? eps : null;
}

/**
 * For f(x) = (2x² + x)/(x² + 1): the smallest N ≥ 0 such that |f(t) − 2| < ε for every t > N.
 * f(t) − 2 = (t − 2)/(t² + 1), so f leaves the band above where εt² − t + ε + 2 ≤ 0. That happens somewhere
 * when 1 − 4ε(ε + 2) ≥ 0 (ε up to √5/2 − 1 ≈ 0.118), and N is the larger root: 7 for ε = 0.1. For a wider
 * band N is where f comes in from below, the positive root of εt² + t + ε − 2 (0 < ε < 2).
 */
export function settlesAt(eps: number): number {
  const over = 1 - 4 * eps * (eps + 2);
  if (over >= 0) return (1 + Math.sqrt(over)) / (2 * eps);
  return (-1 + Math.sqrt(1 - 4 * eps * (eps - 2))) / (2 * eps);
}

/** x → ∞ only: does the graph stay inside the band everywhere beyond x? (x = N counts: "beyond" is strict.) */
export const staysBeyond = (x: number, eps: number) => x >= settlesAt(eps) - 1e-9;

/** The band's center: L, or for the jump the best candidate L = 0 (halfway between −1 and 1). */
export function bandCenter(fn: LimFnId): number | null {
  const s = LIM_FUNCTIONS[fn];
  if (s.kind === "limit" || s.kind === "far") return s.L;
  if (s.kind === "jump") return 0;
  return null;
}

/** Table rows: x = c ∓ gap from the left and the right (for x → ∞: growing x), with f evaluated by its real formula. */
export function tableRows(fn: LimFnId): { left: [number, number][]; right: [number, number][] } {
  const { c, f, kind } = LIM_FUNCTIONS[fn];
  if (kind === "far") return { left: FAR_TABLE.map((x): [number, number] => [x, f(x)]), right: [] };
  const left = TABLE_GAPS.map((g): [number, number] => [roundTo(c - g, 0.001), f(roundTo(c - g, 0.001))]);
  const right = TABLE_GAPS.map((g): [number, number] => [roundTo(c + g, 0.001), f(roundTo(c + g, 0.001))]);
  return { left, right };
}
