// Theory for the matrix multiplication page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact, and each one is checked by the 3c math script.

import { Formula } from "@/components/Formula";
import { SmallMatrix } from "@/components/SmallMatrix";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { MMState } from "./math";

const R = { a: 0, b: -1, c: 1, d: 0 };
const m = (r1: string, r2: string) => `\\begin{bmatrix} ${r1} \\\\ ${r2} \\end{bmatrix}`;

export const theory: ConceptTheory<MMState> = {
  answer: (
    <>
      <p>
        <strong>No.</strong> Call the quarter turn A and the shear B. Shearing first and then turning is the product AB;
        turning first and then shearing is BA:
      </p>
      <Formula display tex={`AB = ${m("0 & -1", "1 & 1")},\\qquad BA = ${m("1 & -1", "1 & 0")}.`} />
      <p>They differ, and so do the points: the point (1, 0) ends at (0, 1) one way and at (1, 1) the other.</p>
    </>
  ),

  definition: (
    <>
      <p>
        For 2×2 matrices A and B, the product AB is the matrix of &ldquo;B first, then A&rdquo;: (AB)x = A(Bx) for every
        arrow x. Its columns are A times the columns of B, and its entry in row i, column j is the dot product of row i
        of A with column j of B:
      </p>
      <Formula
        display
        tex={(c) =>
          `${m("a & b", "c & d")}${m("e & f", "g & h")} = \\begin{bmatrix} ${c("basisI", "ae + bg")} & ${c("basisJ", "af + bh")} \\\\ ${c("basisI", "ce + dg")} & ${c("basisJ", "cf + dh")} \\end{bmatrix}.`
        }
      />
      <p>
        The identity I = <SmallMatrix r1={[1, 0]} r2={[0, 1]} /> changes nothing: IA = AI = A. A matrix A has an <em>inverse</em> A⁻¹, with A⁻¹A =
        AA⁻¹ = I, exactly when det A = ad − bc ≠ 0, and then
      </p>
      <Formula display tex={(c) => `A^{-1} = \\frac{1}{${c("area", "ad - bc")}}${m("d & -b", "-c & a")}.`} />
    </>
  ),

  why: {
    title: "Why the columns, the dot products and the determinants work",
    collapsed: true,
    body: (
      <>
        <p>
          Write b₁ and b₂ for the columns of B. Any arrow is x = x₁î + x₂ĵ, and B sends it to x₁b₁ + x₂b₂. A matrix keeps
          sums and multiples (it is linear), so A sends that to x₁(Ab₁) + x₂(Ab₂). Doing B and then A therefore sends î to
          Ab₁ and ĵ to Ab₂, and a matrix is fixed by where î and ĵ land: those are the columns of AB. The i-th number of
          Ab_j is row i of A times b_j, which is the row · column rule.
        </p>
        <p>
          B multiplies every area by det B (a negative sign means the plane is flipped), and A then multiplies by det A,
          so <Formula tex={(c) => `${c("area", "\\det(AB)")} = \\det A \\cdot \\det B`} />. For 2×2 matrices you can
          also check this by expanding both sides with the formula above; it holds for square matrices of every size.
        </p>
        <p>
          Multiplying out <SmallMatrix r1={["d", "-b"]} r2={["-c", "a"]} />·A gives (ad − bc)·I, so when ad − bc ≠ 0, dividing by it gives the inverse. When
          det A = 0 there can be no inverse: det(A⁻¹A) would be det A⁻¹ · 0 = 0, but det I = 1.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "Swapping columns, swapping rows",
      problem: <p>Multiply A = <SmallMatrix r1={[1, 2]} r2={[3, 1]} /> by B = <SmallMatrix r1={[0, 1]} r2={[1, 0]} /> in both orders.</p>,
      solution: (
        <>
          <Formula display tex={`AB = ${m("2 & 1", "1 & 3")},\\qquad BA = ${m("3 & 1", "1 & 2")}.`} />
          <p>B on the right swaps the columns of A; B on the left swaps its rows. The two products are different.</p>
        </>
      ),
      sandbox: { A: { a: 1, b: 2, c: 3, d: 1 }, B: { a: 0, b: 1, c: 1, d: 0 }, swap: false, progress: 2, showGhost: true, showSquare: true },
    },
    {
      title: "Two quarter turns",
      problem: <p>What is A·A for the quarter turn A = <SmallMatrix r1={[0, -1]} r2={[1, 0]} />?</p>,
      solution: (
        <>
          <Formula display tex={`A^2 = ${m("0 & -1", "1 & 0")}${m("0 & -1", "1 & 0")} = ${m("-1 & 0", "0 & -1")}.`} />
          <p>That sends every point (x, y) to (−x, −y): a half turn, as two quarter turns should be.</p>
        </>
      ),
      sandbox: { A: R, B: R, swap: false, progress: 2, showGhost: false, showSquare: true },
    },
    {
      title: "An inverse",
      problem: <p>Find the inverse of B = <SmallMatrix r1={[3, 2]} r2={[1, 1]} />.</p>,
      solution: (
        <>
          <p>det B = 3·1 − 2·1 = 1, so</p>
          <Formula display tex={`B^{-1} = \\frac{1}{1}${m("1 & -2", "-1 & 3")} = ${m("1 & -2", "-1 & 3")}.`} />
          <p>Check: the first row of B⁻¹ times the first column of B is 1·3 + (−2)·1 = 1, and the other three entries come out as 0, 0 and 1.</p>
        </>
      ),
      sandbox: { A: { a: 1, b: -2, c: -1, d: 3 }, B: { a: 3, b: 2, c: 1, d: 1 }, swap: false, progress: 2, showGhost: false, showSquare: true },
    },
  ],

  pitfalls: [
    {
      mistake: <>Assuming AB = BA.</>,
      fix: <>Usually the two orders give different matrices, as the turn and the shear show. Some pairs do agree, for example any matrix and 2I.</>,
    },
    {
      mistake: <>Applying A first because it is written first.</>,
      fix: <>AB acts on x as A(Bx), so B, the matrix next to x, acts first. Read the product right to left.</>,
    },
    {
      mistake: <>Multiplying entry by entry.</>,
      fix: (
        <>
          That is not the matrix product. For the shear S = <SmallMatrix r1={[1, 1]} r2={[0, 1]} />, entry by entry gives S back, but S·S = <SmallMatrix r1={[1, 2]} r2={[0, 1]} />
          (a shear twice as strong).
        </>
      ),
    },
    {
      mistake: <>Writing the inverse of AB as A⁻¹B⁻¹.</>,
      fix: <>To undo &ldquo;B, then A&rdquo; you undo A first and then B, so (AB)⁻¹ = B⁻¹A⁻¹.</>,
    },
  ],

  check: [
    {
      question: <>What is S·S for the shear S = <SmallMatrix r1={[1, 1]} r2={[0, 1]} />?</>,
      answer: <><SmallMatrix r1={[1, 2]} r2={[0, 1]} />: row 1 · column 2 is 1·1 + 1·1 = 2, and the other entries stay as in S.</>,
    },
    {
      question: <>det A = 2 and det B = −3. What does AB do to areas?</>,
      answer: <>det(AB) = 2 · (−3) = −6: every area is multiplied by 6, and the plane is flipped.</>,
    },
    {
      question: <>Does 2I = <SmallMatrix r1={[2, 0]} r2={[0, 2]} /> give the same product in both orders with every 2×2 matrix M?</>,
      answer: <>Yes. (2I)M = 2M and M(2I) = 2M, because 2I just doubles every arrow.</>,
    },
  ],
};
