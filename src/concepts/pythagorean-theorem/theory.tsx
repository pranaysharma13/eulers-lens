// Theory for the Pythagorean theorem page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 3b math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { PyState } from "./math";

export const theory: ConceptTheory<PyState> = {
  answer: (
    <p>
      Exactly <strong>4 m</strong>, assuming level ground and an upright wall, so the corner is a right angle. The ladder
      is the hypotenuse, so 3² + h² = 5², which gives h² = 25 − 9 = 16 and h = 4.
    </p>
  ),

  definition: (
    <>
      <p>
        In a right triangle, call the two sides that form the right angle the <em>legs</em>, a and b, and the side
        opposite the right angle the <em>hypotenuse</em>, c. Then
      </p>
      <Formula display tex={(c) => `${c("input", "a^2")} + ${c("output", "b^2")} = ${c("area", "c^2")}.`} />
      <p>
        The converse also holds: if the sides of a triangle satisfy a² + b² = c², the angle opposite c is a right angle.
        For any two points in the plane, the same idea gives the distance formula d = √((x₂ − x₁)² + (y₂ − y₁)²).
      </p>
    </>
  ),

  why: {
    title: "Why: the rearrangement proof",
    body: (
      <>
        <p>
          Put four copies of the triangle inside a square of side a + b, one in each corner, so that their hypotenuses
          enclose a quadrilateral. Each of its sides has length c. Each of its corners sits on a straight edge next to the
          two acute angles of the triangle, which add up to 90°, so the corner is 180° − 90° = 90°. It is a square, with
          area c². Counting the big square&rsquo;s area two ways:
        </p>
        <Formula display tex={(c) => `\\begin{gathered} (a+b)^2 = 4\\cdot\\frac{ab}{2} + ${c("area", "c^2")} \\\\[4pt] \\Longrightarrow\\quad a^2 + 2ab + b^2 = 2ab + ${c("area", "c^2")}. \\end{gathered}`} />
        <p>
          Subtract 2ab from both sides: a² + b² = c². The story&rsquo;s sliding picture is the same count: the four
          triangles can also be packed into two a × b rectangles, which leaves an a × a and a b × b square uncovered.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "A 5-12-13 triangle",
      problem: <p>A right triangle has legs 5 and 12. How long is the hypotenuse?</p>,
      solution: <p>c² = 25 + 144 = 169, so c = 13, a whole number again.</p>,
      sandbox: { mode: "triangle", a: 5, b: 12, C: 90, showSquares: true, showUnits: true },
    },
    {
      title: "Distance between (−3, −2) and (3, 6)",
      problem: <p>How far apart are the points (−3, −2) and (3, 6)?</p>,
      solution: <p>Δx = 3 − (−3) = 6 and Δy = 6 − (−2) = 8, so d = √(36 + 64) = √100 = 10.</p>,
      sandbox: { mode: "distance", p: [-3, -2], q: [3, 6] },
    },
    {
      title: "Without a right angle: the law of cosines",
      problem: <p>Two sides of a triangle are 3 and 5, and the angle between them is 120°. How long is the third side?</p>,
      solution: (
        <>
          <p>
            Put the corner C at the origin, one side along the x-axis to (a, 0), and the other at angle C, ending at (b cos
            C, b sin C) (cosine and sine as coordinates, from the unit-circle page). The distance formula gives
          </p>
          <Formula display tex="\begin{aligned} c^2 &= (a - b\cos C)^2 + (b\sin C)^2 \\[4pt] &= a^2 + b^2 - 2ab\cos C, \end{aligned}" />
          <p>
            using cos²C + sin²C = 1. With cos 120° = −1/2: c² = 9 + 25 + 15 = 49, so c = 7. At C = 90°, cos C = 0 and
            this is the Pythagorean theorem.
          </p>
        </>
      ),
      sandbox: { mode: "triangle", a: 3, b: 5, C: 120, showSquares: true, showUnits: true },
    },
  ],

  pitfalls: [
    {
      mistake: <>Adding the squares of the two sides you happen to know.</>,
      fix: (
        <>
          c must be the hypotenuse, the longest side, opposite the right angle. With hypotenuse 5 and one leg 3, the other
          leg is √(25 − 9) = 4, not √(25 + 9).
        </>
      ),
    },
    {
      mistake: <>Treating a² + b² as (a + b)².</>,
      fix: <>(a + b)² = a² + 2ab + b². For 3 and 4 that is 49, not 25.</>,
    },
    {
      mistake: <>Using a² + b² = c² in a triangle without a right angle.</>,
      fix: <>It holds only at exactly 90°. With legs 3 and 4 at 60°, the third side is √13 ≈ 3.606, not 5.</>,
    },
  ],

  check: [
    {
      question: <>Is a triangle with sides 6, 8 and 11 a right triangle?</>,
      answer: <>No: 36 + 64 = 100, but 11² = 121. Since c² is bigger, the angle opposite the 11 is wider than 90°.</>,
    },
    {
      question: <>How long is the diagonal of a square with side 1?</>,
      answer: <>√(1 + 1) = √2 ≈ 1.414. It is not a whole number, or even a fraction.</>,
    },
    {
      question: <>A screen is 40 cm wide and 30 cm tall. How long is its diagonal?</>,
      answer: <>√(1600 + 900) = √2500 = 50 cm.</>,
    },
  ],
};
