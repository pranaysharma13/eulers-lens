// Theory for the quadratics page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 3b math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { QuadState } from "./math";

const SHOW = { showRoots: true, showAxis: true, showStandard: true, showFormula: true, showPair: false } as const;

export const theory: ConceptTheory<QuadState> = {
  answer: (
    <p>
      Yes. Write the parabola as y = a(x − h)² + k, so the vertex is (h, k) and the sign of a says which way it opens. If
      it opens up (a &gt; 0) with the vertex below the axis (k &lt; 0), or opens down with the vertex above, it crosses the
      x-axis <strong>twice</strong>. A vertex on the axis (k = 0) gives exactly <strong>one</strong> touching point. In
      every other case it never meets the axis. In one line: the discriminant is D = −4ak, and its sign decides.
    </p>
  ),

  definition: (
    <>
      <p>
        A <em>quadratic function</em> is f(x) = ax² + bx + c with real numbers a, b, c and a ≠ 0. Its graph is a parabola.
        Every quadratic can also be written in <em>vertex form</em>
      </p>
      <Formula display tex={(c) => `f(x) = ${c("slope", "a")}(x - ${c("input", "h")})^2 + ${c("output", "k")}`} />
      <p>
        where (h, k) is the vertex, x = h is the axis of symmetry, b = −2ah and c = ah² + k. The <em>roots</em> are the
        real x with f(x) = 0, the places where the graph meets the x-axis. The <em>discriminant</em> is
      </p>
      <Formula display tex={(c) => `${c("limit", "D")} = b^2 - 4ac = -4${c("slope", "a")}${c("output", "k")}.`} />
      <p>There are two real roots when D &gt; 0, one when D = 0 and none when D &lt; 0.</p>
    </>
  ),

  why: {
    title: "Why the formula and D = −4ak are true",
    collapsed: true,
    body: (
      <>
        <p>Take a ≠ 0. Factor out a and complete the square:</p>
        <Formula
          display
          tex="\begin{aligned} ax^2 + bx + c &= a\left(x + \frac{b}{2a}\right)^2 + c - \frac{b^2}{4a} \\[4pt] &= a\left(x + \frac{b}{2a}\right)^2 - \frac{b^2 - 4ac}{4a}. \end{aligned}"
        />
        <p>
          This is vertex form with h = −b/(2a) and k = −D/(4a), so D = −4ak. Setting it to zero gives (x − h)² = D/(4a²).
          The left side is a square, so it is never negative, and 4a² &gt; 0. So if D &lt; 0 there is no real solution;
          if D = 0 the only one is x = h; and if D &gt; 0, x − h = ±√D/(2|a|). Because ± already covers both signs, this
          is the same as
        </p>
        <Formula display tex={(c) => `x = \\frac{-b \\pm \\sqrt{${c("limit", "D")}}}{2a}.`} />
        <p>
          Every step can be reversed, so these are exactly the real roots. The symmetry is visible in vertex form too:
          f(h + d) = ad² + k = f(h − d) for every d.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "Vertex and roots of 2x² − 8x + 6",
      problem: <p>Find the vertex and the roots of f(x) = 2x² − 8x + 6.</p>,
      solution: (
        <p>
          h = −b/(2a) = 8/4 = 2 and k = f(2) = 8 − 16 + 6 = −2, so the vertex is (2, −2) and f(x) = 2(x − 2)² − 2. Then D
          = 64 − 48 = 16 = −4 · 2 · (−2). The roots are (8 ± 4)/4, so x = 1 and x = 3.
        </p>
      ),
      sandbox: { a: 2, h: 2, k: -2, ...SHOW },
    },
    {
      title: "A parabola that misses the axis: x² + 2x + 5",
      problem: <p>Does y = x² + 2x + 5 cross the x-axis?</p>,
      solution: (
        <p>
          D = 4 − 20 = −16 &lt; 0, so there are no real roots. In vertex form it is (x + 1)² + 4: it opens up and its lowest
          point, (−1, 4), is already above the axis.
        </p>
      ),
      sandbox: { a: 1, h: -1, k: 4, ...SHOW },
    },
    {
      title: "Roots that are not whole numbers: x² − 2x − 1",
      problem: <p>Solve x² − 2x − 1 = 0.</p>,
      solution: (
        <p>
          Completing the square gives (x − 1)² − 2 = 0, so (x − 1)² = 2 and x = 1 ± √2. These are exact. As decimals they
          are x ≈ 2.414 and x ≈ −0.4142. The formula agrees: (2 ± √8)/2 = (2 ± 2√2)/2 = 1 ± √2.
        </p>
      ),
      sandbox: { a: 1, h: 1, k: -2, ...SHOW },
    },
  ],

  pitfalls: [
    {
      mistake: <>Reading y = (x − 3)² as &ldquo;moved 3 to the left&rdquo;.</>,
      fix: <>It moves 3 to the right: x − 3 is zero at x = 3, so the vertex is at x = 3. (x + 3)² moves it left.</>,
    },
    {
      mistake: <>Saying an equation with D &lt; 0 has no solutions at all.</>,
      fix: (
        <>
          It has no <em>real</em> solutions, so the graph misses the x-axis. It does have two complex ones (a later
          topic).
        </>
      ),
    },
    {
      mistake: <>Using the quadratic formula when a = 0.</>,
      fix: <>With a = 0, bx + c is a line, not a parabola, and the formula would divide by 0.</>,
    },
    {
      mistake: <>Solving x² = 3x by dividing both sides by x.</>,
      fix: <>That loses the root x = 0. Write x² − 3x = 0, so x(x − 3) = 0, and both x = 0 and x = 3 are roots.</>,
    },
  ],

  check: [
    {
      question: <>What is the vertex of y = 3(x + 1)² − 2, and how many times does it cross the x-axis?</>,
      answer: <>The vertex is (−1, −2). It opens up (a = 3 &gt; 0) from below the axis, so it crosses twice.</>,
    },
    {
      question: <>Find the roots of y = (x − 4)² − 9 without the formula.</>,
      answer: <>(x − 4)² = 9 gives x − 4 = ±3, so x = 1 and x = 7.</>,
    },
    {
      question: <>Is the discriminant of y = −2(x − 1)² − 3 positive, zero or negative?</>,
      answer: (
        <>Negative: D = −4ak = −4 · (−2) · (−3) = −24. It opens down from a vertex below the axis, so it never meets it.</>
      ),
    },
  ],
};
