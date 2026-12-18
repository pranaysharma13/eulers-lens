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
