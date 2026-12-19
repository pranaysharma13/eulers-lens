// Theory for the integral-as-area page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is checked by the T2 math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { IntegralState } from "./math";
import { limitDefinitionTex } from "./Readouts";

export const theory: ConceptTheory<IntegralState> = {
  answer: (
    <p>
      Exactly <strong>one third</strong>. The area under x² from 0 to 2 is 8/3, and the box is 2 × 4 = 8, so the region
      fills (8/3)/8 = 1/3 of it. Left sums (too small) and right sums (too big) both close in on 8/3 as the rectangles get
      thinner.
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
          The sum of the first n squares is n(n + 1)(2n + 1)/6 (a standard formula, provable by induction). So
        </p>
        <Formula
          display
          tex="R_n = \frac{8}{n^3}\cdot\frac{n(n+1)(2n+1)}{6} = \frac{4}{3}\left(1 + \frac{1}{n}\right)\left(2 + \frac{1}{n}\right)."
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
          9. Rectangle sums close in on the same 9, as they must: the integral agrees with geometry whenever geometry
          applies.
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
      problem: <p>Find the area between y = x and y = x² for x from 0 to 1.</p>,
      solution: (
        <p>
          On [0, 1], x² ≤ x, so the area is ∫₀¹ (x − x²) dx = ∫₀¹ x dx − ∫₀¹ x² dx. The first is a triangle, ½ · 1 · 1 = 1/2;
          the second is 1/3 (from the proof above). The area is 1/2 − 1/3 = 1/6.
        </p>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>Reading the integral as the total area.</>,
      fix: (
        <>
          It is signed area: parts below the axis subtract. ∫₀² (x² − 1) dx = 2/3, but the total area is 2. For total area,
          integrate each part separately and add their sizes.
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
      answer: <>1/3, which is one third of the box again. Under y = x² from 0 to any b &gt; 0, the area is b³/3, always one third of the b-by-b² box.</>,
    },
  ],
};
