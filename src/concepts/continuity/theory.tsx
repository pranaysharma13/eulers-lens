// Theory for the continuity page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is checked by the T2 math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { ContState } from "./math";
import { continuityTex } from "./Readouts";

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
        f is continuous on an interval when it is continuous at every point of it (at an end of a closed interval, use the
        one-sided limit from inside).
      </p>
      <p>
        <strong>Three common breaks.</strong> <em>Removable</em>: the limit exists, but f(c) is missing or different, and
        redefining f(c) as the limit repairs it. <em>Jump</em>: the one-sided limits exist but differ. <em>Infinite</em>:
        f grows without bound near c.
      </p>
      <p>
        <strong>Building continuous functions.</strong> If f and g are continuous at c, so are f ± g, f · g, and f / g when
        g(c) ≠ 0 (by the limit laws). Polynomials, sin x, cos x, eˣ and |x| are continuous everywhere.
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
          f(x) = (x² − 4)/(x − 2) for x ≠ 2. What value of f(2) makes f continuous at every real number?
        </p>
      ),
      solution: (
        <p>
          For x ≠ 2, f(x) = x + 2, a polynomial, so f is continuous there. At 2 the limit is 2 + 2 = 4. Defining f(2) = 4
          makes the value equal the limit, so f is continuous at 2 as well.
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
      problem: <p>Show that x³ + x − 1 = 0 has a solution between 0 and 1, then narrow it down once.</p>,
      solution: (
        <p>
          p(x) = x³ + x − 1 is a polynomial, so it is continuous on [0, 1]. p(0) = −1 &lt; 0 and p(1) = 1 &gt; 0, so by the
          intermediate value theorem p has a root in (0, 1). One halving: p(0.5) = 0.125 + 0.5 − 1 = −0.375 &lt; 0, so the
          root is in (0.5, 1). (It is about 0.6823.)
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
};
