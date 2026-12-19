// Theory for the limits page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is checked by the T2 math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { LimitState } from "./math";

export const theory: ConceptTheory<LimitState> = {
  answer: (
    <p>
      Exactly <strong>2</strong>. For every x ≠ 1 the top factors as (x − 1)(x + 1), so the fraction equals x + 1, and x +
      1 heads to 2 as x → 1. The value at 1 itself never enters: f(1) is 0/0 and stays undefined, yet the limit is 2.
    </p>
  ),

  definition: (
    <>
      <p>
        Let f be defined on an open interval around c, except perhaps at c itself. The limit of f at c is L, written
      </p>
      <Formula display tex={(c) => `\\lim_{${c("input", "x")} \\to c} ${c("output", "f(x)")} = ${c("limit", "L")},`} />
      <p>
        when f(x) stays as close to L as you like once x is close enough to c, with x ≠ c. Precisely: for every ε &gt; 0
        there is a δ &gt; 0 such that
      </p>
      <Formula
        display
        tex={(c) =>
          `0 < |${c("input", "x")} - c| < \\delta \\;\\Longrightarrow\\; |${c("output", "f(x)")} - ${c("limit", "L")}| < \\varepsilon.`
        }
      />
      <p>
        The <em>one-sided limits</em>{" "}
        <Formula tex={(c) => `\\lim_{${c("input", "x")} \\to c^-} ${c("output", "f(x)")}`} /> and{" "}
        <Formula tex={(c) => `\\lim_{${c("input", "x")} \\to c^+} ${c("output", "f(x)")}`} /> use only x &lt; c or only x
        &gt; c. The limit exists exactly when both one-sided limits exist and are equal.
      </p>
      <p>
        <strong>Limit laws.</strong> If f → L and g → M as x → c, then f + g → L + M, f · g → L · M, and f / g → L / M
        provided M ≠ 0. It follows that a polynomial p has lim p(x) = p(c) at every c.
      </p>
    </>
  ),

  why: {
    title: "Why sin x / x heads to 1",
    collapsed: true,
    body: (
      <>
        <p>
          Measure x in radians and take 0 &lt; x &lt; π/2. On a circle of radius 1 with center O, let A = (1, 0), let P =
          (cos x, sin x) be the point at angle x, and let T = (1, tan x) be where the line OP meets the vertical line
          through A. Three regions sit inside one another: triangle OAP, inside the sector OAP, inside triangle OAT. Their
          areas are
        </p>
        <Formula display tex="\tfrac12 \sin x \;<\; \tfrac12 x \;<\; \tfrac12 \tan x." />
        <p>
          (A sector of angle x in a circle of radius 1 has area x/2. This is where radians matter.) Divide through by ½ sin
          x, which is positive, and flip each fraction:
        </p>
        <Formula display tex="\cos x \;<\; \frac{\sin x}{x} \;<\; 1." />
        <p>
          As x → 0⁺, cos x → 1, so sin x / x is squeezed between two things that both head to 1. A function trapped like
          this has the same limit (the <em>squeeze</em>, or sandwich, theorem). For x &lt; 0, sin(−x)/(−x) = sin x / x, so
          the left side gives the same answer. Both one-sided limits are 1, so the limit is 1.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "Cancel a common factor",
      problem: (
        <p>
          Find <Formula tex="\lim_{x \to 2} \frac{x^2 - 4}{x - 2}" />.
        </p>
      ),
      solution: (
        <p>
          Plugging in gives 0/0. For x ≠ 2, the top is (x − 2)(x + 2), so the fraction equals x + 2. As x → 2 that heads to
          4, so the limit is 4.
        </p>
      ),
    },
    {
      title: "Multiply by the conjugate",
      problem: (
        <p>
          Find <Formula tex="\lim_{x \to 0} \frac{\sqrt{1 + x} - 1}{x}" />.
        </p>
      ),
      solution: (
        <>
          <p>Again 0/0. Multiply top and bottom by √(1 + x) + 1. For x ≠ 0 (and x ≥ −1):</p>
          <Formula display tex="\frac{(1 + x) - 1}{x\,(\sqrt{1 + x} + 1)} = \frac{1}{\sqrt{1 + x} + 1}." />
          <p>As x → 0 the bottom heads to 1 + 1 = 2, so the limit is 1/2.</p>
        </>
      ),
    },
    {
      title: "Reuse sin x / x",
      problem: (
        <p>
          Find <Formula tex="\lim_{x \to 0} \frac{\sin 3x}{x}" />.
        </p>
      ),
      solution: (
        <p>
          Write it as 3 · sin(3x)/(3x). As x → 0, u = 3x → 0 as well, and sin u / u → 1. So the limit is 3 · 1 = 3.
        </p>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>Getting 0/0 and concluding that there is no limit.</>,
      fix: (
        <>
          0/0 only says that this formula can&rsquo;t be evaluated at c. Simplify for x ≠ c (factor, cancel, or use a
          known limit), then let x → c. The question&rsquo;s fraction gives 0/0, yet its limit is 2.
        </>
      ),
    },
    {
      mistake: <>Assuming the limit at c is always f(c).</>,
      fix: (
        <>
          The limit ignores x = c itself. sgn(0) = 0, but sgn has no limit at 0. (x² − 1)/(x − 1) has no value at 1, but
          its limit there is 2. When the two do match, f is <em>continuous</em> at c: that is the next page.
        </>
      ),
    },
    {
      mistake: <>Trusting a table of values.</>,
      fix: (
        <>
          A table samples only a few points. f(x) = sin(π/x) is exactly 0 at x = 0.1, 0.01 and 0.001 (each is the sine of a
          whole multiple of π), yet it has no limit at 0: in between it keeps swinging all the way up to 1 and down to −1.
          Use a table as a hint, not a proof.
        </>
      ),
    },
    {
      mistake: <>Treating ∞ as the value of a limit.</>,
      fix: (
        <>
          ∞ is not a number. Writing lim 1/x² = ∞ as x → 0 is shorthand for &ldquo;grows without bound&rdquo;, and it
          means that no real number is the limit.
        </>
      ),
    },
  ],

  check: [
    {
      question: (
        <>
          What is <Formula tex="\lim_{x \to 3} \frac{x^2 - 9}{x - 3}" />?
        </>
      ),
      answer: <>6. For x ≠ 3 the fraction equals x + 3, which heads to 6.</>,
    },
    {
      question: (
        <>
          What is <Formula tex="\lim_{x \to -1} \frac{x^2 - 1}{x - 1}" />?
        </>
      ),
      answer: (
        <>
          0. Here the bottom heads to −2, not 0, so there is nothing to fix: plug in to get (1 − 1)/(−1 − 1) = 0/(−2) = 0.
          Not every limit needs a trick.
        </>
      ),
    },
    {
      question: (
        <>
          What is <Formula tex="\lim_{x \to 0} \frac{\sin 5x}{x}" />?
        </>
      ),
      answer: <>5, because sin 5x / x = 5 · sin(5x)/(5x) and sin u / u → 1.</>,
    },
  ],
};
