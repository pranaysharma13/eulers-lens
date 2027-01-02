// Theory for the logarithms page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the Fb or the A3 math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { LogState } from "./math";
import { TwentyAside } from "./TwentyAside";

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
      <p>
        <strong>Most logarithms are not fractions.</strong> Take log₂ 3, and say it were m/n with whole numbers m and n above 0. Then 2 to the power m/n would be 3, so 2ᵐ = 3ⁿ. But 2ᵐ is even and 3ⁿ is odd. So no fraction fits, and
        log₂ 3 ≈ 1.585 never ends and never repeats.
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
    {
      mistake: <>Writing log(x²) = 2 log x for every x.</>,
      fix: <>For x = −10 the left side is log 100 = 2, and the right side doesn&rsquo;t exist. For every x except 0 it is 2 log |x|.</>,
    },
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

  deeper: {
    methods: [
      {
        title: "The unknown is in two exponents",
        body: (
          <>
            <p>A small account has 100 followers and grows by 50% a month. A big one has 900 and grows by 20% a month. When does the small one catch up?</p>
            <p>After t months you want 100 · 1.5ᵗ = 900 · 1.2ᵗ. Bring the powers to one side first. They have the same exponent, so they become one power:</p>
            <Formula display tex={(c) => `\\left(\\frac{1.5}{1.2}\\right)^{${c("input", "t")}} = \\frac{900}{100} \\quad\\Longrightarrow\\quad 1.25^{${c("input", "t")}} = 9`} />
            <p>Now there is one exponent left, and a logarithm brings it down:</p>
            <Formula display tex={(c) => `${c("input", "t")} = \\frac{\\ln 9}{\\ln 1.25} \\approx 9.847`} />
            <p>So after 9 months it is still behind, and after 10 it is ahead: ≈ 5,767 followers against ≈ 5,573.</p>
          </>
        ),
      },
      {
        title: "Find a power from two points",
        body: (
          <>
            <p>You think that y = a · xᵏ, and you have measured the points (2, 12) and (8, 768). Divide the two equations, so that a cancels:</p>
            <Formula display tex={(c) => `\\begin{aligned} \\frac{768}{12} &= \\left(\\frac{8}{2}\\right)^{${c("input", "k")}} \\\\ 64 &= 4^{${c("input", "k")}} \\\\ ${c("input", "k")} &= \\log_4 64 = 3 \\end{aligned}`} />
            <p>Then a · 2³ = 12, so a = 1.5, and y = 1.5x³.</p>
            <p>
              Take logs on both sides, and you get log y = log a + k · log x. That is a line with the slope k. So if you draw x and y on two log rulers, every power becomes a straight line, and you can read the exponent from its{" "}
              <Link href="/concepts/slope" className="underline underline-offset-4">
                slope
              </Link>
              .
            </p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: "What is the first digit of 3⁵⁰?",
        answer: (
          <p>
            <strong>7.</strong> log 3⁵⁰ = 50 · log 3 ≈ 23.856. So 3⁵⁰ is 10²³ times 10 to the power ≈ 0.856, and that is ≈ 7.18. The whole part of a logarithm tells you the size, and the rest tells you the digits.
          </p>
        ),
      },
      {
        question: "What is log₄ 8?",
        answer: (
          <p>
            <strong>3/2.</strong> Count both in factors of 2: 8 is three of them and 4 is two. Check: 4 to the power 3/2 is 2³ = 8.
          </p>
        ),
      },
      {
        question: "Which is bigger, 2³⁰ or 10⁹?",
        answer: (
          <p>
            <strong>2³⁰.</strong> 2¹⁰ = 1,024 is a little more than 10³ = 1,000. Take both to the third power, and the order stays. With logarithms: 30 · log 2 ≈ 9.031, and that is above 9.
          </p>
        ),
      },
      {
        question: "On an ordinary ruler, 26 is halfway between 2 and 50. Which number is halfway on a log ruler?",
        answer: (
          <p>
            <strong>10.</strong> Halfway means the same factor on both sides: 2 · 5 = 10 and 10 · 5 = 50. It is the square root of 2 · 50 = 100.
          </p>
        ),
      },
      {
        question: "Where is the mistake? “0.9² is smaller than 0.9. So 2 log 0.9 < log 0.9. Divide by log 0.9, and you get 2 < 1.”",
        answer: (
          <p>
            0.9 is below 1, so log 0.9 is <strong>negative</strong>. Dividing an{" "}
            <Link href="/concepts/inequalities" className="underline underline-offset-4">
              inequality
            </Link>{" "}
            by a negative number flips the sign, and you get 2 &gt; 1.
          </p>
        ),
      },
    ],
    aside: {
      title: "Twenty questions",
      body: (
        <>
          <p>Think of a whole number from 1 to 1,000,000. Answer a few questions, and it will be found.</p>
          <TwentyAside />
          <p>
            Each answer cuts what is left in half. After 20 halvings at most one number is left, because 2²⁰ = 1,048,576 is above a million. With 19 questions it can&rsquo;t always work: there are only 2¹⁹ = 524,288
            different ways to answer them, and that is too few for a million numbers.
          </p>
          <p>
            So the number of questions is a logarithm: log₂ 1,000,000 ≈ 19.93, rounded up. That is why it grows so slowly. To find one person among 8 billion, 33 questions are enough, because 2³³ ≈ 8.59 billion.
          </p>
        </>
      ),
    },
  },
};
