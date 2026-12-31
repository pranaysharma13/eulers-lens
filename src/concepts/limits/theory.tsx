// Theory for the limits page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is checked by the T2 and C1 math scripts.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { LimitState } from "./math";

export const theory: ConceptTheory<LimitState> = {
  answer: (
    <p>
      Exactly <strong>2</strong>. For every x ≠ 1 the top factors as (x − 1)(x + 1), so the fraction equals x + 1, which
      heads to 2 as x → 1. The value at 1 itself (0/0, undefined) never enters.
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
        Read it as a game. Your opponent names a tolerance ε, and you answer with a window δ. The limit is L exactly when you
        have an answer to every ε, however small.
      </p>
      <p>
        The <em>one-sided limits</em>{" "}
        <Formula tex={(c) => `\\lim_{${c("input", "x")} \\to c^-} ${c("output", "f(x)")}`} /> and{" "}
        <Formula tex={(c) => `\\lim_{${c("input", "x")} \\to c^+} ${c("output", "f(x)")}`} /> use only x &lt; c or only x
        &gt; c. The limit exists exactly when both one-sided limits exist and are equal.
      </p>
      <p>
        <strong>Growing without bound.</strong> As x → 0⁺, 1/x gets bigger than every number, and as x → 0⁻ it falls below every
        number. We write
      </p>
      <Formula display tex="\lim_{x \to 0^+} \frac{1}{x} = \infty, \qquad \lim_{x \to 0^-} \frac{1}{x} = -\infty," />
      <p>and call the line x = 0 a <em>vertical asymptote</em>.</p>
      <p>
        <strong>Far out.</strong> f has the limit L as x → ∞ when for every ε &gt; 0 there is a number N such that
      </p>
      <Formula
        display
        tex={(c) => `${c("input", "x")} > N \\;\\Longrightarrow\\; |${c("output", "f(x)")} - ${c("limit", "L")}| < \\varepsilon.`}
      />
      <p>
        The line y = L is then a <em>horizontal asymptote</em>. The graph may cross it: (2x² + x)/(x² + 1) crosses y = 2 at x =
        2 and still has the limit 2.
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
          Find <Formula tex="\lim_{x \to 3} \frac{x^2 - 5x + 6}{x - 3}" />.
        </p>
      ),
      solution: (
        <p>
          Plugging in gives 0/0. The top is (x − 3)(x − 2), so for x ≠ 3 the fraction equals x − 2. As x → 3 that heads to 1,
          so the limit is 1.
        </p>
      ),
    },
    {
      title: "Multiply by the conjugate",
      problem: (
        <p>
          Find <Formula tex="\lim_{x \to 0} \frac{\sqrt{x + 4} - 2}{x}" />.
        </p>
      ),
      solution: (
        <>
          <p>Again 0/0. Multiply top and bottom by √(x + 4) + 2. For x ≠ 0 (and x ≥ −4):</p>
          <Formula display tex="\frac{(x + 4) - 4}{x\,(\sqrt{x + 4} + 2)} = \frac{1}{\sqrt{x + 4} + 2}." />
          <p>As x → 0 the bottom heads to 2 + 2 = 4, so the limit is 1/4.</p>
        </>
      ),
    },
    {
      title: "Reuse sin x / x",
      problem: (
        <p>
          Find <Formula tex="\lim_{x \to 0} \frac{1 - \cos x}{x}" />.
        </p>
      ),
      solution: (
        <>
          <p>
            Multiply top and bottom by 1 + cos x (not 0 near x = 0). The top becomes 1 − cos² x = sin² x, so for x ≠ 0 near 0:
          </p>
          <Formula display tex="\frac{1 - \cos x}{x} = \frac{\sin x}{x} \cdot \frac{\sin x}{1 + \cos x}." />
          <p>As x → 0 the first factor heads to 1 and the second to 0/2 = 0. So the limit is 1 · 0 = 0.</p>
        </>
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
          The limit ignores x = c itself: sgn(0) = 0, but sgn has no limit at 0. When the limit does equal f(c), f is{" "}
          <em>continuous</em> at c, the next page.
        </>
      ),
    },
    {
      mistake: <>Trusting a table of values.</>,
      fix: (
        <>
          A table samples only a few points. sin(π/x) is exactly 0 at x = 0.1, 0.01 and 0.001, yet it has no limit at 0:
          in between it keeps swinging up to 1 and down to −1. A computer adds rounding on top. For (1 − cos x)/x² it gives
          about 0.5 at x = 0.0001 but 0 at x = 0.00000001, because there cos x is rounded to exactly 1. The limit is 1/2. A
          table is a hint, not a proof.
        </>
      ),
    },
    {
      mistake: <>Treating ∞ as the value of a limit.</>,
      fix: (
        <>
          ∞ is not a number: lim 1/x² = ∞ as x → 0 is shorthand for &ldquo;grows without bound&rdquo;, so no real number is
          the limit. That is also why ∞ − ∞ is not 0: as x → ∞, x² − x grows without bound, but √(x² + 4x) − x heads to 2.
        </>
      ),
    },
    {
      mistake: <>Letting one part of a formula arrive early, such as writing x for sin x in (x − sin x)/x³ because sin x / x → 1.</>,
      fix: (
        <>
          That would give 0, but the limit as x → 0 is 1/6. (At x = 0.1 the fraction is about 0.16658; the proof needs power
          series, a topic for a later page.) sin x / x → 1 lets you swap a <em>factor</em> of the whole expression, not one
          term of a difference.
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
          0. The bottom heads to −2, not 0, so just plug in: (1 − 1)/(−1 − 1) = 0/(−2) = 0.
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

  deeper: {
    methods: [
      {
        title: "Which way through a fraction?",
        body: (
          <>
            <p>For the limit at c of a fraction whose top and bottom are continuous at c, such as polynomials, roots, sines and cosines:</p>
            <ol className="list-decimal space-y-2 pl-5">
              <li>
                <strong>Plug in c.</strong> If the bottom isn&rsquo;t 0, that value is the limit.
              </li>
              <li>
                <strong>A number other than 0, over 0:</strong> there is no finite limit. Look at the sign on each side to see
                whether the fraction heads to ∞ or to −∞.
              </li>
              <li>
                <strong>0/0:</strong> rewrite the fraction for x ≠ c. Cancel a common factor, multiply by the conjugate when
                there is a root, or bring in sin u / u. Then go back to step 1.
              </li>
            </ol>
            <p>
              As x → ∞, divide top and bottom by the highest power of x in the bottom. Every number over a power of x then heads
              to 0:
            </p>
            <Formula display tex="\frac{2x^2 + x}{x^2 + 1} = \frac{2 + \frac{1}{x}}{1 + \frac{1}{x^2}} \;\longrightarrow\; \frac{2 + 0}{1 + 0} = 2." />
          </>
        ),
      },
    ],
    practice: [
      {
        question: (
          <>
            What is <Formula tex="\lim_{x \to \infty} \frac{5x^2 - 3x}{2x^2 + 7}" />?
          </>
        ),
        answer: <p>5/2. Divide top and bottom by x²: (5 − 3/x)/(2 + 7/x²) heads to 5/2.</p>,
      },
      {
        question: (
          <>
            What does (4x + 1)/(x² + 3) do as x → ∞? And the same fraction upside down?
          </>
        ),
        answer: (
          <p>
            The first heads to 0: divided by x², it is (4/x + 1/x²)/(1 + 3/x²), and the top heads to 0 while the bottom heads to
            1. The second, (x² + 3)/(4x + 1), grows without bound, so it has no finite limit. Divided by x it is (x + 3/x)/(4 +
            1/x), about a quarter of x.
          </p>
        ),
      },
      {
        question: <>What happens to (x + 1)/(x − 4) on each side of x = 4?</>,
        answer: (
          <p>
            The top heads to 5 and the bottom to 0. Just left of 4 the bottom is negative, so the fraction heads to −∞. Just right
            of 4 it is positive, so the fraction heads to ∞. The line x = 4 is a vertical asymptote.
          </p>
        ),
      },
      {
        question: (
          <>
            What is <Formula tex="\lim_{x \to \infty} \left(\sqrt{x^2 + 6x} - x\right)" />?
          </>
        ),
        answer: (
          <>
            <p>3, although both parts grow without bound. Multiply and divide by the conjugate. For x &gt; 0:</p>
            <Formula display tex="\begin{aligned} \frac{(x^2 + 6x) - x^2}{\sqrt{x^2 + 6x} + x} &= \frac{6}{\sqrt{1 + \frac{6}{x}} + 1} \\[6pt] &\longrightarrow\; \frac{6}{2} = 3. \end{aligned}" />
          </>
        ),
      },
      {
        question: <>5x − 2 heads to 3 as x → 1. Your opponent names ε = 0.1. What is the largest δ you can answer with?</>,
        answer: (
          <p>
            δ = 0.02. The distance |(5x − 2) − 3| is 5 · |x − 1|, and that is less than 0.1 exactly when |x − 1| &lt; 0.02. For any
            ε, the largest δ is ε/5.
          </p>
        ),
      },
      {
        question: (
          <>
            Find <Formula tex="\lim_{x \to 0} \frac{1 - \cos x}{x^2}" />, the limit that the computer gets wrong.
          </>
        ),
        answer: (
          <>
            <p>1/2. Multiply top and bottom by 1 + cos x, as in example 3:</p>
            <Formula display tex="\begin{aligned} \frac{1 - \cos x}{x^2} &= \left(\frac{\sin x}{x}\right)^{2} \cdot \frac{1}{1 + \cos x} \\[6pt] &\longrightarrow\; 1^2 \cdot \frac{1}{2} = \frac{1}{2}. \end{aligned}" />
          </>
        ),
      },
    ],
    aside: {
      title: "One to the power infinity",
      body: (
        <>
          <p>
            Look at (1 + 1/n)ⁿ as the whole number n grows. The base heads to 1, and 1 to any power is 1. But the exponent grows
            at the same time, and a big exponent makes even a slightly larger base count. Who wins?
          </p>
          <dl className="divide-y divide-border rounded-lg border border-border bg-surface px-4 text-sm">
            {[
              ["n = 1", "= 2"],
              ["n = 10", "≈ 2.594"],
              ["n = 100", "≈ 2.705"],
              ["n = 1000", "≈ 2.717"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-2">
                <dt className="text-muted">{k}</dt>
                <dd className="font-mono tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          <p>
            Neither. The values keep rising but never pass 3, and they settle on e ≈ 2.71828, the number behind{" "}
            <Link href="/concepts/eulers-formula" className="underline underline-offset-4">
              Euler&rsquo;s formula
            </Link>
            . (That they rise and stay below 3 is used here without proof. Why the limit is e is a{" "}
            <Link href="/concepts/derivatives-exp-log-sin#deeper" className="underline underline-offset-4">
              practice question on the slopes page
            </Link>
            .) So &ldquo;1 to the power ∞&rdquo; is like 0/0: it has no
            value of its own, and you have to look at how both parts move.
          </p>
        </>
      ),
    },
  },
};
