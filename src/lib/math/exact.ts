// Exact arithmetic for values on a decimal grid (e.g. entries snapped to 0.01).
// Pure, no imports, so Node can run it directly.
//
// A value x that is a whole number of hundredths is held as the integer round(100·x).
// Sums and products of such integers are exact (they stay far below 2^53 here), so
// radicands, traces, determinants and discriminants can be shown exactly.

/** round(x · 10^digits) when x is (to within float noise) a multiple of 10^−digits, else null. */
export function toScaled(x: number, digits = 2): number | null {
  const k = 10 ** digits;
  const n = Math.round(x * k);
  return Math.abs(x * k - n) < 1e-6 ? n : null;
}

/** The exact decimal n / 10^digits as text, trailing zeros removed, Unicode minus. */
export function scaledText(n: number, digits: number): string {
  const neg = n < 0;
  const s = String(Math.abs(n)).padStart(digits + 1, "0");
  const int = s.slice(0, s.length - digits);
  const frac = s.slice(s.length - digits).replace(/0+$/, "");
  const body = frac ? `${int}.${frac}` : int;
  return n === 0 ? "0" : (neg ? "−" : "") + body;
}

/** The same for TeX (ASCII minus). */
export function scaledTex(n: number, digits: number): string {
  return scaledText(n, digits).replace("−", "-");
}

/** ⌊√n⌋ for a non-negative integer n. */
export function isqrt(n: number): number {
  if (n < 0) throw new Error("isqrt of a negative number");
  let r = Math.floor(Math.sqrt(n));
  while (r * r > n) r--;
  while ((r + 1) * (r + 1) <= n) r++;
  return r;
}

/** n = k²·m with m square-free (n a positive integer). */
export function simplifySqrt(n: number): { k: number; m: number } {
  let k = 1;
  let m = n;
  for (let p = 2; p * p <= m; p++) {
    while (m % (p * p) === 0) {
      m /= p * p;
      k *= p;
    }
  }
  return { k, m };
}

export interface ExactSqrt {
  /** The value √r as a float. */
  value: number;
  /** True when √r is a terminating decimal (r a perfect square on the grid). */
  exact: boolean;
  /** "√6.25" (always the radical of the exact radicand). */
  radical: string;
  /** When exact: the decimal, e.g. "2.5". When r is a whole number with a square factor: "2√2". */
  simplified: string | null;
  /** TeX versions of radical and simplified. */
  radicalTex: string;
  simplifiedTex: string | null;
}

/**
 * √r for r = n / 10^(2·half), n a non-negative integer (so √r = √n / 10^half).
 * Exact decimal when n is a perfect square; "k√m" when r is a whole number with a square factor.
 */
export function exactSqrt(n: number, half: number): ExactSqrt {
  const digits = 2 * half;
  const rText = scaledText(n, digits);
  const radical = `√${rText}`;
  const radicalTex = `\\sqrt{${scaledTex(n, digits)}}`;
  const value = Math.sqrt(n) / 10 ** half;
  const q = isqrt(n);
  if (q * q === n) {
    const t = scaledText(q, half);
    return { value, exact: true, radical, simplified: t, radicalTex, simplifiedTex: scaledTex(q, half) };
  }
  const unit = 10 ** digits;
  if (n % unit === 0) {
    const { k, m } = simplifySqrt(n / unit);
    if (k > 1) {
      return { value, exact: false, radical, simplified: `${k}√${m}`, radicalTex, simplifiedTex: `${k}\\sqrt{${m}}` };
    }
  }
  return { value, exact: false, radical, simplified: null, radicalTex, simplifiedTex: null };
}

// ---------- fractions ----------

/** Greatest common divisor of two integers (non-negative result; gcd(0, 0) = 0). */
export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}

