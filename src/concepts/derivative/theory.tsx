// Theory for the derivative page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact and is checked by the T1 math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { DerivState } from "./math";

const TANGENT_ONLY = { showSecant: false, showTangent: true, showTriangle: false, showTrace: false, h: 0.001 } as const;

export const theory: ConceptTheory<DerivState> = {
  answer: (
    <p>
      Exactly <strong>2 meters per second</strong>. From 1 second to 1 + h seconds the ball rolls (1 + h)² − 1² = 2h +
      h² meters, so its average speed is (2h + h²)/h = 2 + h meters per second, which heads to 2 as h → 0. That limit is
      the derivative of x² at x = 1.
    </p>
  ),

  definition: (
    <>
      <p>Let f be defined on an open interval around a. The derivative of f at a is</p>
      <Formula
        display
        tex={(c) => `${c("slope", "f'(a)")} = \\lim_{h\\to 0}\\frac{${c("output", "f(a+h)-f(a)")}}{${c("input", "h")}}`}
      />
      <p>
        when this limit exists as a finite number. Then f is <em>differentiable</em> at a, and the tangent line at (a,
        f(a)) is the line through that point with slope f′(a). The fraction is the secant slope, defined only for h ≠ 0.
        Doing this at every a gives a new function, the derivative f′(x).
      </p>
    </>
  ),

  why: {
    title: "Why the derivative of x² is 2a",
    body: (
      <>
        <p>Take f(x) = x² and any number a. For every h ≠ 0,</p>
        <Formula
          display
          tex={(c) =>
            `\\frac{${c("output", "(a+h)^2 - a^2")}}{${c("input", "h")}} = \\frac{2ah + h^2}{h} = 2a + ${c("input", "h")}`
          }
        />
        <p>
          Dividing by h is fine because the limit never uses h = 0 itself. As h → 0, 2a + h → 2a, so{" "}
          <Formula tex={(c) => `${c("slope", "f'(a)")} = 2a`} /> for every a. At a = 1 that is the story&rsquo;s 2, and its
          secant slopes (4, 2.5 and 2.001) were exactly 2 + h.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "f(x) = x² at a = 1.5",
      problem: <p>How steep is the graph of f(x) = x² at a = 1.5?</p>,
      solution: (
        <p>
          From the proof above, f′(a) = 2a, so f′(1.5) = 2 · 1.5 = 3: the tangent at (1.5, 2.25) rises 3 for each 1 to the
          right.
        </p>
      ),
      sandbox: { fn: "square", a: 1.5, ...TANGENT_ONLY },
    },
    {
      title: "f(x) = x³ − 3x at a = 1.5, from the definition",
      problem: <p>Find f′(1.5) for f(x) = x³ − 3x without a shortcut rule.</p>,
      solution: (
        <>
          <p>Expand (a + h)³ = a³ + 3a²h + 3ah² + h³. Then</p>
          <Formula display tex="f(a+h) - f(a) = 3a^2h + 3ah^2 + h^3 - 3h." />
          <p>
            For h ≠ 0, divide by h to get 3a² + 3ah + h² − 3. As h → 0 this tends to 3a² − 3. At a = 1.5: f′(1.5) = 3 ·
            2.25 − 3 = 6.75 − 3 = 3.75.
          </p>
        </>
      ),
      sandbox: { fn: "cubic", a: 1.5, ...TANGENT_ONLY },
    },
    {
      title: "f(x) = 1/x at a = 2",
      problem: <p>Find f′(2) for f(x) = 1/x.</p>,
      solution: (
        <>
          <p>Put the two fractions over a common denominator:</p>
          <Formula display tex="\frac{1}{2+h} - \frac{1}{2} = \frac{2 - (2+h)}{2(2+h)} = \frac{-h}{2(2+h)}." />
          <p>
            For h ≠ 0 (and h ≠ −2), dividing by h gives −1/(2(2 + h)), which tends to −1/4. So f′(2) = −1/4 = −0.25:
            the graph falls a quarter of a unit for each unit to the right.
          </p>
        </>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>Putting h = 0 straight into (f(a + h) − f(a))/h.</>,
      fix: <>That gives 0/0, which has no value. Simplify while h ≠ 0 (as in 2a + h), then let h → 0.</>,
    },
    {
      mistake: <>Mixing up f′(a) and f(a).</>,
      fix: (
        <>
          f(a) is the height of the graph at a; f′(a) is its slope there. For x² at a = 1.5, f(1.5) = 2.25 but f′(1.5) =
          3.
        </>
      ),
    },
    {
      mistake: <>Assuming every graph has a slope at every point.</>,
      fix: (
        <>
          f(x) = |x| has a corner at 0. Its secant slopes there are |h|/h, which is −1 for every h &lt; 0 and 1 for every
          h &gt; 0, so the limit does not exist and |x| has no derivative at 0.
        </>
      ),
    },
    {
      mistake: <>Treating a secant slope with a small h as the exact derivative.</>,
      fix: <>It is an approximation: for x² at a = 1, h = 0.001 gives 2.001, not 2. The derivative is the limit.</>,
    },
  ],

  check: [
    {
      question: <>What is the slope of f(x) = x² at a = −1?</>,
      answer: <>f′(−1) = 2 · (−1) = −2. The graph is falling there.</>,
    },
    {
      question: (
        <>For f(x) = x², what is the slope of the secant from a = 1 with h = 0.1? Is it larger or smaller than f′(1)?</>
      ),
      answer: (
        <>
          ((1.1)² − 1²)/0.1 = 0.21/0.1 = 2.1, which is 2a + h. It is larger than f′(1) = 2, because 2a + h &gt; 2a
          whenever h &gt; 0.
        </>
      ),
    },
    {
      question: <>f(x) = 5 for every x. What is f′(a)?</>,
      answer: (
        <>
          0 for every a: (f(a + h) − f(a))/h = (5 − 5)/h = 0 for every h ≠ 0, so the limit is 0. A flat line has slope 0
          everywhere.
        </>
      ),
    },
  ],
};
