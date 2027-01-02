// Theory for the integral-as-area page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked "about" or ≈, and is checked by the T2 and C4 math scripts.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { IntegralState } from "./math";
import { limitDefinitionTex } from "./Readouts";
import { SliceAside } from "./SliceAside";

const link = "underline underline-offset-4";

export const theory: ConceptTheory<IntegralState> = {
  answer: (
    <p>
      Exactly <strong>one third</strong>. The area under x² from 0 to 2 is 8/3, and the box is 2 × 4 = 8, so the region
      fills (8/3)/8 = 1/3 of it.
    </p>
  ),

  definition: (
    <>
      <p>
        Let f be continuous on [a, b]. Cut [a, b] into n equal pieces of width Δx = (b − a)/n, pick any point xᵢ* in the
        i-th piece, and add up the rectangles. The <em>definite integral</em> is the limit of these sums:
      </p>
      <Formula display tex={limitDefinitionTex} />
      <p>
        For a continuous f this limit exists, and it is the same whichever sample points you pick (left ends, right ends,
        midpoints or any others). Rectangles below the x-axis have negative height, so the integral is the{" "}
        <em>signed</em> area: area above the axis minus area below it.
      </p>
      <p>
        <strong>Properties</strong> (f and g continuous, k a constant): ∫(f + g) = ∫f + ∫g and ∫kf = k∫f over the same
        interval; splitting an interval adds up, <Formula tex="\int_a^b f + \int_b^c f = \int_a^c f" />; and swapping the
        bounds flips the sign, <Formula tex="\int_b^a f = -\int_a^b f" />, so <Formula tex="\int_a^a f = 0" />.
      </p>
      <p>
        <strong>Area between two curves.</strong> If g(x) ≤ f(x) for every x in [a, b], the area between their graphs is{" "}
        <Formula tex="\int_a^b \big(f(x) - g(x)\big)\,dx" />.
      </p>
      <p>
        <strong>The average of f.</strong> Level the region: make it a flat rectangle on the same base, with the same signed area. Its height is the average
        value of f on [a, b]:
      </p>
      <Formula display tex={(c) => `${c("slope", "\\text{average}")} = \\frac{1}{b-a}${c("area", "\\int_a^b")} ${c("output", "f(x)")}\\,${c("input", "dx")}`} />
      <p>For x² on [0, 2] that is (8/3)/2 = 4/3.</p>
      <p>
        <strong>Mirror images.</strong> On an interval from −a to a, an odd function, f(−x) = −f(x), has the integral 0: the two halves cancel. An even one,
        f(−x) = f(x), has twice the integral from 0 to a.
      </p>
      <p>
        <strong>Speed and distance.</strong> In a graph of speed against time, a thin strip is speed × a little time: a little distance. So the area under
        the speed is the distance covered.
      </p>
    </>
  ),

  why: {
    title: "Why the area under x² from 0 to 2 is 8/3",
    collapsed: true,
    body: (
      <>
        <p>
          Use right ends: with n pieces, Δx = 2/n and xᵢ* = 2i/n for i = 1, …, n. The right sum is
        </p>
        <Formula
          display
          tex="R_n = \sum_{i=1}^{n} \left(\frac{2i}{n}\right)^2 \frac{2}{n} = \frac{8}{n^3}\sum_{i=1}^{n} i^2."
        />
        <p>
          The sum of the first n squares is n(n + 1)(2n + 1)/6. Why that is so is told in Going deeper on{" "}
          <Link href="/concepts/sequences-and-sums" className={link}>
            sequences and sums
          </Link>
          . So
        </p>
        <Formula
          display
          tex="\begin{aligned} R_n &= \frac{8}{n^3}\cdot\frac{n(n+1)(2n+1)}{6} \\[4pt] &= \frac{4}{3}\left(1 + \frac{1}{n}\right)\left(2 + \frac{1}{n}\right). \end{aligned}"
        />
        <p>
          At n = 4 this is (4/3)(1.25)(2.25) = 3.75, the story&rsquo;s right sum. As n → ∞, 1/n → 0, so R_n → (4/3) · 1 · 2
          = 8/3. The left sum drops the last rectangle (height 4) and adds the first (height 0), so L_n = R_n − 8/n, which
          also tends to 8/3. The same steps with 1 in place of 2 give ∫₀¹ x² dx = 1/3.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "Check against a triangle",
      problem: (
        <p>
          Find <Formula tex="\int_0^3 2x\,dx" />.
        </p>
      ),
      solution: (
        <p>
          The region under y = 2x from 0 to 3 is a triangle with base 3 and height 2 · 3 = 6, so the integral is ½ · 3 · 6 =
          9, the same number the rectangle sums close in on.
        </p>
      ),
    },
    {
      title: "Positive and negative parts",
      problem: (
        <p>
          Find <Formula tex="\int_0^2 (x^2 - 1)\,dx" />, and the total area between the curve and the axis.
        </p>
      ),
      solution: (
        <p>
          By the properties, ∫₀² x² dx − ∫₀² 1 dx = 8/3 − 2 = 2/3. Split at 1: ∫₀¹ (x² − 1) dx = 1/3 − 1 = −2/3 (below the
          axis) and ∫₁² (x² − 1) dx = 2/3 − (−2/3) = 4/3. The signed area is 2/3, but the total area, counting both parts
          as positive, is 2/3 + 4/3 = 2.
        </p>
      ),
      sandbox: { fn: "squareMinusOne", a: 0, b: 2, n: 16, rule: "mid", showRects: true, showExact: true, showBox: false },
    },
    {
      title: "Between two curves",
      problem: <p>Find the area between y = x − 1 and y = x² − 1 for x from 0 to 1. Both lie below the axis there.</p>,
      solution: (
        <p>
          Only the gap counts, not the axis. On [0, 1], x² ≤ x, so the line is on top, and the gap is (x − 1) − (x² − 1) = x − x². The area is ∫₀¹ x dx − ∫₀¹ x²
          dx: a triangle, 1/2, minus 1/3 (from the proof above). That is 1/6.
        </p>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>Reading the integral as the total area.</>,
      fix: (
        <>
          It is signed area: parts below the axis subtract. For total area, integrate each part separately and add their
          sizes, as in example 2.
        </>
      ),
    },
    {
      mistake: <>Taking Δx = 1/n.</>,
      fix: <>The pieces split [a, b], so Δx = (b − a)/n. On [0, 2] with n = 4 that is 0.5, not 0.25.</>,
    },
    {
      mistake: <>Treating a sum with many rectangles as the exact integral.</>,
      fix: (
        <>
          It is an approximation. For x² on [0, 2], the midpoint sum with n = 200 is still 1/60000 below 8/3 (in general it
          is 2/(3n²) short). The integral is the limit.
        </>
      ),
    },
    {
      mistake: <>Forgetting that the order of the bounds matters.</>,
      fix: <>Integrating from right to left flips the sign: ∫ from 2 to 0 of x² dx = −8/3.</>,
    },
  ],

  check: [
    {
      question: <>What is the left sum for x² on [0, 2] with n = 2?</>,
      answer: <>Δx = 1 and the heights are f(0) = 0 and f(1) = 1, so the sum is 0 · 1 + 1 · 1 = 1.</>,
    },
    {
      question: (
        <>
          Using the answer to the question, what is <Formula tex="\int_0^2 (x^2 + 1)\,dx" />?
        </>
      ),
      answer: <>8/3 + 2 = 14/3: adding 1 to f adds a 2-by-1 rectangle of area 2.</>,
    },
    {
      question: (
        <>
          What is <Formula tex="\int_0^1 x^2\,dx" />, and what fraction of the 1-by-1 box around it is that?
        </>
      ),
      answer: <>1/3, one third of the box again. From 0 to any b &gt; 0 the area under x² is b³/3, a third of the b-by-b² box.</>,
    },
  ],

  deeper: {
    methods: [
      {
        title: "Simpson’s rule: let the errors cancel",
        body: (
          <>
            <p>
              Where a curve bends up, trapezoids are too big and midpoint rectangles too small. And the trapezoids are off by about twice as much. So mix them, two
              parts midpoint and one part trapezoid:
            </p>
            <Formula display tex="S = \frac{2M + T}{3}" />
            <p>
              For x² on [0, 2] with 4 strips, M = 2.625 and T = (1.75 + 3.75)/2 = 2.75. So S = (5.25 + 2.75)/3 = 8/3, with no error at all. For every polynomial
              up to x³ this rule is exact. For other smooth functions it is usually far better than M or T, at almost no extra work.
            </p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: <>What is the average of x² on [0, 3]?</>,
        answer: <>The area is 3³/3 = 9 and the width is 3, so the average is 3. The curve itself has that height at x = √3 ≈ 1.732, not in the middle.</>,
      },
      {
        question: (
          <>
            Find <Formula tex="\int_{-3}^{3} (x^5 \cos x + 2)\,dx" /> without an antiderivative.
          </>
        ),
        answer: <>x⁵ is odd and cos x is even, so their product is odd, and its two halves cancel. What is left is a 6-by-2 rectangle: 12.</>,
      },
      {
        question: <>f rises all the way from 1 to 7 on an interval of length 5. How many strips make sure that the left sum is within 0.1 of the integral?</>,
        answer: (
          <>
            The integral lies between the left and the right sum. These are one column apart, (5/n) · (7 − 1) = 30/n. So n = 300 is enough, whatever f looks
            like in between.
          </>
        ),
      },
      {
        question: <>A cyclist starts from rest. The speedometer shows 0, 3, 5, 6 and 6 meters per second, read every 10 seconds. About how far is the ride?</>,
        answer: (
          <>
            The distance is the area under the speed. With trapezoids: 10 · (0/2 + 3 + 5 + 6 + 6/2) = 170, so about 170 m. It is an estimate, since we don&rsquo;t
            know the speed between the readings.
          </>
        ),
      },
      {
        question: <>f has the average 4 on [0, 3] and the average 7 on [3, 9]. What is its average on [0, 9]?</>,
        answer: <>Not 5.5: the second stretch is twice as long. Add the areas, 3 · 4 + 6 · 7 = 54, and divide by the width 9. The average is 6.</>,
      },
    ],
    aside: {
      title: "Every slice of a parabola is 4/3 of a triangle",
      body: (
        <>
          <p>
            Cut a slice off a parabola with a straight line. Put a triangle into the slice, with its third corner halfway between the two ends, measured along
            the x-axis. Then the slice is always exactly 4/3 as big as the triangle. Drag the ends and try it.
          </p>
          <SliceAside />
          <p>
            Archimedes proved this more than 2,000 years ago, without any calculus. With an integral it takes one line. Between x = p and x = q the cut lies (x
            − p)(q − x) above the curve y = x², and that gap has the area (q − p)³/6. The triangle has (q − p)³/8. The{" "}
            <Link href="/concepts/fundamental-theorem" className={link}>
              next page
            </Link>{" "}
            shows how to get such areas without adding up strips.
          </p>
        </>
      ),
    },
  },
};
