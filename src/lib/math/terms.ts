// Numbers that are plain decimals on a control's grid, and rounded ones while something moves.
import { fmt, type Formatted } from "@/lib/format";

/** Removes float noise: 0.06000000000000005 is 0.06, and −0 is 0. */
export const tidy = (v: number): number => {
  const r = Math.round(v * 1e10) / 1e10;
  return r === 0 ? 0 : r;
};
/** A value with up to `sig` digits. Plain decimals of the grids fit in 8. */
export const show = (v: number, sig = 8): Formatted => fmt(tidy(v), sig);
/** "4.06", "≈ 2.828", "−0.02" */
export function num(v: number, sig?: number): string {
  // A number with many digits is one that never ends: four digits are enough, with a sign that says so.
  const f = show(v, sig);
  if (!f.approx) return f.text;
  return `≈ ${show(v, 4).text}`;
}
/** "= 4.06", "≈ 2.828" */
export const eq = (v: number): string => {
  const t = num(v);
  return t.startsWith("≈") ? t : `= ${t}`;
};
/** "+0.2", "−0.1", "0": a change. */
export const change = (v: number): string => {
  const t = num(Math.abs(v));
  return tidy(v) === 0 ? "0" : `${t.startsWith("≈") ? "≈ " : ""}${v < 0 ? "−" : "+"}${t.replace("≈ ", "")}`;
};
/** " + 3", " − 0.5": a further term of a sum. */
export const plus = (v: number): string => ` ${v < 0 ? "−" : "+"} ${num(Math.abs(v))}`;
export const pair = (x: number, y: number): string => `(${num(x)}, ${num(y)})`;
