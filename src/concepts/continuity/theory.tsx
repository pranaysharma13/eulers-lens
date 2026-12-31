// Theory for the continuity page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is checked by the T2 and C1 math scripts.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { ContState } from "./math";
import { continuityTex } from "./Readouts";
import { StripAside } from "./StripAside";

export const theory: ConceptTheory<ContState> = {
  answer: (
    <p>
      <strong>Yes.</strong> Model the temperature as a continuous function T of time, which is what &ldquo;it changes
      without jumps&rdquo; means. Then T(6) = 10 &lt; 17 &lt; 24 = T(12), so the intermediate value theorem guarantees a
      moment t between 6 a.m. and noon with T(t) = 17. It doesn&rsquo;t say when, or how many times.
    </p>
  ),

  definition: (
    <>
      <p>
        A function f is <em>continuous at c</em> when f(c) is defined, the limit of f at c exists, and the two are equal:
      </p>
      <Formula display tex={(c) => continuityTex(c)} />
      <p>
        <strong>From one side.</strong> f is <em>continuous from the right</em> at c when the limit from the right equals f(c),
        and from the left likewise. Rounding down to a whole number is continuous from the right at 2, because just above 2 it
        gives 2, but not from the left, where it gives 1. f is continuous on an interval when it is continuous at every point
        of it (at an end of a closed interval, only from inside).
      </p>
      <p>
        <strong>Four kinds of break.</strong> <em>Removable</em>: the limit exists, but f(c) is missing or different, and
        redefining f(c) as the limit repairs it. <em>Jump</em>: the one-sided limits exist but differ. <em>Infinite</em>:
        f grows without bound near c. <em>Endless swinging</em>: sin(π/x) swings between −1 and 1 infinitely often on the way
        to 0, so it settles nowhere. (These are the common kinds, and mixtures exist.)
      </p>
      <p>
        <strong>Building continuous functions.</strong> If f and g are continuous at c, so are f ± g, f · g, and f / g when
        g(c) ≠ 0 (by the limit laws). Polynomials, sin x, cos x, eˣ and |x| are continuous everywhere. A chain of continuous
        functions is continuous too, so a limit can pass through a continuous function g, whenever the inner limit exists:
      </p>
      <Formula display tex="\lim_{x \to c} g(f(x)) = g\left(\lim_{x \to c} f(x)\right)." />
      <p>
        For example, |f(x)| → |L| whenever f(x) → L.
      </p>
      <p>
        <strong>Intermediate value theorem.</strong> If f is continuous on [a, b] and y is any number between f(a) and f(b),
        then f(c) = y for at least one c in [a, b]. In particular, if f(a) and f(b) have opposite signs, f has a root
        strictly between a and b. Its proof needs the <em>completeness</em> of the real numbers: the number line has no
        gaps, so the shrinking intervals of the halving close in on an actual number.
      </p>
    </>
  ),

  why: {
    title: "Why a function with a derivative is continuous",
    body: (
      <>
        <p>Suppose f′(a) exists. For every h ≠ 0 we can write</p>
        <Formula display tex="f(a + h) - f(a) = \frac{f(a + h) - f(a)}{h} \cdot h." />
        <p>
          As h → 0, the fraction heads to f′(a) and h heads to 0, so by the product law the right side heads to f′(a) · 0 =
          0. That says f(a + h) → f(a): f is continuous at a.
        </p>
        <p>
          The reverse is false: |x| is continuous at 0, but its secant slopes |h|/h are −1 for h &lt; 0 and 1 for h &gt;
          0, so it has no derivative there.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "Repair a hole",
      problem: (
        <p>
          f(x) = (x² − 3x)/x for x ≠ 0. What value of f(0) makes f continuous at every real number?
        </p>
      ),
      solution: (
        <p>
          For x ≠ 0, f(x) = x − 3, a polynomial, so f is continuous there. At 0 the limit is 0 − 3 = −3. Defining f(0) = −3
          makes the value equal the limit, so f is continuous at 0 as well.
        </p>
      ),
    },
    {
      title: "Join two pieces",
      problem: (
        <p>
          f(x) = x² for x ≤ 2 and f(x) = kx for x &gt; 2. For which k is f continuous at 2?
        </p>
      ),
      solution: (
        <p>
          f(2) = 2² = 4, and the limit from the left is 4. The limit from the right is 2k. All three agree exactly when 2k =
          4, so k = 2. Away from 2 each piece is a polynomial, so with k = 2 the function is continuous everywhere.
        </p>
      ),
    },
    {
      title: "A root without solving",
      problem: <p>Show that x⁵ + x − 1 = 0 has a solution between 0 and 1, then narrow it down once.</p>,
      solution: (
        <p>
          p(x) = x⁵ + x − 1 is a polynomial, so it is continuous on [0, 1]. p(0) = −1 &lt; 0 and p(1) = 1 &gt; 0, so by the
          intermediate value theorem p has a root in (0, 1). One halving: p(1/2) = 1/32 + 1/2 − 1 = −15/32 &lt; 0, so there is
          a root in (1/2, 1). (It is about 0.7549.)
        </p>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>&ldquo;1/x is not continuous.&rdquo;</>,
      fix: (
        <>
          1/x is continuous at every x ≠ 0, which is its whole domain. Its graph has two pieces, but each is unbroken.
        </>
      ),
    },
    {
      mistake: <>&ldquo;The graph on screen has no gap, so the function is continuous.&rdquo;</>,
      fix: (
        <>
          A plot can&rsquo;t show one missing point: (x² − 1)/(x − 1) looks like the line y = x + 1 unless someone draws
          the hole. Check the three conditions instead.
        </>
      ),
    },
    {
      mistake: <>&ldquo;Continuous means smooth.&rdquo;</>,
      fix: <>|x| is continuous at 0 but has a sharp corner there, and no derivative.</>,
    },
    {
      mistake: <>&ldquo;The intermediate value theorem says where the root is, and that there is only one.&rdquo;</>,
      fix: (
        <>
          It promises at least one, nothing more. sin x is negative at −1 and positive at 7, and it has three roots in
          between: 0, π and 2π.
        </>
      ),
    },
  ],

  check: [
    {
      question: <>Is sgn x continuous at x = 0.5?</>,
      answer: <>Yes. sgn x = 1 for every x between 0 and 1, so the limit at 0.5 is 1, which equals sgn(0.5) = 1.</>,
    },
    {
      question: <>Is 1/x² continuous at x = 1?</>,
      answer: <>Yes. It is a quotient of continuous functions and the bottom, 1² = 1, is not 0. The limit is 1 = f(1).</>,
    },
    {
      question: (
        <>
          1/x is −1 at x = −1 and 1 at x = 1. Does the intermediate value theorem promise a root of 1/x between −1 and 1?
        </>
      ),
      answer: (
        <>
          No. 1/x is not continuous on [−1, 1], because it is undefined at 0, so the theorem doesn&rsquo;t apply. Indeed 1/x
          is never 0.
        </>
      ),
    },
  ],

  deeper: {
    methods: [
      {
        title: "Making pieces join",
        body: (
          <>
            <p>
              Each piece is usually continuous by itself, so only the joins matter. At every join, set the limit from the left
              equal to the limit from the right, and check that the value there agrees. Each join gives one equation.
            </p>
            <p>
              Take a ramp between two levels: f(x) = 1 for x ≤ 0, f(x) = ax + b for 0 &lt; x &lt; 3, and f(x) = 7 for x ≥ 3. At 0
              the left side and the value are 1, and the right side heads to b, so b = 1. At 3 the left side heads to 3a + b, and
              the right side and the value are 7, so 3a + 1 = 7 and a = 2.
            </p>
            <p>
              This makes the ramp unbroken, but not smooth: it has a corner at each end. Joining the slopes as well is a method on{" "}
              <Link href="/concepts/derivative#deeper" className="underline underline-offset-4">
                the derivative page
              </Link>
              .
            </p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: (
          <>
            Where does <Formula tex="\frac{x^2 - x - 6}{x^2 - 9}" /> break, and which break can be repaired?
          </>
        ),
        answer: (
          <p>
            The bottom is 0 at 3 and at −3. The fraction is (x − 3)(x + 2)/((x − 3)(x + 3)), so for x ≠ 3 it equals (x + 2)/(x +
            3). At 3 that heads to 5/6: a hole, repaired by giving it the value 5/6. At −3 the top heads to −1 and the bottom to
            0, so the break is infinite and no value repairs it.
          </p>
        ),
      },
      {
        question: <>A car park charges $3 for every hour you start. Is the price continuous at exactly 2 hours, from either side?</>,
        answer: (
          <p>
            From the left only. For any time over 1 hour and up to 2 hours you pay $6, so the limit from the left is $6, the price
            at 2 hours. One moment later the third hour has started and you pay $9.
          </p>
        ),
      },
      {
        question: <>f(x) = 3x + a for x &lt; 1, f(1) = b, and f(x) = x² + 4 for x &gt; 1. Which a and b make f continuous?</>,
        answer: <p>From the right the limit is 5, so b = 5. From the left it is 3 + a, so a = 2.</p>,
      },
      {
        question: <>Show that 2ˣ = 3x has a solution between 0 and 1.</>,
        answer: (
          <p>
            Move everything to one side: g(x) = 2ˣ − 3x is continuous, g(0) = 1 &gt; 0 and g(1) = −1 &lt; 0. By the intermediate
            value theorem g is 0 somewhere in between. (At about 0.4578.)
          </p>
        ),
      },
      {
        question: <>Neither sin(π/x) nor x · sin(π/x) is defined at 0. Which of them can be made continuous there by choosing a value?</>,
        answer: (
          <p>
            Only x · sin(π/x), with the value 0. It lies between −|x| and |x|, and both head to 0, so its limit is 0. sin(π/x) has
            no limit at 0, so no value can equal it.
          </p>
        ),
      },
      {
        question: (
          <>
            Find <Formula tex="\lim_{x \to 0} \cos\left(\pi \cdot \frac{\sqrt{x + 4} - 2}{x}\right)" />.
          </>
        ),
        answer: (
          <p>
            cos is continuous, so the limit passes inside. The fraction heads to 1/4 (an example on{" "}
            <Link href="/concepts/limits#theory" className="underline underline-offset-4">
              the limits page
            </Link>
            ), so the answer is cos(π/4) = √2/2 ≈ 0.7071.
          </p>
        ),
      },
    ],
    aside: {
      title: "The point that didn’t move",
      body: (
        <>
          <p>
            Lay an elastic strip along a ruler from 0 to 1 m. Pick it up, stretch it, squeeze it, fold it, and lay it back along the
            same ruler, anywhere between 0 and 1 m. However you do it without tearing, some point of the strip is back exactly where
            it started.
          </p>
          <StripAside />
          <p>
            Let g(x) be the place where the point from x ends up, and look at g(x) − x. At 0 it is at least 0, because nothing is
            left of 0. At 1 it is at most 0, because nothing is right of 1. The strip isn&rsquo;t torn, so g is continuous, and so is
            g(x) − x. By the intermediate value theorem it is 0 somewhere, and there g(x) = x. In the picture, the graph can&rsquo;t
            get from the left edge to the right edge of the square without meeting the diagonal.
          </p>
        </>
      ),
    },
  },
};
