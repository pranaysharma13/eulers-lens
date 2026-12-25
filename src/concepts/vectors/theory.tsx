// Theory for the vectors page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact, and each one is checked by the T3b math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { VectorsState } from "./math";

export const theory: ConceptTheory<VectorsState> = {
  answer: (
    <p>
      Yes: <strong>2·(2, 1) + ½·(−1, 1) = (3.5, 2.5)</strong>, exactly. And no point is out of reach, because the two arrows
      don&rsquo;t lie on one line.
    </p>
  ),

  definition: (
    <>
      <p>
        A <em>vector</em> in the plane is an ordered pair of real numbers, drawn as an arrow. Arrows with the same length and
        direction are the same vector, wherever they start. For u = (u₁, u₂), v = (v₁, v₂) and a number c:
      </p>
      <Formula
        display
        tex={(k) =>
          `\\begin{gathered} ${k("basisI", "u")} + ${k("basisJ", "v")} = (u_1 + v_1,\\ u_2 + v_2) \\\\ c\\,${k("basisI", "u")} = (c\\,u_1,\\ c\\,u_2) \\end{gathered}`
        }
      />
      <p>The length of u is |u| = √(u₁² + u₂²), by the Pythagorean theorem.</p>
      <p>
        A <em>unit vector</em> has length 1. The unit vectors along the axes are î = (1, 0) and ĵ = (0, 1), and (x, y) = xî + yĵ.
        A <em>linear combination</em> of u and v is any vector
      </p>
      <Formula display tex={(k) => `s\\,${k("basisI", "u")} + t\\,${k("basisJ", "v")}, \\qquad s, t \\text{ real numbers,}`} />
      <p>and the set of all of them is the <em>span</em> of u and v.</p>
    </>
  ),

  why: {
    title: "Why two arrows on different lines reach every point",
    collapsed: true,
    body: (
      <>
        <p>To reach (x, y) you need numbers s and t that satisfy two equations at once:</p>
        <Formula display tex="s\,u_1 + t\,v_1 = x, \qquad s\,u_2 + t\,v_2 = y." />
        <p>
          Multiply the first by v₂ and the second by v₁, then subtract: t disappears. In the same way you can make s disappear.
          With D = u₁v₂ − u₂v₁, what is left is
        </p>
        <Formula display tex="s\,D = x\,v_2 - y\,v_1, \qquad t\,D = u_1\,y - u_2\,x." />
        <p>
          If D ≠ 0, divide by it: there is exactly one s and one t, and they do satisfy both equations. For (2, 1) and (−1, 1),
          D = 2·1 − 1·(−1) = 3, so s = (x + y)/3 and t = (2y − x)/3.
        </p>
        <p>
          D = 0 happens exactly when u and v lie on one line through the origin. Then every combination stays on that line.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "From one point to another",
      problem: <p>Which vector takes you from A = (1, 2) to B = (4, 6), and how long is it?</p>,
      solution: (
        <p>
          End minus start: B − A = (4 − 1, 6 − 2) = (3, 4). Its length is √(9 + 16) = 5.
        </p>
      ),
      sandbox: { u: [3, 4], showV: false, showComponents: true, showSum: false, showScaled: false, showCombo: false, showSpan: false },
    },
    {
      title: "Keep the direction, make the length 1",
      problem: <p>Find the unit vector that points the same way as (3, 4).</p>,
      solution: (
        <p>
          Divide by the length: (3, 4)/5 = (3/5, 4/5). Check: 9/25 + 16/25 = 1. This works for every vector except (0, 0).
        </p>
      ),
      sandbox: { u: [3, 4], c: 0.2, showV: false, showScaled: true, showComponents: false, showSum: false, showCombo: false, showSpan: false },
    },
    {
      title: "Part of the way between two points",
      problem: <p>Which point is a quarter of the way from A = (4, 1) to B = (0, 3)?</p>,
      solution: (
        <p>
          Start at A and go a quarter of B − A: A + (1/4)(B − A) = (3/4)A + (1/4)B. That is (3, 3/4 + 3/4) = (3, 3/2). In
          general, the point a fraction r of the way is (1 − r)A + rB.
        </p>
      ),
      sandbox: { u: [4, 1], v: [0, 3], s: 0.75, t: 0.25, target: [3, 1.5], showCombo: true, showComponents: false, showSum: false, showScaled: false, showSpan: false },
    },
  ],

  pitfalls: [
    {
      mistake: <>Adding the lengths: |u + v| = |u| + |v|.</>,
      fix: <>That holds only when the arrows point the same way or one of them is zero. For (3, 0) and (0, 4) the sum is 5 long, not 7.</>,
    },
    {
      mistake: <>Thinking an arrow drawn somewhere else is a different vector.</>,
      fix: <>Sliding an arrow without turning or stretching it changes nothing.</>,
    },
    {
      mistake: <>Assuming two vectors always reach the whole plane.</>,
      fix: <>(2, 1) and (1, 0.5) lie on one line, so their span is only that line.</>,
    },
  ],

  check: [
    {
      question: <>Which mix of (2, 1) and (−1, 1) lands on (0, 3)?</>,
      answer: <>s = (0 + 3)/3 = 1 and t = (6 − 0)/3 = 2. Check: (2, 1) + (−2, 2) = (0, 3).</>,
    },
    {
      question: <>What is the length of −2·(3, 4)?</>,
      answer: <>10. Multiplying by −2 flips the arrow and doubles its length: |c·u| = |c|·|u|.</>,
    },
    {
      question: <>Two vectors have lengths 3 and 4. Can their sum have length 8?</>,
      answer: <>No. The sum is at most 3 + 4 = 7 long. It is at least 4 − 3 = 1.</>,
    },
  ],
};
