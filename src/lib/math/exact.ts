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
