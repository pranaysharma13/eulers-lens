// Theory for endless regions. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked "about" or ≈, and each one is checked by the C4 math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { EndlessState } from "./math";

const link = "underline underline-offset-4";

export const theory: ConceptTheory<EndlessState> = {
  answer: (
    <p>
      The first one does, when its clock shows e¹⁰ ≈ 22,026 hours. That is about 2.5 years after the start. The second one never gets even <strong>1 meter</strong> far. Their speeds are 1/t and 1/t²
      meters an hour, and both clocks start at hour 1.
    </p>
  ),

  definition: (
    <>
      <p>
        <strong>Endlessly long.</strong> Let f be continuous from a on. Then
      </p>
      <Formula display tex={(c) => `${c("area", "\\int_a^{\\infty} f(x)\\,dx")} = \\lim_{b\\to\\infty} ${c("area", "\\int_a^b f(x)\\,dx")}`} />
      <p>if this limit is a number. We say that the integral <em>converges</em>. If there is no such number, it <em>diverges</em>.</p>
      <p>
        <strong>Endlessly tall.</strong> If f is continuous on (0, c] but has no bound near 0, stop a little before 0 and let the gap close:
      </p>
      <Formula display tex={(c) => `${c("area", "\\int_0^c f(x)\\,dx")} = \\lim_{a\\to 0^+} ${c("area", "\\int_a^c f(x)\\,dx")}`} />
      <p>If a region is endless in several places, cut it up so that each piece has only one. Every piece must be finite on its own.</p>
      <p>
        <strong>The powers.</strong> The tail of 1/xᵖ from 1 on is finite exactly when p &gt; 1, and then it is 1/(p − 1). The spike from 0 to 1 is finite exactly when p &lt; 1, and then it is 1/(1 − p).
      </p>
      <p>
        <strong>Comparison.</strong> If 0 ≤ f(x) ≤ g(x) from a on and the area under g is finite, then the area under f is finite too, and no bigger. If the area under f is endless, so is the one under g.
      </p>
    </>
  ),

  why: {
    title: "Why the border is exactly at p = 1",
    collapsed: true,
    body: (
      <>
        <p>For p ≠ 1, an antiderivative of x^(−p) is x^(1−p)/(1 − p). So</p>
        <Formula display tex="\int_1^b \frac{1}{x^p}\,dx = \frac{b^{1-p} - 1}{1-p}." />
        <p>
          Everything hangs on b^(1−p). If p &gt; 1, the exponent is negative, so this power heads to 0 as b grows. What is left is −1/(1 − p) = 1/(p − 1). If p &lt; 1, the exponent is positive, and the power
          grows without end.
        </p>
        <p>
          For p = 1 the area is ln b. It also grows past every number, only very slowly: to pass 10 you need b &gt; e¹⁰. (See{" "}
          <Link href="/concepts/logarithms" className={link}>
            logarithms
          </Link>
          .)
        </p>
        <p>The spike works the same way, with a small a in place of the big b. There the power must go the other way, so the two answers are swapped.</p>
      </>
    ),
  },

  examples: [
    {
      title: "A tank that never quite stops leaking",
      problem: <p>After t hours a tank loses 3e^(−t/2) liters per hour. How much does it lose in all, if you wait forever?</p>,
      solution: (
        <p>
          An antiderivative is −6e^(−t/2). Up to hour b the loss is 6 − 6e^(−b/2). As b grows, the second part heads to 0. So it loses 6 liters in all, although the leak never stops.
        </p>
      ),
    },
    {
      title: "A spike",
      problem: (
        <p>
          Find <Formula tex="\int_0^8 \frac{1}{\sqrt[3]{x}}\,dx" />.
        </p>
      ),
      solution: (
        <p>
          The curve has no top near 0, so start at a &gt; 0. An antiderivative of x^(−1/3) is (3/2) · x^(2/3). Since 8^(2/3) = 4, the area from a to 8 is 6 − (3/2) · a^(2/3). As a heads to 0, it heads to 6. That
          is a finite spike, because the power 1/3 is less than 1.
        </p>
      ),
    },
    {
      title: "A snail that wobbles",
      problem: <p>A third snail has the speed (2 + sin t)/t from hour 1 on. Does it pass every leaf?</p>,
      solution: (
        <p>
          Its distance has no simple formula. But sin t is never below −1, so the speed is never below (2 − 1)/t = 1/t. So it always stays level with or ahead of the first snail, and that one passes every leaf. Yes.
        </p>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>&ldquo;The height goes to 0, so the area is finite.&rdquo;</>,
      fix: <>1/x is the counterexample. Its height goes to 0, but not fast enough. What counts is how fast the curve falls, not that it falls.</>,
    },
    {
      mistake: <>Letting both ends run off together.</>,
      fix: (
        <>
          The area under y = x from −b to b is 0 for every b. Still, the whole line has no area under y = x. Each half must have one on its own, and the right half alone grows past every number.
        </>
      ),
    },
    {
      mistake: <>Running across a spike without seeing it.</>,
      fix: (
        <>
          From −1 to 1, the curve 1/x² has a spike in the middle. Each half is endless, since p = 2 is not below 1.{" "}
          <Link href="/concepts/fundamental-theorem" className={link}>
            Subtracting antiderivatives
          </Link>{" "}
          would give −2, which makes no sense for a curve above the axis.
        </>
      ),
    },
    {
      mistake: <>Treating &ldquo;endless&rdquo; as a very big number.</>,
      fix: <>It means that there is no number. So you can&rsquo;t calculate with it: &ldquo;endless minus endless&rdquo; can come out as anything. The areas under 1/x + 1/x² and under 1/x are both endless from 1 on, but between the two curves lies exactly 1.</>,
    },
  ],

  check: [
    {
      question: (
        <>
          What is <Formula tex="\int_1^{\infty} \frac{1}{x^3}\,dx" />?
        </>
      ),
      answer: <>1/(3 − 1) = 1/2.</>,
    },
    {
      question: <>Is there a power p for which both the tail and the spike of 1/xᵖ are finite?</>,
      answer: <>No. The tail needs p &gt; 1 and the spike needs p &lt; 1. And at p = 1 both are endless. So from 0 to ∞, no power of x has a finite area.</>,
    },
    {
      question: <>The tail of 1/x² from 1 on has the area 1. What about the tail from 5 on?</>,
      answer: <>By hour b the area from 5 on is 1/5 − 1/b, so the whole tail is 1/5.</>,
    },
  ],

  deeper: {
    methods: [
      {
        title: "Cut the tail off safely",
        body: (
          <>
            <p>
              A computer can&rsquo;t add up strips forever. It stops somewhere, so you need to know how much is left. Use a bigger curve that you can handle. For the bell: from x = 4 on, x is at least 4, so x²/2
              is at least 2x. Then
            </p>
            <Formula display tex="\begin{aligned} \int_4^{\infty} e^{-x^2/2}\,dx &\le \int_4^{\infty} e^{-2x}\,dx \\ &= \tfrac12 e^{-8} \approx 0.00017. \end{aligned}" />
            <p>So you can stop at 4, and the error is smaller than that.</p>
          </>
        ),
      },
      {
        title: "By parts on an endless stretch",
        body: (
          <>
            <p>
              In the leaking tank, how long does a liter stay on average? Weight each time t with the share that leaks out then, 3e^(−t/2)/6 per hour. With{" "}
              <Link href="/concepts/substitution-and-parts" className={link}>
                by parts
              </Link>
              , u = t and v = −e^(−t/2):
            </p>
            <Formula display tex="\begin{aligned} \int_0^{\infty} &t \cdot \tfrac12 e^{-t/2}\,dt \\ &= \Big[-t\,e^{-t/2}\Big]_0^{\infty} + \int_0^{\infty} e^{-t/2}\,dt \\ &= 0 + 2 = 2 \end{aligned}" />
            <p>
              The bracket is 0 at both ends, because e^(−t/2) shrinks much faster than t grows. So a liter stays 2 hours on average. But by then 1 − e^(−1) ≈ 63% of the 6 liters are already gone: a few late liters pull
              the average up.
            </p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: <>How far must you go under 1/x², starting at 1, until only 0.01 of the area is left?</>,
        answer: <>From b on, the tail is 1/b. So go to b = 100.</>,
      },
      {
        question: <>Does sin x have an area from 0 to ∞?</>,
        answer: <>No. Up to b the area is 1 − cos b. It swings between 0 and 2 forever and never settles. It doesn&rsquo;t grow past every number either. So &ldquo;no area&rdquo; doesn&rsquo;t always mean &ldquo;infinite&rdquo;.</>,
      },
      {
        question: <>The tails of 1/x and 1/(x + 1) from 1 on are both endless. What about the area between the two curves?</>,
        answer: (
          <>
            Up to b it is ln b − (ln(b + 1) − ln 2) = ln 2 − ln(1 + 1/b). As b grows, the last part heads to 0. So the area between them is exactly ln 2 ≈ 0.6931.
          </>
        ),
      },
      {
        question: <>Show that the tail of e^(−x³) from 1 on is finite.</>,
        answer: <>From 1 on, x³ ≥ x, so e^(−x³) ≤ e^(−x). The tail of e^(−x) from 1 on is e^(−1) ≈ 0.3679. So the area we want is finite, and no bigger than that.</>,
      },
      {
        question: <>Could the first snail&rsquo;s tail become finite if you start counting later, say at hour one million?</>,
        answer: <>No. What you leave out is a finite piece, ln(1,000,000) ≈ 13.8 meters. Take a finite piece away from an endless distance, and the rest is still endless.</>,
      },
    ],
    aside: {
      title: "There is no slowest snail",
      body: (
        <>
          <p>
            Is 1/t the slowest snail that still reaches every leaf? No. Take the speed 1/(t · ln t), starting at hour e ≈ 2.718. Its distance is ln(ln b), since the slope of ln(ln t) is 1/(ln t) · 1/t. That also grows past
            every number.
          </p>
          <p>
            But how slowly! The universe is about 13.8 billion years old, which is about 1.2 · 10¹⁴ hours. In all that time this snail would get only about 3.5 meters far. To reach our leaf, its clock would have to show a number
            of hours with more than 9,500 digits.
          </p>
          <p>And it isn&rsquo;t the slowest one either. Divide by ln(ln t) as well, start a little later, and you have a snail that is slower still and passes every leaf too. This never ends.</p>
        </>
      ),
    },
  },
};
