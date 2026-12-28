// Theory for the summits, valleys and passes page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 6a math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { CriticalState } from "./math";

const PLAIN = { cut: "none", hide: false, plane: false, bend: false, test: true, lake: false } as const;

export const theory: ConceptTheory<CriticalState> = {
  answer: (
    <p>
      No. The ground x² + 4xy + y² has a flat spot at (0, 0) and rises along both axes, but along y = −x its height is <strong>−2x²</strong>. The flat spot is a pass. Here D = 2 · 2 − 4² = −12, which is below 0.
    </p>
  ),

  definition: (
    <>
      <p>
        A <em>critical point</em> of a differentiable function f is a point where both partial derivatives are 0. It is a <em>local minimum</em> (a valley floor) if no nearby point is lower, and a <em>local maximum</em> (a summit) if no nearby point is higher. If there are both higher and lower points as close as you like, it is a <em>saddle point</em> (a pass).
      </p>
      <p>
        Suppose the second partial derivatives are continuous near a critical point. Take their values there and compute
      </p>
      <Formula display tex={(c) => `D = ${c("basisI", "f_{xx}")}\\,${c("basisJ", "f_{yy}")} - f_{xy}^2`} />
      <ul className="list-disc space-y-1 pl-5">
        <li>
          D &gt; 0 and <Formula tex={(c) => `${c("basisI", "f_{xx}")} > 0`} />: a local minimum.
        </li>
        <li>
          D &gt; 0 and <Formula tex={(c) => `${c("basisI", "f_{xx}")} < 0`} />: a local maximum.
        </li>
        <li>D &lt; 0: a saddle point.</li>
        <li>D = 0: the test says nothing. Anything can happen.</li>
      </ul>
    </>
  ),

  why: {
    title: "Why D decides, for ax² + bxy + cy²",
    collapsed: true,
    body: (
      <>
        <p>
          For f = ax² + bxy + cy² the second derivatives are 2a, 2c and b, so D = 4ac − b². If a isn&rsquo;t 0, complete the square in x:
        </p>
        <Formula display tex="f = a\left(x + \tfrac{b}{2a}\,y\right)^2 + \tfrac{D}{4a}\,y^2" />
        <p>
          <strong>D &gt; 0.</strong> Both squares have factors with the sign of a. So f has that sign everywhere except at (0, 0), where it is 0. That is a valley for a &gt; 0 and a summit for a &lt; 0.
        </p>
        <p>
          <strong>D &lt; 0.</strong> The two factors have opposite signs. On the x-axis only the first square counts, and on the line x = −(b/2a)y only the second. So f goes up along one line and down along the other: a pass.
        </p>
        <p>
          <strong>If a = 0,</strong> then D = −b². For b ≠ 0 that is below 0, and f = y(bx + cy) takes both signs next to (0, 0): a pass again.
        </p>
        <p>
          <strong>Other smooth functions.</strong> Near a critical point, f is its height there plus such a quadratic part plus an error that is small next to the square of the distance. If D isn&rsquo;t 0, that error is too small to change the shape. We state this step without proving it.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "A valley and a pass",
      problem: <p>Find and name the critical points of x³ − 3x + y².</p>,
      solution: (
        <p>
          3x² − 3 = 0 and 2y = 0 give (1, 0) and (−1, 0). The second derivatives are 6x, 2 and 0 (mixed), so D = 12x. At (1, 0) D = 12 and 6x = 6 &gt; 0: a valley floor, height −2. At (−1, 0) D = −12: a pass, height 2.
        </p>
      ),
      sandbox: { ...PLAIN, shape: "lake", p: [-1, 0], yaw: 0, pitch: 90 },
    },
    {
      title: "A meeting point",
      problem: <p>Three friends live at (0, 0), (6, 0) and (0, 3). At which point is the sum of the three squared distances smallest?</p>,
      solution: (
        <p>
          The sum is S = x² + y² + (x − 6)² + y² + x² + (y − 3)². The partial derivatives are 6x − 12 and 6y − 6, and both are 0 only at (2, 1). There D = 6 · 6 − 0 = 36 &gt; 0 and 6 &gt; 0, so it is a minimum. S = 3(x − 2)² + 3(y − 1)² + 30, so nothing anywhere is below 30. The point (2, 1) is the mean of the three homes.
        </p>
      ),
    },
    {
      title: "Highest and lowest on a square",
      problem: <p>What are the largest and the smallest value of x² + 4xy + y² for x and y from −1 to 1?</p>,
      solution: (
        <p>
          The only critical point is a pass, so both lie on the edge. On the side x = 1 the height is 1 + 4y + y², which grows from −2 at y = −1 to 6 at y = 1. The other sides give the same values, by symmetry. So the largest value is 6, at (1, 1) and (−1, −1), and the smallest is −2, at (1, −1) and (−1, 1).
        </p>
      ),
      sandbox: { ...PLAIN, shape: "quad", a: 1, b: 4, c: 1, p: [0, 0], yaw: 0, pitch: 90 },
    },
  ],

  pitfalls: [
    {
      mistake: <>Checking only the two axis directions.</>,
      fix: <>Positive bends along x and y are not enough. The mixed derivative can still make other directions go down, as in x² + 4xy + y².</>,
    },
    {
      mistake: <>Reading D = 0 as &ldquo;flat&rdquo; or as &ldquo;a pass&rdquo;.</>,
      fix: <>It means that this test can&rsquo;t tell. At (0, 0) both x⁴ + y⁴ and x⁴ − y⁴ have D = 0. The first has a valley there, the second a pass.</>,
    },
    {
      mistake: <>Taking a valley floor for the lowest place of all.</>,
      fix: <>The test only looks nearby. The valley of x³ − 3x + y² has its floor at −2, but at (−3, 0) the height is −27 + 9 = −18.</>,
    },
  ],

  check: [
    {
      question: <>What is (0, 0) for x² + 5xy + 4y²?</>,
      answer: <>A pass. D = 2 · 8 − 5² = −9 is below 0. In fact the ground is (x + y)(x + 4y), and it is below 0 between the two lines y = −x and y = −x/4.</>,
    },
    {
      question: <>For which b is 2x² + bxy + 2y² a valley at (0, 0)?</>,
      answer: <>D = 4 · 4 − b² has to be above 0, so −4 &lt; b &lt; 4. At b = 4 or −4 the valley gets a flat floor.</>,
    },
    {
      question: <>In which directions does x² + 4xy + y² bend the most and the least?</>,
      answer: <>The bend 2 + 4 sin 2θ is largest at 45°, where it is 6, and smallest at 135°, where it is −2. These two directions are at a right angle. They are the eigenvectors of the matrix of second derivatives, and 6 and −2 are its eigenvalues.</>,
    },
  ],
};
