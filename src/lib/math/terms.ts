// Numbers that are plain decimals on a control's grid, and rounded ones while something moves.
import { fmt } from "@/lib/format";

/** Removes float noise: 0.06000000000000005 is 0.06, and −0 is 0. */
export const tidy = (v: number): number => {
  const r = Math.round(v * 1e10) / 1e10;
  return r === 0 ? 0 : r;
};
/**
 * "4.06", "≈ 2.828", "−0.02". The numbers on the control grids have at most four decimals. Anything longer is rounded to four digits,
 * with a sign that says so. (Rounding to eight digits first would now and then make a number that never ends look exact.)
 */
export function num(v: number): string {
  const r = tidy(v);
  const exact = Math.abs(r * 1e4 - Math.round(r * 1e4)) < 1e-8;
  return exact ? fmt(r, 12).text : `≈ ${fmt(r, 4).text}`;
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
/** "0.3", "(−0.3)": a factor after a multiplication dot. */
export const factor = (v: number): string => (tidy(v) < 0 ? `(${num(v)})` : num(v));
/** " + 3", " − 0.5": a further term of a sum. */
export const plus = (v: number): string => ` ${v < 0 ? "−" : "+"} ${num(Math.abs(v))}`;
export const pair = (x: number, y: number): string => `(${num(x)}, ${num(y)})`;
