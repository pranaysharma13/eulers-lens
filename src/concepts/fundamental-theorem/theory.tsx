// Theory for the fundamental-theorem page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked "about" or ≈, and is checked by the T2 and C4 math scripts.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { FtcState } from "./math";
import { PiPicture } from "./PiPicture";
import { part1Tex, part2Tex } from "./Readouts";

const link = "underline underline-offset-4";
const VIEW = { showStrip: false, showTangent: true, showTrace: false, showStack: false, C: 0, dx: 0.25 } as const;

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
      <p>
        <strong>Net change.</strong> Read Part 2 from right to left: add up a rate, and you get the total change. Liters per minute, added up over minutes, give
        liters. Where the rate is negative, the change runs backward, so the integral is what came in minus what went out.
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
          0 on an interval is constant; this follows from{" "}
          <Link href="/concepts/mean-value-theorem" className={link}>
            the mean value theorem
          </Link>
          .) Then F(b) − F(a) = (A(b) + C) − (A(a) +
          C) = A(b) − A(a) = ∫ₐᵇ f(t) dt − 0.
        </p>
        <p>
          Part 2 has a small brother without any limits: a sum of differences{" "}
          <Link href="/concepts/sequences-and-sums" className={link}>
            collapses
          </Link>{" "}
          to last minus first. Small changes add up to the total change.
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
      title: "A tap, opened slowly",
      problem: <p>After t minutes, 2t liters per minute run out of a tap. How much runs out in the first 5 minutes?</p>,
      solution: (
        <p>
          The flow is a rate, so add it up: <Formula tex="\int_0^5 2t\,dt" />. An antiderivative of 2t is t². That gives 5² − 0² = 25 liters. Check: the flow
          rises evenly from 0 to 10, so on average it is 5 liters per minute, for 5 minutes.
        </p>
      ),
    },
    {
      title: "Where the “one third” comes from",
      problem: (
        <p>
          Find <Formula tex="\int_0^1 x^n\,dx" /> for n = 1, 2, 3, …
        </p>
      ),
      solution: (
        <p>
          The slope of xⁿ⁺¹ is (n + 1)xⁿ. So F(x) = xⁿ⁺¹/(n + 1) has the slope xⁿ, and the area is F(1) − F(0) = 1/(n + 1). The line y = x fills one half of the
          1-by-1 box, x² one third, x³ one quarter. The higher the power, the longer the curve stays near 0.
        </p>
      ),
      sandbox: { fn: "square", a: 0, x: 1, ...VIEW },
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
      mistake: <>Subtracting an F that jumps.</>,
      fix: (
        <>
          An hour hand turns 30° per hour. From 11 o&rsquo;clock to 1 o&rsquo;clock its angle, measured from 12, goes from 330° to 30°. Subtracting gives −300°, but it turned 60°. The
          reading has the right slope everywhere except at 12, where it jumps back by 360°. F must have the slope f on the whole interval, without a break.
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

  deeper: {
    methods: [
      {
        title: "Draw F from the graph of f",
        body: (
          <>
            <p>You don&rsquo;t need a formula to sketch an antiderivative. Read the height of f as the slope of F:</p>
            <ol className="list-decimal space-y-1 pl-5">
              <li>Start anywhere. The starting height is your choice of C.</li>
              <li>Where f is above the axis, F climbs. Where f is below, F falls. The farther f is from the axis, the steeper F is.</li>
              <li>Where f crosses the axis, F is flat for a moment: a peak if f goes from + to −, a dip if it goes from − to +.</li>
              <li>Where f rises, F bends up. Where f falls, F bends down.</li>
              <li>To get the heights right, use areas: F rises by exactly the signed area that f sweeps.</li>
            </ol>
          </>
        ),
      },
    ],
    practice: [
      {
        question: (
          <>
            Let <Formula tex="G(x) = \int_0^x \sqrt{1 + t^3}\,dt" /> for x ≥ 0. What is G′(2)?
          </>
        ),
        answer: (
          <>
            √(1 + t³) has no antiderivative in terms of the usual functions, so there is no such formula for G. Part 1 doesn&rsquo;t need one: G′(x) = √(1 + x³), so G′(2) = √9 = 3.
          </>
        ),
      },
      {
        question: (
          <>
            How fast does <Formula tex="H(x) = \int_0^{x^2} e^{-t^2}\,dt" /> grow?
          </>
        ),
        answer: (
          <>
            <p>The end of the area is at u = x². At the end u the area grows at e^(−u²) for each unit of u, and u itself moves at 2x. By the chain rule the two rates multiply:</p>
            <Formula display tex="H'(x) = 2x\,e^{-x^4}" />
          </>
        ),
      },
      {
        question: <>A window from x to x + 1 slides to the right along f(t) = t². How fast does the area in the window grow?</>,
        answer: <>On the right, area comes in at the rate (x + 1)². On the left, area drops out at the rate x². The difference is 2x + 1. (For x &lt; −1/2 it is negative: the area shrinks.)</>,
      },
      {
        question: <>A tank gets 6 liters per minute. Water also leaks out, t liters per minute after t minutes. The tank holds plenty at the start. How much more or less is in it after 10 minutes, and when is the most in it?</>,
        answer: (
          <>
            The net rate is 6 − t, and 6t − t²/2 has that slope. After 10 minutes the change is 60 − 50 = 10 liters more. The rate switches from + to − at t = 6, so that is when
            the tank is fullest, with 36 − 18 = 18 liters more than at the start.
          </>
        ),
      },
      {
        question: <>Snow falls at 2 cm an hour for 3 hours. Then it stops for 2 hours. Then the snow melts at 0.5 cm an hour for 4 hours. Draw the change in depth.</>,
        answer: (
          <>
            A straight climb to +6 cm, a level stretch, then a straight way down to 6 − 0.5 · 4 = +4 cm. The rate jumps, so the depth has corners. But the depth itself
            never jumps: an area can&rsquo;t grow all at once. At the corners the depth has no slope, because there the rate isn&rsquo;t continuous.
          </>
        ),
      },
    ],
    aside: {
      title: "An area that proves π is less than 22/7",
      body: (
        <>
          <p>Here is a curve that is above the axis everywhere between 0 and 1:</p>
          <Formula display tex="f(x) = \frac{x^4(1-x)^4}{1+x^2}" />
          <PiPicture />
          <p>
            Divide, and it turns into <Formula tex="x^6 - 4x^5 + 5x^4 - 4x^2 + 4 - \frac{4}{1+x^2}" />. Each piece has an antiderivative. The last one is 4 times the angle whose tangent is x, and at x = 1
            that gives π. All together:
          </p>
          <Formula display tex="\int_0^1 f(x)\,dx = \frac{22}{7} - \pi" />
          <p>
            The curve is above the axis, so this area is positive, and π must be less than 22/7. It also shows how close the two are. The factor x(1 − x) is at most 1/4, so the curve is never
            higher than (1/4)⁴ = 1/256. So the area is less than 1/256, and π is more than 22/7 − 1/256 ≈ 3.1389.
          </p>
        </>
      ),
    },
  },
};
