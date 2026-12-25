// Theory for the complex numbers page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 5a math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { ComplexState } from "./math";

const PRODUCT = { op: "mul", turn: 1, n: 8, polar: true, parts: false, grid: false, zoom: 5 } as const;

export const theory: ConceptTheory<ComplexState> = {
  answer: (
    <p>
      First at <strong>(−1, 3)</strong>, then at <strong>(−3, −1)</strong>. The number that does the turning is <strong>i</strong>: i(3 + i) = −1 + 3i, and
      i(−1 + 3i) = −3 − i.
    </p>
  ),

  definition: (
    <>
      <p>
        A <em>complex number</em> is z = a + bi with real numbers a (the real part) and b (the imaginary part), and i² = −1. It is the point (a, b) of the
        plane. The usual rules of algebra hold:
      </p>
      <Formula
        display
        tex={(c) =>
          `\\begin{aligned}(${c("basisI", "a")} + ${c("basisJ", "b")}i) + (${c("basisI", "c")} + ${c("basisJ", "d")}i) &= (a + c) + (b + d)i\\\\ (${c("basisI", "a")} + ${c("basisJ", "b")}i)(${c("basisI", "c")} + ${c("basisJ", "d")}i) &= (ac - bd) + (ad + bc)i\\end{aligned}`
        }
      />
      <ul className="list-disc space-y-1 pl-5">
        <li>
          The <em>modulus</em> |z| = √(a² + b²) is the length of the arrow.
        </li>
        <li>
          The <em>conjugate</em> z̄ = a − bi is the mirror image in the real axis. Multiplying the two gives z · z̄ = a² + b² = |z|².
        </li>
        <li>
          The <em>argument</em> of z ≠ 0 is its angle θ, measured from the positive real axis, up to full turns.
        </li>
      </ul>
      <p>Length r and angle θ also describe z. This is its polar form:</p>
      <Formula display tex={(c) => `z = r\\,(\\cos ${c("area", "\\theta")} + i \\sin ${c("area", "\\theta")})`} />
      <p>To divide by w ≠ 0, multiply top and bottom by the conjugate of w: z/w = z · w̄ / |w|².</p>
    </>
  ),

  why: {
    title: "Why lengths multiply and angles add",
    collapsed: true,
    body: (
      <>
        <p>
          Take w = a + bi, not 0. Multiplying by w sends 1 to w = (a, b), and i to iw = −b + ai = (−b, a). Those two arrows have the same length |w|, and
          (−b, a) is (a, b) after a quarter turn counterclockwise. So the unit square between 1 and i becomes a square with side |w|, turned by the angle of w.
        </p>
        <p>
          Every other point follows along, because (x + yi)w = x · w + y · iw. Go x steps along the first side and y steps along the second. The whole
          square grid becomes a turned and enlarged square grid, with no bending and no mirror image.
        </p>
        <p>
          So the arrow z also turns by the angle of w and becomes |w| times as long. Its new angle is the sum of the two angles, and its new length is |w| · |z|.
          Nothing here needs a formula for the sine or cosine of a sum.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "Divide 10 by 3 + i",
      problem: <p>Which number times 3 + i gives 10?</p>,
      solution: (
        <p>
          Multiply top and bottom by 3 − i: 10(3 − i) / ((3 + i)(3 − i)) = 10(3 − i)/10 = 3 − i. The product (3 + i)(3 − i) = 9 + 1 = 10 confirms it. The two
          angles cancel, because conjugates turn in opposite directions.
        </p>
      ),
      sandbox: { ...PRODUCT, z: [3, -1], w: [3, 1], polar: false, zoom: 20 },
    },
    {
      title: "Find both square roots of 2i",
      problem: <p>Solve z² = 2i.</p>,
      solution: (
        <p>
          2i has length 2 and angle 90°. A square root has length √2 and half the angle, 45°. That is 1 + i. Its opposite, −1 − i, has angle 225°, and twice
          that is 450°, which is again the direction of 90°. So z = 1 + i or z = −1 − i.
        </p>
      ),
      sandbox: { ...PRODUCT, op: "pow", z: [1, 1], w: [1, 1], n: 2, polar: false },
    },
    {
      title: "Turn around another point",
      problem: <p>Turn (5, 2) a quarter turn counterclockwise around the point (1, 1).</p>,
      solution: (
        <p>
          Multiplying always turns around 0. So slide the center to 0 first: 5 + 2i − (1 + i) = 4 + i. Turn: i(4 + i) = −1 + 4i. Then slide back: −1 + 4i + (1
          + i) = 5i. The point lands on (0, 5).
        </p>
      ),
      sandbox: { ...PRODUCT, z: [4, 1], w: [0, 1] },
    },
  ],

  pitfalls: [
    {
      mistake: <>&ldquo;Imaginary numbers aren&rsquo;t real, so they don&rsquo;t exist.&rdquo;</>,
      fix: <>The name is only a name. i is the point (0, 1) of the plane, and multiplying by it is a quarter turn.</>,
    },
    {
      mistake: <>√(−4) · √(−9) = √36 = 6</>,
      fix: <>√a · √b = √(ab) is a rule for a, b ≥ 0. With √(−4) = 2i and √(−9) = 3i, the product is 6i² = −6.</>,
    },
    {
      mistake: <>Expecting one single angle.</>,
      fix: <>Angles count only up to full turns. −i is at 270°, and just as well at −90°. When angles add up past 360°, take a full turn off.</>,
    },
    {
      mistake: <>Asking which of two complex numbers is larger.</>,
      fix: <>Points of a plane have no natural order. You can compare their lengths: |3 + 4i| = 5 is more than |4 + 2i| = 2√5 ≈ 4.472.</>,
    },
  ],

  check: [
    {
      question: <>What is i¹⁰?</>,
      answer: <>Four quarter turns do nothing, so i¹⁰ = i² = −1.</>,
    },
    {
      question: <>Multiply (2 + 3i)(1 − i). Do the lengths agree with the rule?</>,
      answer: <>2 − 2i + 3i − 3i² = 5 + i. Its length is √26, and √13 · √2 = √26.</>,
    },
    {
      question: <>Which number turns by 45° without stretching?</>,
      answer: <>1 + i turns by 45° but has length √2. Divide it by √2: (1 + i)/√2 ≈ 0.7071 + 0.7071i.</>,
    },
  ],
};
