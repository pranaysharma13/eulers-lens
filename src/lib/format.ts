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