export interface Fraction {
  /** Reduced numerator (carries the sign) and positive denominator. */
  num: number;
  den: number;
  value: number;
  /** "3/4", "−1", "−2/3" (Unicode minus). */
  text: string;
  /** "\\frac{3}{4}", "-1", "-\\frac{2}{3}". */
  tex: string;
  /** The decimal, rounded to 4 significant figures by fmt rules ("0.75", "0.6667"). */
  decimal: string;
  /** True when the decimal above is the exact value (it terminates within 4 significant figures). */
  terminates: boolean;
  /** "=" when terminates, else "≈". */
  rel: "=" | "≈";
  /** "3/4 = 0.75", "2/3 ≈ 0.6667", or just "−1" for a whole number. */
  full: string;
  /** TeX of full. */
  fullTex: string;
}

/** Plain decimal at 4 significant figures, no exponent notation (the same rules as fmt in format.ts). */
function decimal4(x: number): { text: string; approx: boolean } {
  if (Math.abs(x) < 1e-12) return { text: "0", approx: x !== 0 };
  const shown = Number(x.toPrecision(4));
  const approx = Math.abs(shown - x) > 1e-9 * Math.abs(x);
  let s: string;
  if (Math.abs(shown) >= 1e-6) s = String(shown);
  else {
    const digits = Math.min(100, 3 - Math.floor(Math.log10(Math.abs(shown))));
    s = shown.toFixed(digits).replace(/0+$/, "");
  }
  return { text: s.replace("-", "−"), approx };
}

/**
 * num/den as a reduced fraction. Inputs on a decimal grid (up to 6 decimals, e.g. 0.01 or a product
 * of two 0.01-grid values) are scaled to integers first. Returns null when den = 0, or when the
 * inputs are not on such a grid (then no exact fraction exists to show).
 */
export function fraction(num: number, den: number): Fraction | null {
  if (den === 0 || !Number.isFinite(num) || !Number.isFinite(den)) return null;
  let N: number | null = null;
  let D: number | null = null;
  for (let d = 0; d <= 6; d++) {
    N = toScaled(num, d);
    D = toScaled(den, d);
    if (N !== null && D !== null) break;
  }
  if (N === null || D === null || D === 0) return null;
  if (D < 0) {
    N = -N;
    D = -D;
  }
  const g = gcd(N, D) || 1;
  const n = N / g;
  const dn = D / g;
  const value = n / dn;
  const minus = n < 0 ? "−" : "";
  const texMinus = n < 0 ? "-" : "";
  const text = dn === 1 ? `${minus}${Math.abs(n)}` : `${minus}${Math.abs(n)}/${dn}`;
  const tex = dn === 1 ? `${texMinus}${Math.abs(n)}` : `${texMinus}\\frac{${Math.abs(n)}}{${dn}}`;
  let rest = dn;
  while (rest % 2 === 0) rest /= 2;
  while (rest % 5 === 0) rest /= 5;
  const dec = decimal4(value);
  const terminates = rest === 1 && !dec.approx;
  const rel = terminates ? "=" : "≈";
  const decTex = dec.text.replace("−", "-");
  return {
    num: n,
    den: dn,
    value,
    text,
    tex,
    decimal: dec.text,
    terminates,
    rel,
    full: dn === 1 ? text : `${text} ${rel} ${dec.text}`,
    fullTex: dn === 1 ? tex : `${tex} ${terminates ? "=" : "\\approx"} ${decTex}`,
  };
}

/** A fraction given by its two whole numbers; den > 0, not necessarily reduced. */
export type Ratio = Pick<Fraction, "num" | "den">;

/** Exact sums, differences and products of fractions with whole numbers on top and bottom. */
export const addFractions = (a: Ratio, b: Ratio): Fraction => fraction(a.num * b.den + b.num * a.den, a.den * b.den)!;
export const subFractions = (a: Ratio, b: Ratio): Fraction => fraction(a.num * b.den - b.num * a.den, a.den * b.den)!;
export const mulFractions = (a: Ratio, b: Ratio): Fraction => fraction(a.num * b.num, a.den * b.den)!;
/** −1, 0 or 1: is a smaller than, equal to or bigger than b? */
export const compareFractions = (a: Ratio, b: Ratio): number => Math.sign(a.num * b.den - b.num * a.den);

