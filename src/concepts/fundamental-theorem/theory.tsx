// Theory for the fundamental-theorem page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is checked by the T2 math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { FtcState } from "./math";
import { part1Tex, part2Tex } from "./Readouts";

const VIEW = { showStrip: false, showTangent: true, showTrace: false, dx: 0.25 } as const;

export const theory: ConceptTheory<FtcState> = {
  answer: (
    <p>
      Exactly <strong>2.25 square units per unit of x</strong>, the curve&rsquo;s height at 1.5. The area swept from 0 to x
      is A(x) = x³/3, so A′(1.5) = 1.5² = 2.25. The fundamental theorem says this always happens: the swept area grows at
      the rate f(x).
    </p>
  ),

  definition: (
    <>
      <p>
        Let f be continuous on [a, b], and let A(x) = ∫ₐˣ f(t) dt be the area swept from a up to x.
      </p>
      <p>
        <strong>Part 1.</strong> A is differentiable, and its derivative is f:
      </p>
      <Formula display tex={part1Tex} />
      <p>for every x in (a, b) (and one-sided at the ends).</p>
      <p>
        <strong>Part 2.</strong> If F is any function with F′ = f on [a, b] (an <em>antiderivative</em> of f), then
      </p>
      <Formula display tex={part2Tex} />
      <p>
        So integrals, defined as limits of rectangle sums, can be computed by undoing derivatives. Both parts need f to be
        continuous on the whole interval.
      </p>
    </>
  ),

  why: {
    title: "Why A′(x) = f(x), and why Part 2 follows",
    collapsed: true,
    body: (
      <>
        <p>
          Take h &gt; 0. Then A(x + h) − A(x) = ∫ₓ^(x+h) f(t) dt, the area of the strip. Let m and M be the smallest and
          largest values of f on [x, x + h]. They exist because f is continuous (the extreme value theorem). The strip lies
          between a rectangle of height m and one of height M, both of width h:
        </p>
        <Formula display tex="\begin{gathered} m\,h \;\le\; A(x+h) - A(x) \;\le\; M\,h, \\[4pt] \text{so}\quad m \;\le\; \frac{A(x+h) - A(x)}{h} \;\le\; M. \end{gathered}" />
        <p>
          As h → 0⁺, the interval [x, x + h] shrinks to x, so by continuity both m and M head to f(x), and the quotient is
          squeezed to f(x). The case h &lt; 0 works the same way. So A′(x) = f(x).
        </p>
        <p>
          For Part 2: F − A has derivative f − f = 0 on the interval, so it is a constant C. (A function whose derivative is
          0 on an interval is constant; this follows from the mean value theorem.) Then F(b) − F(a) = (A(b) + C) − (A(a) +
          C) = A(b) − A(a) = ∫ₐᵇ f(t) dt − 0.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "One arch of the sine curve",
      problem: (
        <p>
          Find <Formula tex="\int_0^{\pi} \sin x\,dx" />.
        </p>
      ),
      solution: (
        <p>
          An antiderivative of sin x is F(x) = −cos x. So the area is F(π) − F(0) = −cos π − (−cos 0) = 1 + 1 = 2.
        </p>
      ),
      sandbox: { fn: "sin", a: 0, x: Math.PI, ...VIEW },
    },
    {
      title: "Under eˣ",
      problem: (
        <p>
          Find <Formula tex="\int_0^1 e^x\,dx" />.
        </p>
      ),
      solution: <p>eˣ is its own derivative, so F(x) = eˣ works: F(1) − F(0) = e − 1 ≈ 1.718.</p>,
      sandbox: { fn: "exp", a: 0, x: 1, ...VIEW },
    },
    {
      title: "A derivative with no formula for the area",
      problem: (
        <p>
          Let <Formula tex="G(x) = \int_0^x \sqrt{1 + t^3}\,dt" /> for x ≥ 0. What is G′(2)?
        </p>
      ),
      solution: (
        <p>
          √(1 + t³) has no antiderivative in terms of the usual functions, so Part 2 can&rsquo;t give G(x) as a formula.
          Part 1 still applies, because the integrand is continuous for t ≥ −1: G′(x) = √(1 + x³), so G′(2) = √9 = 3.
        </p>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>Using F(b) alone and forgetting F(a).</>,
      fix: <>∫₁² x² dx = F(2) − F(1) = 8/3 − 1/3 = 7/3, not 8/3. Only when F(a) = 0 can you skip it.</>,
    },
    {
      mistake: <>Worrying about which antiderivative to use.</>,
      fix: (
        <>
          Any one works, because the constant cancels: with F(x) = x³/3 + 5, (8/3 + 5) − (1/3 + 5) = 7/3 again.
        </>
      ),
    },
    {
      mistake: <>Applying the theorem across a break.</>,
      fix: (
        <>
          &ldquo;∫ from −1 to 1 of 1/x² dx = [−1/x] = −1 − 1 = −2&rdquo; gives a negative area for a function that is
          never negative. The theorem needs f continuous on [−1, 1], and 1/x² is undefined at 0. In fact the area near 0
          is unbounded, so there is no finite answer.
        </>
      ),
    },
    {
      mistake: <>Thinking A′ depends on where the sweep starts.</>,
      fix: (
        <>
          Moving the start from a to another point changes A by a constant (the area between the two starts), so A′(x) =
          f(x) whatever a is.
        </>
      ),
    },
  ],

  check: [
    {
      question: <>If A(x) = ∫₀ˣ t² dt, what is A′(2)?</>,
      answer: <>By Part 1, A′(x) = x², so A′(2) = 4.</>,
    },
    {
      question: (
        <>
          What is <Formula tex="\int_1^3 2x\,dx" />?
        </>
      ),
      answer: <>F(x) = x² is an antiderivative, so 3² − 1² = 9 − 1 = 8.</>,
    },
    {
      question: <>A(x) = ∫₀ˣ (t² − 1) dt. Where on [0, 2] is A smallest, and what is its value there?</>,
      answer: (
        <>
          A′(x) = x² − 1 is negative before 1 and positive after, so A is smallest at x = 1, where A(1) = 1/3 − 1 = −2/3.
        </>
      ),
    },
  ],
};
