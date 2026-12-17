export interface Formatted {
  /** Display text (uses the Unicode minus sign). */
  text: string;
  /** True when the shown value differs from the true value (show "≈"). */
  approx: boolean;
}

/**
 * Below this size a value is floating-point noise in this app (for example cos(π/2) ≈ 6e-17), so it is
 * shown as 0. It is still marked approximate when it isn't exactly 0, so the page says "≈ 0", never "= 0".
 */
const NOISE = 1e-12;

/** Round to `sig` significant figures; tiny noise and -0 become 0. */
function roundShown(x: number, sig: number): number {
  if (Math.abs(x) < NOISE) return 0;
  const shown = Number(x.toPrecision(sig));
  return Object.is(shown, -0) ? 0 : shown;
}

/** A rounded number as a plain decimal (ASCII minus). Never exponent notation like "2.4e-8". */
function plainDecimal(shown: number, sig: number): string {
  if (shown === 0 || Math.abs(shown) >= 1e-6) return String(shown);
  const digits = Math.min(100, sig - 1 - Math.floor(Math.log10(Math.abs(shown))));
  return shown.toFixed(digits).replace(/0+$/, "");
}

/** Round to `sig` significant figures for display. -0 and floating-point noise become 0. */
export function fmt(x: number, sig = 4): Formatted {
  if (!Number.isFinite(x)) return { text: "undefined", approx: false };
  const shown = roundShown(x, sig);
  const approx = Math.abs(shown - x) > 1e-9 * Math.max(Math.abs(x), 1e-300);
  const text = plainDecimal(shown, sig).replace("-", "−");
  return { text, approx };
}

/** Number as plain text for TeX (ASCII minus, never exponent notation). Pair it with texRel for "≈". */
export function texNum(x: number, sig = 4): string {
  return plainDecimal(roundShown(x, sig), sig);
}

/**
 * The relation sign for a statement like "x = 1.5": "=" when every value is shown
 * exactly by fmt (default 4 significant figures), "≈" when any of them is rounded.
 * Concept code uses this instead of choosing the sign by hand.
 */
export function rel(...values: number[]): "=" | "≈" {
  return values.some((v) => fmt(v).approx) ? "≈" : "=";
}

/** rel() for TeX: "=" or "\\approx". */
export function texRel(...values: number[]): "=" | "\\approx" {
  return rel(...values) === "≈" ? "\\approx" : "=";
}

/** rel() for values already formatted (e.g. with a custom number of significant figures). */
export function relOf(...formatted: Formatted[]): "=" | "≈" {
  return formatted.some((f) => f.approx) ? "≈" : "=";
}
