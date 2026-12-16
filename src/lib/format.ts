export interface Formatted {
  /** Display text (uses the Unicode minus sign). */
  text: string;
  /** True when the shown value differs from the true value (show "≈"). */
  approx: boolean;
}

/** Round to `sig` significant figures for display. -0 becomes 0. */
export function fmt(x: number, sig = 4): Formatted {
  if (!Number.isFinite(x)) return { text: "undefined", approx: false };
  let shown = Number(x.toPrecision(sig));
  if (Object.is(shown, -0) || shown === 0) shown = 0;
  const approx = Math.abs(shown - x) > 1e-9 * Math.max(Math.abs(x), 1e-300);
  const text = String(shown).replace("-", "−");
  return { text, approx };
}

/** Number as plain text for TeX (ASCII minus, no exponent for our ranges). */
export function texNum(x: number, sig = 4): string {
  let shown = Number(x.toPrecision(sig));
  if (Object.is(shown, -0) || shown === 0) shown = 0;
  return String(shown);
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
