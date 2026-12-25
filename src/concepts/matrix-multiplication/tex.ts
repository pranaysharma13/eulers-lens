// TeX helpers for matrices whose entries are exact integers in units of 10^−digits. Pure (no React).
import type { ColorFn } from "@/components/Formula";
import { scaledTex, scaledText } from "@/lib/math/exact";
import { entryParts, hund, productN, toN, type EntryId, type Mat, type MMState } from "./math";

/** A bracketed matrix; column 1 in the î color and column 2 in the ĵ color (they are where î and ĵ land). */
export function matTex(c: ColorFn, m: Mat, digits: number, bold?: { row?: number; col?: number; cell?: EntryId }): string {
  const e = (x: number, i: number, j: number) => {
    let t = scaledTex(x, digits);
    const hit = bold && (bold.row === i || bold.col === j || bold.cell === `${i}${j}`);
    if (hit) t = `\\boxed{${t}}`;
    return c(j === 1 ? "basisI" : "basisJ", t);
  };
  return `\\begin{bmatrix} ${e(m.a, 1, 1)} & ${e(m.b, 1, 2)} \\\\ ${e(m.c, 2, 1)} & ${e(m.d, 2, 2)} \\end{bmatrix}`;
}

/** "A·B = [..][..] = [..]" for the current order, entries exact. Optionally boxes one entry's row and column. */
export function productTex(c: ColorFn, s: MMState, box?: EntryId): string {
  const L = s.swap ? "B" : "A";
  const R = s.swap ? "A" : "B";
  const Lm = toN(s.swap ? s.B : s.A);
  const Rm = toN(s.swap ? s.A : s.B);
  const ij = box ? { i: Number(box[0]), j: Number(box[1]) } : null;
  return `${L}${R} = ${matTex(c, Lm, 2, ij ? { row: ij.i } : undefined)}${matTex(c, Rm, 2, ij ? { col: ij.j } : undefined)} = ${matTex(c, productN(s), 4, box ? { cell: box } : undefined)}`;
}

/** "(row i of L)·(column j of R) = x·y + z·w = value" in plain text. */
export function entryText(s: MMState, id: EntryId): string {
  const p = entryParts(s, id);
  const n = (x: number) => scaledText(hund(x), 2);
  const f = (x: number) => (x < 0 ? `(${n(x)})` : n(x));
  const L = s.swap ? "B" : "A";
  const R = s.swap ? "A" : "B";
  return `Entry (${p.i}, ${p.j}) of ${L}${R} = row ${p.i} of ${L} · column ${p.j} of ${R} = (${n(p.row[0])}, ${n(p.row[1])})·(${n(p.col[0])}, ${n(p.col[1])}) = ${f(p.row[0])}·${f(p.col[0])} + ${f(p.row[1])}·${f(p.col[1])} = ${p.text}`;
}
