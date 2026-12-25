import { Formula } from "./Formula";

/** One row of a small matrix: numbers, or ready-made TeX such as "a_1". */
type Row = readonly [number | string, number | string];

/** TeX for a small bracketed 2 × 2 matrix. Rows are listed top to bottom. */
export function smallMatrixTex(r1: Row, r2: Row): string {
  return `\\left[\\begin{smallmatrix} ${r1[0]} & ${r1[1]} \\\\ ${r2[0]} & ${r2[1]} \\end{smallmatrix}\\right]`;
}

/** A small typeset matrix that fits inside a sentence or a button. */
export function SmallMatrix({ r1, r2 }: { r1: Row; r2: Row }) {
  return <Formula tex={smallMatrixTex(r1, r2)} />;
}
