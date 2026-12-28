// Theory for the exponential growth page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the Fb math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { GrowthState } from "./math";

export const theory: ConceptTheory<GrowthState> = {
  answer: (
    <p>
      After <strong>27</strong> doublings: 2²⁷ cents are $1,342,177.28. After 26 doublings it is only $671,088.64.
    </p>
  ),

  definition: (
    <>
      <p>Take a base b &gt; 0. For a whole number n ≥ 1, bⁿ is the product of n factors b. Counting factors gives the main rule:</p>
      <Formula display tex={(c) => `${c("vector", "b")}^{${c("input", "m")}} \\cdot ${c("vector", "b")}^{${c("input", "n")}} = ${c("vector", "b")}^{${c("input", "m + n")}}`} />
      <p>The other exponents are defined so that this rule goes on working:</p>
      <Formula
        display
        tex={(c) => `\\begin{gathered} ${c("vector", "b")}^{${c("input", "0")}} = 1, \\qquad ${c("vector", "b")}^{${c("input", "-n")}} = \\frac{1}{${c("vector", "b")}^{${c("input", "n")}}}, \\\\[6pt] ${c("vector", "b")}^{${c("input", "1/n")}} = \\sqrt[n]{${c("vector", "b")}} \\end{gathered}`}
      />
      <p>
        So b to the power m/n is a product of m factors, each the n-th root of b. An exponent such as √2 is not a fraction, but fractions just below and just
        above it give values that close in on one number, and that number is the power. Why there is only one is a story for a later page.
      </p>
      <p>
        <strong>Exponential growth</strong> starts at a value A &gt; 0 and multiplies by b in every step, so after t steps it is A · bᵗ. It grows if b &gt; 1 and
        shrinks if b &lt; 1. A growth of p percent per step means b = 1 + p/100.
      </p>
      <p>
        <strong>The number e.</strong> A favorite base is e ≈ 2.718. It is a growth factor like any other, and e⁻¹ = 1/e ≈ 0.3679. Where it comes from is
        told on the page about{" "}
        <Link href="/concepts/eulers-formula" className="underline underline-offset-4">
          Euler&rsquo;s formula
        </Link>
        .
      </p>
    </>
  ),

  why: {
    title: "Why b⁰ = 1, and why the line never catches up",
    collapsed: true,
    body: (
      <>
        <p>
          <strong>The zero and negative exponents.</strong> We want the rule to hold for all whole numbers. Then b⁰ · b = b⁰⁺¹ = b, and dividing by b
          leaves b⁰ = 1. Next, b⁻ⁿ · bⁿ = b⁻ⁿ⁺ⁿ = b⁰ = 1, so b⁻ⁿ must be 1/bⁿ. There was no other choice. For half a step, b to the power 1/2 times
          itself must be b, and the positive number that does this is √b.
        </p>
        <p>
          <strong>The race.</strong> Let D be the cent&rsquo;s value on day n, in dollars. The daily payments add up to 1000n. Suppose the cent is ahead on
          some day n ≥ 1, so D &gt; 1000n. On the next day it is worth 2D, and
        </p>
        <Formula display tex="\begin{aligned} 2D &> 2000n = 1000n + 1000n \\ &\ge 1000n + 1000 = 1000(n + 1). \end{aligned}" />
        <p>
          So it is ahead on the next day as well, and on every day after that. It is ahead on day 22, so it stays ahead from there. (The step needs n ≥ 1. On
          day 0 the cent is ahead too, 1 cent against nothing, but not on day 1.)
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "A month of doubling",
      problem: <p>How much is the cent worth after 30 doublings?</p>,
      solution: (
        <p>
          2³⁰ = 2²⁷ · 2³, so it is 8 times the value after 27 doublings: 8 · $1,342,177.28 = $10,737,418.24.
        </p>
      ),
      sandbox: { start: 0.01, factor: 2, n: 30, line: 1000 },
    },
    {
      title: "Ten years at 5%",
      problem: <p>Savings grow by 5% every year. By how many percent do they grow in 10 years?</p>,
      solution: (
        <p>
          The factor is 1.05¹⁰ ≈ 1.6289, so they grow by ≈ 62.89%. Ten times 5% would be only 50%. The rest is interest on earlier interest.
        </p>
      ),
      sandbox: { start: 1, factor: 1.05, n: 10, line: 0 },
    },
    {
      title: "A half-life of 8 days",
      problem: <p>Half of a substance decays every 8 days. How much is left after 24 days, and after 4 days?</p>,
      solution: (
        <p>
          24 days are 3 half-lives, so (1/2)³ = 1/8 is left. 4 days are half of a half-life, so the factor is the square root of 1/2, which is ≈ 0.7071.
          About 71% is left, not 75%.
        </p>
      ),
      sandbox: { start: 100, factor: 0.5, n: 3, line: 0 },
    },
  ],

  pitfalls: [
    { mistake: <>Reading 2³ as 2 · 3 = 6.</>, fix: <>The exponent counts factors: 2³ = 2 · 2 · 2 = 8.</> },
    {
      mistake: <>Adding exponents when powers are added: 2³ + 2⁴ = 2⁷.</>,
      fix: <>The rule is for products. 2³ + 2⁴ = 8 + 16 = 24, while 2³ · 2⁴ = 2⁷ = 128.</>,
    },
    {
      mistake: <>Not minding the parentheses in a power of a power.</>,
      fix: (
        <>
          (2³)² = 8² = 64, which is 2⁶. But 2 to the power 3² is 2⁹ = 512.
        </>
      ),
    },
    { mistake: <>Adding up the percentages: 5% a year for 10 years makes 50%.</>, fix: <>Each year multiplies by 1.05, so it is ≈ 62.89%, as in the example above.</> },
  ],

  check: [
    { question: <>What is 5⁻²?</>, answer: <>1/5² = 1/25 = 0.04. It is small, but it is not negative.</> },
    {
      question: <>Something grows by 10% and then shrinks by 10%. Is it back at the start?</>,
      answer: <>No. 1.1 · 0.9 = 0.99, so 1% is missing. To undo × 1.1 you must divide by 1.1.</>,
    },
    {
      question: <>For which whole numbers n ≥ 0 is 2ⁿ bigger than n²?</>,
      answer: (
        <>
          For all except 2, 3 and 4. They tie at 2 and 4, and at 3 it is 8 against 9. At 5 it is 32 against 25. From then on 2ⁿ doubles at every step, while n²
          doesn&rsquo;t: (n + 1)² &lt; 2n² for n ≥ 3.
        </>
      ),
    },
  ],
};
