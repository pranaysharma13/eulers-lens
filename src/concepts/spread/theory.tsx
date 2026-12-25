// Theory for the spread page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 4a math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { SpreadState } from "./math";

export const theory: ConceptTheory<SpreadState> = {
  answer: (
    <p>
      <strong>Its standard deviation is exactly 5 times as big</strong>: 5√2 ≈ 7.071 minutes for bus B and √2 ≈ 1.414 minutes for bus A.
      The range (20 and 4) and the average distance from the mean (6 and 1.2) also give 5 here, because every distance is 5 times as
      big. The variance (50 and 2) gives 25, because it measures areas.
    </p>
  ),

  definition: (
    <>
      <p>
        For n numbers x₁, …, xₙ with mean μ, the <em>variance</em> σ² is the average squared distance from the mean, and the{" "}
        <em>standard deviation</em> σ is its square root:
      </p>
      <Formula display tex={(c) => `\\sigma^2 = \\frac{1}{n}\\sum_{i=1}^{n} ${c("area", `(x_i - ${c("output", "\\mu")})^2`)}, \\qquad ${c("vector", "\\sigma")} = \\sqrt{\\sigma^2}.`} />
      <p>
        σ has the same unit as the data. It is never negative, and it is 0 only when all the numbers are equal. This version describes
        the numbers you have, all of them, so it divides by n.
      </p>
      <p>
        Adding the same number to every value leaves σ alone. Multiplying every value by k multiplies σ by |k| and the variance by k².
      </p>
    </>
  ),

  why: {
    title: "Why: a shortcut for the variance, and the shift and stretch rules",
    collapsed: true,
    body: (
      <>
        <p>
          <strong>The shortcut.</strong> Multiply out each square and average the three parts. The average of the xᵢ is μ, so the middle
          part averages to 2μ · μ:
        </p>
        <Formula display tex={(c) => `\\begin{aligned} \\frac1n\\sum &(x_i - ${c("output", "\\mu")})^2 \\\\[4pt] &= \\frac1n\\sum x_i^2 - 2${c("output", "\\mu")}\\cdot${c("output", "\\mu")} + ${c("output", "\\mu")}^2 \\\\[4pt] &= \\frac1n\\sum x_i^2 - ${c("output", "\\mu")}^2. \\end{aligned}`} />
        <p>In words: the variance is the mean of the squares minus the square of the mean.</p>
        <p>
          <strong>Shift.</strong> If every value becomes xᵢ + c, the mean becomes μ + c. Each distance is (xᵢ + c) − (μ + c) = xᵢ − μ, the
          same as before.
        </p>
        <p>
          <strong>Stretch.</strong> If every value becomes k·xᵢ, the mean becomes kμ and each distance becomes k(xᵢ − μ). The squares grow by
          k², so their average does too, and the square root of k² is |k|.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "By the definition",
      problem: <p>Find the standard deviation of 17, 18, 19 and 22.</p>,
      solution: (
        <p>
          The mean is 76/4 = 19. The distances are −2, −1, 0 and 3, with squares 4, 1, 0 and 9. The variance is 14/4 = 7/2, so σ = √(7/2) =
          √14/2 ≈ 1.871.
        </p>
      ),
      sandbox: { a: [17, 18, 19, 22], showB: false },
    },
    {
      title: "By the shortcut",
      problem: <p>Find the standard deviation of 1, 2, 3 and 6.</p>,
      solution: (
        <p>
          The mean is 12/4 = 3 and the mean of the squares is (1 + 4 + 9 + 36)/4 = 50/4 = 12.5. The variance is 12.5 − 3² = 3.5, so σ ≈ 1.871
          again. No surprise: these are the numbers from example 1, each 16 smaller.
        </p>
      ),
    },
    {
      title: "Changing the unit",
      problem: <p>What are bus A&rsquo;s variance and standard deviation in seconds?</p>,
      solution: (
        <p>
          Every time is multiplied by 60. The standard deviation becomes 60√2 ≈ 84.85 seconds, and the variance 60² · 2 = 7200 square
          seconds.
        </p>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>Reading the variance as minutes: &ldquo;bus B is typically 50 minutes off&rdquo;.</>,
      fix: <>50 is in square minutes. Take the square root first: about 7 minutes.</>,
    },
    {
      mistake: <>Thinking the standard deviation is the average distance from the mean.</>,
      fix: (
        <>
          It is close, but not the same. For bus A the average distance is (2 + 1 + 0 + 1 + 2)/5 = 1.2, and σ ≈ 1.414. Squaring gives far dots
          more weight, so σ is never the smaller one.
        </>
      ),
    },
    {
      mistake: <>Mixing up two formulas: some calculators and textbooks divide by n − 1.</>,
      fix: (
        <>
          That version estimates the spread of a large group from a small sample of it. To describe the numbers in front of you, divide by
          n. A later page explains the difference.
        </>
      ),
    },
  ],

  check: [
    {
      question: <>What is the standard deviation of 7, 7 and 7?</>,
      answer: <>0. Every value is the mean, so every distance is 0.</>,
    },
    {
      question: <>Every price in a shop doubles. What happens to the standard deviation and the variance of the prices?</>,
      answer: <>The standard deviation doubles and the variance is 4 times as big.</>,
    },
    {
      question: <>Can the standard deviation be bigger than the range?</>,
      answer: <>No. The mean lies between the smallest and the largest value, so no distance from it is bigger than the range. The average square can&rsquo;t be bigger than the largest one.</>,
    },
  ],
};
