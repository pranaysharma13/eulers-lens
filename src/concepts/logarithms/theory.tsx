// Theory for the logarithms page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the Fb math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { LogState } from "./math";

export const theory: ConceptTheory<LogState> = {
  answer: (
    <p>
      Every number n on the rulers is marked at the distance log n from the 1. Sliding adds two lengths, and log 3 + log 4 = log 12. So the mark at that
      place says <strong>12</strong>.
    </p>
  ),

  definition: (
    <>
      <p>
        Take a base b &gt; 0 with b ≠ 1, and a number x &gt; 0. The logarithm of x to the base b is the exponent that turns b into x:
      </p>
      <Formula display tex={(c) => `\\log_{${c("vector", "b")}} ${c("output", "x")} = ${c("input", "y")} \\quad\\text{means}\\quad ${c("vector", "b")}^{${c("input", "y")}} = ${c("output", "x")}.`} />
      <p>There is exactly one such y for every x &gt; 0. For all positive x and y, and every number r:</p>
      <Formula display tex="\begin{gathered} \log_b(xy) = \log_b x + \log_b y \\[4pt] \log_b \frac{x}{y} = \log_b x - \log_b y \\[4pt] \log_b(x^r) = r \log_b x \end{gathered}" />
      <p>Another base only changes the unit of the count. With a second base a:</p>
      <Formula display tex="\log_b x = \frac{\log_a x}{\log_a b}" />
      <p>
        Three bases are common: 2 counts doublings, 10 counts factors of ten, and e ≈ 2.718 gives the <em>natural logarithm</em>, written ln. On this page,
        log without a base means log₁₀. Some books use it for ln, so check which one is meant.
      </p>
    </>
  ),

  why: {
    title: "Why products become sums",
    collapsed: true,
    body: (
      <>
        <p>Let <Formula tex="m = \log_b x" /> and <Formula tex="n = \log_b y" />. By definition that means</p>
        <Formula display tex={(c) => `${c("vector", "b")}^{${c("input", "m")}} = x, \\qquad ${c("vector", "b")}^{${c("input", "n")}} = y.`} />
        <p>Multiply the two. The rule for powers says that the exponents add:</p>
        <Formula display tex={(c) => `xy = ${c("vector", "b")}^{${c("input", "m")}} \\cdot ${c("vector", "b")}^{${c("input", "n")}} = ${c("vector", "b")}^{${c("input", "m + n")}}`} />
        <p>
          So the exponent that turns b into xy is m + n, and that is the claim. Dividing gives the difference in the same way. For a power, xʳ is b to the
          power mr, so its logarithm is r times m.
        </p>
        <p>
          For the change of base, start from x = bᵐ and take the logarithm to the base a on both sides: <Formula tex="\log_a x = m \log_a b" />. Divide by <Formula tex="\log_a b" />, which is not 0 because b ≠ 1.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "A scale of factors",
      problem: (
        <p>Someone invents a scale for shaking tables. One point more always means 10 times as much shaking. How do a 5 and a 7 compare?</p>
      ),
      solution: <p>Two points are two factors of ten, so the 7 stands for 10 · 10 = 100 times as much as the 5. Such a scale shows logarithms, not amounts.</p>,
      sandbox: { view: "one", base: "10", x: 100_000_000 },
    },
    {
      title: "When does 5% a year double your money?",
      problem: <p>Savings are multiplied by 1.05 every year. Find t with 1.05ᵗ = 2.</p>,
      solution: (
        <>
          <p>Take ln on both sides. The exponent comes down as a factor: t · ln 1.05 = ln 2.</p>
          <Formula display tex="t = \frac{\ln 2}{\ln 1.05} \approx 14.21" />
          <p>If interest is added once a year, the money has first at least doubled after 15 years.</p>
        </>
      ),
    },
    {
      title: "The length of 2¹⁰⁰",
      problem: <p>How many digits does 2¹⁰⁰ have?</p>,
      solution: (
        <p>
          log 2¹⁰⁰ = 100 · log 2 ≈ 30.10. So 2¹⁰⁰ is between 10³⁰, the smallest number with 31 digits, and 10³¹, the smallest with 32. It has 31 digits.
        </p>
      ),
      sandbox: { view: "one", base: "10", x: 2_000_000 },
    },
  ],

  pitfalls: [
    {
      mistake: <>Splitting a sum: log(a + b) = log a + log b.</>,
      fix: <>The rule is for products. log(10 + 10) = log 20 ≈ 1.301, but log 10 + log 10 = 2, which is log 100.</>,
    },
    {
      mistake: <>Looking for the logarithm of 0 or of a negative number.</>,
      fix: <>A positive base to any real power is positive, so no exponent gives 0 or less. Numbers between 0 and 1 are fine: their logs are negative when the base is above 1.</>,
    },
    { mistake: <>Dividing instead of counting: log₂ 10 = 10/2 = 5.</>, fix: <>Five doublings already make 32. log₂ 10 ≈ 3.322.</> },
  ],

  check: [
    { question: <>What is log₂(1/8)?</>, answer: <>−3, because 2⁻³ = 1/8. Three halvings lead from 1 to 1/8.</> },
    {
      question: <>You know that log 2 ≈ 0.3010. What is log 5?</>,
      answer: <>5 = 10/2, so log 5 = log 10 − log 2 ≈ 1 − 0.3010 = 0.6990.</>,
    },
    {
      question: <>With a = b = 2, log(a + b) = log a + log b is true. Why doesn&rsquo;t that save the first pitfall?</>,
      answer: <>Because 2 + 2 happens to be 2 · 2. The two sides agree only when a + b = ab. One pair that fits doesn&rsquo;t make a rule.</>,
    },
  ],
};
