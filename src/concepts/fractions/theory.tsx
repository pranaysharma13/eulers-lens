// Theory for the fractions page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the Fa math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { FracState } from "./math";

export const theory: ConceptTheory<FracState> = {
  answer: (
    <p>
      5/8 is bigger, by exactly <strong>1/40</strong>. On a grid of 40ths, 5/8 = 25/40 and 3/5 = 24/40.
    </p>
  ),

  definition: (
    <>
      <p>
        Take whole numbers a and b with b &gt; 0. The fraction a/b is the point you reach from 0 by a steps of length 1/b, to the left if a is negative.
        Two fractions name the same point exactly when
      </p>
      <Formula display tex={(c) => `${c("input", "\\frac{a}{b}")} = ${c("vector", "\\frac{c}{d}")} \\quad\\text{means}\\quad ad = bc.`} />
      <p>To add, use a grid that fits both. To multiply, take a/b of c/d: cut it into b equal parts and count a of them.</p>
      <Formula
        display
        tex={(c) => `\\begin{gathered} ${c("input", "\\frac{a}{b}")} + ${c("vector", "\\frac{c}{d}")} = ${c("output", "\\frac{ad + bc}{bd}")} \\\\[6pt] ${c("input", "\\frac{a}{b}")} \\cdot ${c("vector", "\\frac{c}{d}")} = ${c("output", "\\frac{ac}{bd}")} \\end{gathered}`}
      />
      <p>
        <strong>As a decimal.</strong> Take a fraction in lowest terms. Its decimal ends exactly when the denominator has no prime factors other than 2 and
        5, because only then does it divide 10, 100, 1000 or a later power of ten. Otherwise the digits repeat forever: a long division has only
        finitely many possible remainders, so one must come back.
      </p>
      <p>
        Numbers that can be written as a/b are called <em>rational</em>. √2 is a point on the line that is not rational. What it takes to describe{" "}
        <em>every</em> point of the line is a story for a later page.
      </p>
    </>
  ),

  why: {
    title: "Why √2 is not a fraction",
    collapsed: true,
    body: (
      <>
        <p>
          Suppose it were one. Then we could write √2 = a/b in lowest terms, so that a and b are not both even. Square both sides and multiply by b²:
        </p>
        <Formula display tex="a^2 = 2b^2" />
        <p>
          So a² is even. An odd number times an odd number is odd, so a itself must be even. Write a = 2k. Then 4k² = 2b², and dividing by 2 gives
        </p>
        <Formula display tex="2k^2 = b^2" />
        <p>
          Now b² is even, so b is even too, for the same reason. But then a and b are both even, and a/b was not in lowest terms after all. The two
          statements contradict each other. So there is no such fraction, not even one with a million digits on top.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "Two thirds of a recipe",
      problem: <p>A recipe for 6 people needs 3/4 of a liter of milk. How much do you need for 4 people?</p>,
      solution: <p>4 people need 4/6 = 2/3 of the recipe. And 2/3 × 3/4 = 6/12 = 1/2, so half a liter.</p>,
      sandbox: { view: "two", op: "mul", p: { n: 2, d: 3 }, q: { n: 3, d: 4 }, zoom: 1, slide: 1 },
    },
    {
      title: "3/8 as a percentage",
      problem: <p>Three of eight seats are taken. What percentage is that?</p>,
      solution: (
        <p>
          Percent means hundredths, but 8 doesn&rsquo;t divide 100. It does divide 1000: 3/8 = 375/1000 = 0.375. That is 37.5 hundredths, so 37.5%.
        </p>
      ),
    },
    {
      title: "One third as a decimal",
      problem: <p>Why does a calculator show 0.3333333 for 1/3?</p>,
      solution: (
        <p>
          Divide 1 by 3: every step leaves the remainder 1 again, so the digit 3 never stops. A calculator has to cut it off. Three times 0.3333333 is
          0.9999999, not 1, so what it shows is close to 1/3 but not equal to it: 1/3 ≈ 0.3333333.
        </p>
      ),
      sandbox: { view: "two", op: "cmp", p: { n: 1, d: 3 }, q: { n: 3, d: 10 }, zoom: 10, slide: 1, grid: false },
    },
  ],

  pitfalls: [
    {
      mistake: <>Adding tops and bottoms: 1/2 + 1/3 = 2/5.</>,
      fix: <>2/5 is less than the 1/2 you started with, so it can&rsquo;t be the sum. On a shared grid, 3/6 + 2/6 = 5/6.</>,
    },
    {
      mistake: <>Thinking that a bigger denominator makes a bigger fraction.</>,
      fix: <>More parts means smaller parts: 1/8 is less than 1/5. Only the top and bottom together tell you the size.</>,
    },
    {
      mistake: <>Canceling inside a sum: (2 + 3)/3 = 2.</>,
      fix: <>(2 + 3)/3 is 5/3. You may only cancel a factor of the whole top and the whole bottom, as in (2 × 3)/3 = 2.</>,
    },
  ],

  check: [
    {
      question: <>Which is bigger, 4/7 or 5/9?</>,
      answer: <>4/7. On a grid of 63rds it is 36/63 against 35/63, so the gap is 1/63.</>,
    },
    {
      question: <>Does the decimal of 7/20 end? And that of 7/12?</>,
      answer: <>20 = 2 × 2 × 5, so it ends: 7/20 = 0.35. 12 has the prime factor 3, so 7/12 = 0.58333… never ends.</>,
    },
    {
      question: <>Is there a smallest fraction greater than 0?</>,
      answer: <>No. Whichever one you name, half of it is smaller and still greater than 0.</>,
    },
  ],
};
