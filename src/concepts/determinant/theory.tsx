// Theory for the determinant page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact, and each one is checked by the T3b math script.

import { Formula } from "@/components/Formula";
import { SmallMatrix } from "@/components/SmallMatrix";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { DetState } from "./math";

const SHOW = { showUnitSquare: true, showOrientation: true, showGrid: true, showBox: false, snap: false } as const;

export const theory: ConceptTheory<DetState> = {
  answer: (
    <p>
      The new area is exactly <strong>10</strong>. The matrix multiplies every area by 3·2 − 1·1 = 5, whatever the shape.
    </p>
  ),

  definition: (
    <>
      <p>For a 2×2 matrix, the <em>determinant</em> is the number</p>
      <Formula
        display
        tex={(k) =>
          `\\det \\begin{bmatrix} ${k("basisI", "a")} & ${k("basisJ", "b")} \\\\ ${k("basisI", "c")} & ${k("basisJ", "d")} \\end{bmatrix} = ${k("basisI", "a")}${k("basisJ", "d")} - ${k("basisJ", "b")}${k("basisI", "c")}.`
        }
      />
      <ul className="list-disc pl-5">
        <li>Its size is the area factor: a region of area S is sent to a region of area |det A|·S.</li>
        <li>Its sign is the orientation: positive keeps left and right as they were, negative mirrors the plane.</li>
        <li>A can be undone (it has an <em>inverse</em>, A⁻¹) exactly when det A ≠ 0.</li>
      </ul>
    </>
  ),

  why: {
    title: "Why the factor is |ad − bc|, for every shape",
    collapsed: true,
    body: (
      <>
        <p>
          <strong>The unit square.</strong> It becomes the parallelogram with sides (a, c) and (b, d). First let a ≠ 0. Slide the
          tip of the second side parallel to the first. The base and the height stay the same, so the area does too. Slide it by
          −b/a times (a, c), and the second side becomes vertical:
        </p>
        <Formula display tex="(b,\ d) - \tfrac{b}{a}(a,\ c) = \left(0,\ \tfrac{ad - bc}{a}\right)." />
        <p>
          A parallelogram with a vertical side of length |ad − bc|/|a| and width |a| has area |ad − bc|. If a = 0, the first side is
          already vertical. It has length |c| and the width is |b|, so the area is |bc|, which is again |ad − bc|.
        </p>
        <p>
          <strong>Any other shape.</strong> Each square of a fine grid grows by the same factor, |ad − bc|. As the grid gets finer,
          the squares inside a region fill its area as closely as you like. So the whole area is multiplied by that factor.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "Area of a triangle from its corners",
      problem: <p>Find the area of the triangle with corners (1, 1), (4, 2) and (2, 5).</p>,
      solution: (
        <p>
          From (1, 1), the two sides are (3, 1) and (1, 4). They span a parallelogram of area |3·4 − 1·1| = 11. The triangle is half
          of it: 11/2.
        </p>
      ),
      sandbox: { a: 3, b: 1, c: 1, d: 4, shape: "triangle", ...SHOW },
    },
    {
      title: "Undoing a matrix",
      problem: <p>Find the inverse of A = <SmallMatrix r1={[3, 1]} r2={[1, 2]} /> and its determinant.</p>,
      solution: (
        <p>
          Swap a and d, change the signs of b and c, and divide by the determinant: A⁻¹ = (1/5)·<SmallMatrix r1={[2, -1]} r2={[-1, 3]} />. Check: A sends
          (1, 0) to (3, 1), and A⁻¹ sends (3, 1) to (1/5)·(6 − 1, −3 + 3) = (1, 0). Its determinant is (2·3 − 1·1)/25 = 1/5. Areas
          grew 5 times, so undoing shrinks them 5 times.
        </p>
      ),
      sandbox: { a: 0.4, b: -0.2, c: -0.2, d: 0.6, shape: "rectangle", ...SHOW },
    },
    {
      title: "Swapping the columns",
      problem: <p>What happens to the determinant if the two columns trade places?</p>,
      solution: (
        <p>
          det <SmallMatrix r1={["b", "a"]} r2={["d", "c"]} /> = bc − ad = −(ad − bc). The parallelogram is the same, but it is traced the other way round, so only
          the sign changes. Turning rows into columns changes nothing at all: ad − cb is the same number.
        </p>
      ),
      sandbox: { a: 1, b: 3, c: 2, d: 1, shape: "triangle", ...SHOW },
    },
  ],

  pitfalls: [
    {
      mistake: <>Writing det(2A) = 2·det A.</>,
      fix: <>Doubling A doubles both sides of the parallelogram, so for a 2×2 matrix det(2A) = 4·det A.</>,
    },
    {
      mistake: <>Calling a negative determinant a negative area.</>,
      fix: <>Areas are never negative. The area factor is |det A|; the minus sign only records a flip.</>,
    },
    {
      mistake: <>Thinking det A = 1 means nothing moved.</>,
      fix: <>It only says that areas and orientation are kept. A shear and a rotation both have determinant 1.</>,
    },
  ],

  check: [
    {
      question: <>What is det <SmallMatrix r1={[2, 3]} r2={[4, 1]} />, and what does its sign say?</>,
      answer: <>2·1 − 3·4 = −10. Areas are multiplied by 10, and the plane is mirrored.</>,
    },
    {
      question: <>For which k does <SmallMatrix r1={[1, "k"]} r2={[2, 6]} /> flatten the plane?</>,
      answer: <>1·6 − k·2 = 0 gives k = 3. Then column 2 is (3, 6), three times column 1.</>,
    },
    {
      question: <>A has determinant −3. What happens to a circle of area 2?</>,
      answer: <>It becomes an ellipse (possibly a circle again) of area 6, traced the other way round.</>,
    },
  ],
};
