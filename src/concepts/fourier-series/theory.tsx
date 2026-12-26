// Theory for the Fourier series page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 5b math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { FourierState } from "./math";

const SUM = { view: "sum", zoom: 0, middle: false } as const;

export const theory: ConceptTheory<FourierState> = {
  answer: (
    <p>
      <strong>Almost.</strong> At every point away from the jumps, the sums (4/π)(sin x + sin 3x/3 + sin 5x/5 + …) get as close to the signal as you like. No finite sum
      has a jump, though, and beside each jump the sums overshoot by about 9% of the jump, however many waves you add.
    </p>
  ),

  definition: (
    <>
      <p>
        A function f is <em>periodic</em> with period 2π if f(x + 2π) = f(x) for every x. Its <em>Fourier sine amounts</em> are
      </p>
      <Formula display tex={(c) => `${c("area", "b_k")} = \\frac{1}{\\pi}\\int_0^{2\\pi} ${c("curve", "f(x)")}\\,${c("input", "\\sin kx")}\\,dx,`} />
      <p>
        which is twice the average of f(x) sin kx over one period. The waves on this page are odd: f(−x) = −f(x), apart from the jumps. For them, the sines are enough, and the <em>Fourier series</em> is
      </p>
      <Formula display tex={(c) => `${c("output", "S(x)")} = ${c("area", "b_1")}\\sin x + ${c("area", "b_2")}\\sin 2x + \\cdots`} />
      <p>
        Other periodic functions also need cosines and a constant, with amounts found the same way. For functions made of finitely many smooth pieces, like these, the series gives f(x) wherever f is
        continuous, and the midpoint of the jump wherever f jumps. Why, and what happens for wilder functions, is a topic for a later page.
      </p>
    </>
  ),

  why: {
    title: "Why different sine waves average to zero",
    collapsed: true,
    body: (
      <>
        <p>The angle-sum formulas from the page on Euler&rsquo;s formula give cos(α − β) and cos(α + β). Subtract the two:</p>
        <Formula display tex="\sin\alpha\,\sin\beta = \tfrac12\bigl(\cos(\alpha - \beta) - \cos(\alpha + \beta)\bigr)." />
        <p>Now put in α = kx and β = mx, with k and m positive whole numbers:</p>
        <Formula display tex="\begin{aligned}\sin kx\,\sin mx = \tfrac12\bigl(&\cos (k-m)x\\ &- \cos (k+m)x\bigr).\end{aligned}" />
        <p>
          A cosine that makes a whole number of turns between 0 and 2π averages to 0. If k and m differ, both cosines do that, so the average of the product is 0. If k = m, the first cosine is
          cos 0 = 1 all the time, and the average is 1/2.
        </p>
        <p>
          So if f is a finite sum of sine waves, multiplying by sin kx and averaging removes every wave except the k-th, and leaves half of its amount. That is why the formula doubles the
          average. On the dot product page, the shadow of u on v is (u·v)/(v·v) times v. Here the average plays the part of the dot product, and 1/2 is the wave&rsquo;s product with itself.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "The amount of sin 5x in the square wave",
      problem: <p>Compute b₅.</p>,
      solution: (
        <p>
          From π to 2π, both the signal and sin 5x change their sign compared with 0 to π, so both halves give the same area. One hump of sin 5x has area 2/5. Between 0 and π there are three humps up and two
          down, which leaves 2/5. Both halves together give 4/5, and dividing by π gives b₅ = 4/(5π) ≈ 0.2546.
        </p>
      ),
      sandbox: { view: "average", target: "square", k: 5 },
    },
    {
      title: "Two waves in the middle",
      problem: <p>How high is (4/π)(sin x + sin 3x/3) at x = π/2, and at x = π/4?</p>,
      solution: (
        <p>
          At π/2 it is (4/π)(1 − 1/3) = 8/(3π) ≈ 0.8488. At π/4 both sines are √2/2, so it is (4/π)(√2/2)(4/3) = 8√2/(3π) ≈ 1.200. That is the highest point of this sum.
        </p>
      ),
      sandbox: { ...SUM, target: "square", n: 2 },
    },
    {
      title: "Another famous sum",
      problem: <p>What does the triangle wave say at its top, x = π/2?</p>,
      solution: (
        <p>
          The signs of the amounts and of sin(kπ/2) cancel each other, so the value 1 at the top is (8/π²)(1 + 1/9 + 1/25 + …). The odd squares therefore give 1 + 1/9 + 1/25 + … = π²/8 ≈ 1.234.
        </p>
      ),
      sandbox: { ...SUM, target: "triangle", n: 5 },
    },
  ],

  pitfalls: [
    {
      mistake: <>Expecting enough waves to remove the overshoot.</>,
      fix: (
        <>
          The highest point tends to ≈ 1.179, not to 1. This is called the <em>Gibbs phenomenon</em>. Any fixed point beside the jump still ends up right, because the bump
          moves past it toward the jump.
        </>
      ),
    },
    {
      mistake: <>Asking what the sum is at the jump itself.</>,
      fix: <>At x = 0 every sine is 0, so every sum is exactly 0: the midpoint between −1 and 1.</>,
    },
    {
      mistake: <>Using the average itself as the amount.</>,
      fix: <>sin² averages 1/2, so the average gives only half. For the square wave and k = 5, the average is 2/(5π), and the amount is 4/(5π).</>,
    },
  ],

  check: [
    {
      question: <>How much of sin 6x is in the square wave, and how much in the sawtooth?</>,
      answer: <>None in the square wave, since 6 is even. In the sawtooth it is 2/(6π) = 1/(3π) ≈ 0.1061.</>,
    },
    {
      question: <>A signal jumps between 0 and 10 volts. About how high does a sum of many sine waves shoot?</>,
      answer: <>The signal is 5 V plus a square wave of height 5 V. The jump is 10 volts, and 9% of that is 0.9. So it reaches about 10.9 volts.</>,
    },
    {
      question: <>What is the average of 3 sin 2x · sin 2x over one period?</>,
      answer: <>3 times the average of sin² 2x, so 3/2.</>,
    },
  ],
};