/** Least common multiple of two positive whole numbers. */
export const lcm = (a: number, b: number): number => (a / gcd(a, b)) * b;

// ---------- exact trig values ----------

export interface ExactValue {
  /** "√3/2", "−1/2", "0" (Unicode minus). */
  text: string;
  /** "\\frac{\\sqrt{3}}{2}", "-\\frac{1}{2}". */
  tex: string;
  value: number;
}

type Atom = "0" | "1/2" | "√2/2" | "√3/2" | "1" | "√3/3" | "√3";

const ATOMS: Record<Atom, { tex: string; value: number }> = {
  "0": { tex: "0", value: 0 },
  "1/2": { tex: "\\frac{1}{2}", value: 0.5 },
  "√2/2": { tex: "\\frac{\\sqrt{2}}{2}", value: Math.SQRT2 / 2 },
  "√3/2": { tex: "\\frac{\\sqrt{3}}{2}", value: Math.sqrt(3) / 2 },
  "1": { tex: "1", value: 1 },
  "√3/3": { tex: "\\frac{\\sqrt{3}}{3}", value: Math.sqrt(3) / 3 },
  "√3": { tex: "\\sqrt{3}", value: Math.sqrt(3) },
};

function signed(atom: Atom, sign: 1 | -1): ExactValue {
  const a = ATOMS[atom];
  if (atom === "0") return { text: "0", tex: "0", value: 0 };
  return sign < 0 ? { text: `−${atom}`, tex: `-${a.tex}`, value: -a.value } : { text: atom, tex: a.tex, value: a.value };
}

export interface ExactTrig {
  /** The angle reduced to [0, 360). */
  deg: number;
  cos: ExactValue;
  sin: ExactValue;
  /** "undefined" at 90° and 270° (cos = 0). */
  tan: ExactValue | "undefined";
}

/**
 * Exact cos, sin and tan for a whole-degree angle that is a multiple of 30° or 45°; null otherwise
 * (the caller then shows a ≈ decimal).
 */
export function exactTrig(deg: number): ExactTrig | null {
  if (!Number.isInteger(deg)) return null;
  const d = ((deg % 360) + 360) % 360;
  if (d % 30 !== 0 && d % 45 !== 0) return null;
  // Reference angle in [0, 90].
  let ref = d % 180;
  if (ref > 90) ref = 180 - ref;
  const cosAtom: Record<number, Atom> = { 0: "1", 30: "√3/2", 45: "√2/2", 60: "1/2", 90: "0" };
  const sinAtom: Record<number, Atom> = { 0: "0", 30: "1/2", 45: "√2/2", 60: "√3/2", 90: "1" };
  const tanAtom: Record<number, Atom | null> = { 0: "0", 30: "√3/3", 45: "1", 60: "√3", 90: null };
  const cosSign: 1 | -1 = d > 90 && d < 270 ? -1 : 1;
  const sinSign: 1 | -1 = d > 180 ? -1 : 1;
  const t = tanAtom[ref];
  return {
    deg: d,
    cos: signed(cosAtom[ref], cosSign),
    sin: signed(sinAtom[ref], sinSign),
    tan: t === null ? "undefined" : signed(t, (cosSign * sinSign) as 1 | -1),
  };
}

export interface Radians {
  /** "π/6", "5π/6", "π", "2π", "π/180", "0". */
  text: string;
  tex: string;
  value: number;
  /** The decimal at 4 significant figures and its relation sign ("≈" unless the angle is 0). */
  decimal: string;
  rel: "=" | "≈";
}

