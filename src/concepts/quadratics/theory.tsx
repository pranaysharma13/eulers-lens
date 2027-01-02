// Theory for the quadratics page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 3b math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import { DishPicture } from "./DishPicture";
import type { QuadState } from "./math";

const link = "underline underline-offset-4";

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
      <p>
        With two roots, f(x) has the sign of a <strong>outside</strong> them and the opposite sign <strong>between</strong> them. That solves{" "}
        <Link href="/concepts/inequalities" className={link}>
          inequalities
        </Link>{" "}
        like 2x² − 10x + 8 &lt; 0.
      </p>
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
      title: "Vertex and roots of 2x² − 10x + 8",
      problem: <p>Find the vertex and the roots of f(x) = 2x² − 10x + 8.</p>,
      solution: (
        <p>
          h = −b/(2a) = 10/4 = 2.5 and k = f(2.5) = 12.5 − 25 + 8 = −4.5, so the vertex is (2.5, −4.5) and f(x) = 2(x − 2.5)² − 4.5. Then D = 100 − 64 = 36 = −4 · 2 · (−4.5). The roots are (10 ± 6)/4, so x = 1
          and x = 4. Between them f is negative.
        </p>
      ),
      sandbox: { a: 2, h: 2.5, k: -4.5, ...SHOW },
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

  deeper: {
    methods: [
      {
        title: "Work with the roots directly",
        body: (
          <>
            <p>If f has the roots r and s, it can be written as a product. Multiply it out and compare with ax² + bx + c:</p>
            <Formula display tex="a(x - r)(x - s) = ax^2 - a(r + s)x + ars" />
            <p>So you know the sum and the product of the roots without solving anything:</p>
            <Formula display tex="r + s = -\frac{b}{a}, \qquad rs = \frac{c}{a}" />
            <p>
              This is a quick check. For 2x² − 10x + 8 the sum must be 5 and the product 4, and 1 and 4 fit. It also works the other way, to build a parabola. Which one has the roots −1 and 5 and goes through (0, 10)?
              Start with a(x + 1)(x − 5). At x = 0 that is −5a, so a = −2. Multiplied out it is −2x² + 8x + 10.
            </p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: (
          <>
            Over a bad phone line you read out an equation x² + bx + c = 0. One friend mishears only b and finds the roots 1 and 15. Another mishears only c and finds −1 and 9. What are the right roots?
          </>
        ),
        answer: (
          <p>
            3 and 5. The first friend has the right c, so the product is 1 · 15 = 15. The second has the right b, so the sum is −1 + 9 = 8. The equation was x² − 8x + 15 = 0, and 3 and 5 have this sum and this
            product.
          </p>
        ),
      },
      {
        question: <>You lay a rope of 28 m on the ground as a rectangle. What is the largest area you can enclose?</>,
        answer: (
          <p>
            49 m², with a square of 7 m by 7 m. Two sides next to each other make 14 m. If one is x, the area is x(14 − x). This parabola opens down and is 0 at x = 0 and x = 14. Its highest point lies halfway between
            them, at 7. No formula needed.
          </p>
        ),
      },
      {
        question: <>A parabola opens up, its lowest point is to the right of the y-axis, and it crosses the y-axis below 0. What are the signs of a, b and c, and how many roots are there?</>,
        answer: (
          <p>
            a &gt; 0, because it opens up. The lowest point is at −b/(2a) &gt; 0, so b &lt; 0. At x = 0 the height is c, so c &lt; 0. And there are two roots: the graph is below the axis somewhere and opens up. D = b² − 4ac
            says the same, because −4ac is positive.
          </p>
        ),
      },
      {
        question: <>A ball is thrown up and is about 20t − 5t² meters high after t seconds. When is it 15 m high, and why are there two answers?</>,
        answer: (
          <p>
            20t − 5t² = 15 becomes t² − 4t + 3 = 0, so (t − 1)(t − 3) = 0. It is 15 m high after 1 second on its way up, and after 3 seconds on its way down. In between, at 2 seconds, it is highest: 20 m.
          </p>
        ),
      },
    ],
    aside: {
      title: "Why a dish is a parabola",
      body: (
        <>
          <p>
            A satellite dish catches weak signals that come straight down and sends them all to one point. Cut through the middle of a dish and you see a parabola, here y = x²/4, with the receiver at (0, 1). For the
            signals to add up, they must also arrive at the same moment. Do they, although some hit the edge and some the middle?
          </p>
          <DishPicture />
          <p>
            Take a ray that hits the dish at (x, y). Its distance from there to (0, 1) is the root of x² + (y − 1)². Now x² is 4y on this curve, and 4y + (y − 1)² = (y + 1)². So the distance is exactly y + 1. A ray that
            starts at the height H falls H − y and then travels y + 1. In total that is H + 1, whatever x is. Every ray has the same way to go.
          </p>
        </>
      ),
    },
  },
};