/** Whole degrees as an exact, reduced multiple of π, plus a decimal. */
export function radiansOf(deg: number): Radians | null {
  if (!Number.isInteger(deg)) return null;
  const value = (deg * Math.PI) / 180;
  if (deg === 0) return { text: "0", tex: "0", value: 0, decimal: "0", rel: "=" };
  const g = gcd(deg, 180);
  const p = deg / g;
  const q = 180 / g;
  const minus = p < 0 ? "−" : "";
  const texMinus = p < 0 ? "-" : "";
  const P = Math.abs(p);
  const top = P === 1 ? "π" : `${P}π`;
  const topTex = P === 1 ? "\\pi" : `${P}\\pi`;
  const text = q === 1 ? `${minus}${top}` : `${minus}${top}/${q}`;
  const tex = q === 1 ? `${texMinus}${topTex}` : `${texMinus}\\frac{${topTex}}{${q}}`;
  const dec = decimal4(value);
  return { text, tex, value, decimal: dec.text, rel: dec.approx ? "≈" : "=" };
}

// ---------- square roots of fractions ----------

export interface FractionSqrt {
  value: number;
  /** True when √(num/den) is itself a fraction. */
  rational: boolean;
  /** Simplified: "5√2", "√6/3", "2√10/5", "3/2", "0". */
  text: string;
  tex: string;
  /** The decimal at 4 significant figures, and its relation sign. */
  decimal: string;
  rel: "=" | "≈";
  /** "5√2 ≈ 7.071", "3/2 = 1.5", "2". */
  full: string;
  fullTex: string;
}

/** √(num/den) for integers num ≥ 0 and den > 0, simplified: √(p/q) = √(pq)/q = k√m/q with m square-free. */
export function sqrtOfFraction(num: number, den: number): FractionSqrt {
  if (num < 0 || den <= 0) throw new Error("sqrtOfFraction needs num ≥ 0 and den > 0");
  const value = Math.sqrt(num / den);
  const g = gcd(num, den) || 1;
  const p = num / g;
  const q = den / g;
  const { k, m } = p === 0 ? { k: 0, m: 1 } : simplifySqrt(p * q);
  if (m === 1) {
    const f = fraction(k, q)!;
    return { value: f.value, rational: true, text: f.text, tex: f.tex, decimal: f.decimal, rel: f.rel, full: f.full, fullTex: f.fullTex };
  }
  const h = gcd(k, q);
  const top = k / h;
  const bottom = q / h;
  const root = `${top === 1 ? "" : top}√${m}`;
  const rootTex = `${top === 1 ? "" : top}\\sqrt{${m}}`;
  const text = bottom === 1 ? root : `${root}/${bottom}`;
  const tex = bottom === 1 ? rootTex : `\\frac{${rootTex}}{${bottom}}`;
  const decimal = decimal4(value).text;
  return { value, rational: false, text, tex, decimal, rel: "≈", full: `${text} ≈ ${decimal}`, fullTex: `${tex} \\approx ${decimal}` };
}

// ---------- counting and probabilities (BigInt) ----------
// The project compiles to ES2017, so BigInt literals (1n) don't type-check: use BigInt(1).

const B0 = BigInt(0);
const B1 = BigInt(1);
const B2 = BigInt(2);
const B5 = BigInt(5);
const B10 = BigInt(10);

/** n! for a whole number n ≥ 0, exact. */
export function factorial(n: number): bigint {
  if (!Number.isInteger(n) || n < 0) throw new Error("factorial needs a whole number n ≥ 0");
  let r = B1;
  for (let i = 2; i <= n; i++) r *= BigInt(i);
  return r;
}

/** The number of ways to choose k of n things, exact. 0 when k < 0 or k > n. */
export function choose(n: number, k: number): bigint {
  if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0) throw new Error("choose needs whole numbers with n ≥ 0");
  if (k < 0 || k > n) return B0;
  const j = Math.min(k, n - k);
  let r = B1;
  // After step i, r = C(n − j + i, i), so every division is exact.
  for (let i = 1; i <= j; i++) r = (r * BigInt(n - j + i)) / BigInt(i);
  return r;
}

function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < B0 ? -a : a;
  let y = b < B0 ? -b : b;
  while (y > B0) [x, y] = [y, x % y];
  return x;
}

/** num/den as a float, also when both are far beyond the float range. */
function ratio(num: bigint, den: bigint): number {
  const extra = Math.max(num.toString(2).length, den.toString(2).length) - 1000;
  if (extra <= 0) return Number(num) / Number(den);
  const s = BigInt(extra);
  return Number(num >> s) / Number(den >> s);
}

/** Is the plain decimal `text` exactly num/den? */
function isExactly(text: string, num: bigint, den: bigint): boolean {
  const [int, frac = ""] = text.replace("−", "-").split(".");
  return BigInt(int + frac) * den === num * B10 ** BigInt(frac.length);
}

export interface FractionBig extends Omit<Fraction, "num" | "den"> {
  num: bigint;
  den: bigint;
}

/** num/den as a reduced fraction, with the same text, TeX and decimal as fraction(). */
export function fractionBig(num: bigint, den: bigint): FractionBig {
  if (den === B0) throw new Error("fractionBig: the denominator is 0");
  const sign = den < B0 ? -B1 : B1;
  const g = gcdBig(num, den) || B1;
  const n = (sign * num) / g;
  const d = (sign * den) / g;
  const value = ratio(n, d);
  const abs = n < B0 ? -n : n;
  const text = `${n < B0 ? "−" : ""}${abs}${d === B1 ? "" : `/${d}`}`;
  const tex = `${n < B0 ? "-" : ""}${d === B1 ? abs : `\\frac{${abs}}{${d}}`}`;
  const decimal = decimal4(value).text;
  let rest = d;
  while (rest % B2 === B0) rest /= B2;
  while (rest % B5 === B0) rest /= B5;
  const terminates = rest === B1 && isExactly(decimal, n, d);
  const whole = d === B1;
  return {
    num: n,
    den: d,
    value,
    text,
    tex,
    decimal,
    terminates,
    rel: terminates ? "=" : "≈",
    full: whole ? text : `${text} ${terminates ? "=" : "≈"} ${decimal}`,
    fullTex: whole ? tex : `${tex} ${terminates ? "=" : "\\approx"} ${decimal.replace("−", "-")}`,
  };
}

export interface Percent {
  /** "25%", "8.333%". */
  text: string;
  /** "=" only when the percent shown is the exact value. */
  rel: "=" | "≈";
  /** "= 25%", "≈ 8.333%". */
  full: string;
  fullTex: string;
}

/** A fraction as a percent: 1/4 = 25%, 1/12 ≈ 8.333%, 63/256 ≈ 24.61%. */
export function percentOf(f: { num: number | bigint; den: number | bigint }): Percent {
  const p = fractionBig(BigInt(f.num) * BigInt(100), BigInt(f.den));
  const text = `${p.decimal}%`;
  return {
    text,
    rel: p.rel,
    full: `${p.rel} ${text}`,
    fullTex: `${p.terminates ? "=" : "\\approx"} ${p.decimal.replace("−", "-")}\\%`,
  };
}

// ---------- logarithms ----------

export interface ExactLog {
  value: number;
  /** The whole number, or the decimal at 4 significant figures (Unicode minus). */
  text: string;
  /** "=" for a whole result, else "≈". */
  rel: "=" | "≈";
}

/**
 * The log of num/den (positive whole numbers) to the base 2, 10 or e. For a fraction, log₂ and log₁₀ are either whole numbers or
 * irrational, and ln is irrational except ln 1 = 0, so "=" is only ever right for whole results.
 */
export function exactLog(base: 2 | 10 | "e", num: number, den = 1): ExactLog {
  const g = gcd(num, den);
  const [p, q] = [num / g, den / g];
  const value = base === "e" ? Math.log(p / q) : base === 2 ? Math.log2(p / q) : Math.log10(p / q);
  const whole = Math.round(value);
  const isWhole = base === "e" ? p === q : whole >= 0 ? q === 1 && p === base ** whole : p === 1 && q === base ** -whole;
  if (isWhole) return { value: whole, text: whole < 0 ? `−${-whole}` : `${whole}`, rel: "=" };
  return { value, text: decimal4(value).text, rel: "≈" };
}
