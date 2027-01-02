// Theory for sequences and sums. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the A3 math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import { CubesPicture } from "./CubesPicture";
import type { SeqState } from "./math";

const link = "underline underline-offset-4";

export const theory: ConceptTheory<SeqState> = {
  answer: (
    <p>
      <strong>820 blocks.</strong> Two such staircases make a rectangle of 40 × 41 = 1,640 blocks, and one is half of that.
    </p>
  ),

  definition: (
    <>
      <p>
        <strong>Steady steps</strong> (arithmetic sequence): the first term is a, and each step adds d. Term n is
      </p>
      <Formula display tex={(c) => `a_n = ${c("point", "a")} + (n - 1)\\,${c("input", "d")}`} />
      <p>and the sum of the first n terms is their number times the average of the first and the last:</p>
      <Formula display tex={(c) => `\\begin{aligned} ${c("area", "S_n")} &= n \\cdot \\frac{${c("point", "a")} + a_n}{2} \\\\[4pt] ${c("area", "1 + 2 + \\dots + n")} &= \\frac{n(n+1)}{2} \\end{aligned}`} />
      <p>
        <strong>Steady factors</strong> (geometric sequence): each step multiplies by q. For q ≠ 1,
      </p>
      <Formula display tex={(c) => `a_n = ${c("point", "a")}\\,${c("input", "q")}^{n-1}, \\qquad ${c("area", "S_n")} = ${c("point", "a")} \\cdot \\frac{${c("input", "q")}^n - 1}{${c("input", "q")} - 1}`} />
      <p>
        If q lies between −1 and 1, qⁿ shrinks toward 0, and the sums close in on a <strong>limit</strong>. This number is called the value of the endless sum:
      </p>
      <Formula display tex={(c) => `${c("point", "a")} + ${c("point", "a")}${c("input", "q")} + ${c("point", "a")}${c("input", "q")}^2 + \\dots = \\frac{${c("point", "a")}}{1 - ${c("input", "q")}}`} />
      <p>
        <strong>Sums that collapse.</strong> If every part is a difference of neighbors, only the two ends are left:
      </p>
      <Formula display tex="\begin{aligned} &(b_1 - b_0) + (b_2 - b_1) + \dots + (b_n - b_{n-1}) \\ &\quad = b_n - b_0 \end{aligned}" />
      <p>
        <strong>A short way to write sums.</strong> The sign Σ (a Greek S) says: put in k = 1, then k = 2, and so on up to the number on top, and add everything.
      </p>
      <Formula display tex="\sum_{k=1}^{4} k^2 = 1^2 + 2^2 + 3^2 + 4^2 = 30" />
    </>
  ),

  why: {
    title: "Why the two sums are so short",
    collapsed: true,
    body: (
      <>
        <p>
          <strong>Steady steps.</strong> Write the sum forward, and under it backward. Going right, the upper terms grow by d and the lower ones shrink by d. So each column has the same total as the first one, a + aₙ.
          There are n columns, and together they are twice the sum.
        </p>
        <p>
          <strong>Steady factors.</strong> Multiply the sum by q. Every term turns into the next one, so nearly the same numbers appear again, one place further on. Subtract:
        </p>
        <Formula display tex={(c) => `\\begin{aligned} ${c("area", "S_n")} &= ${c("point", "a")} + aq + \\dots + aq^{n-1} \\\\ q\\,${c("area", "S_n")} &= \\phantom{a + {}} aq + \\dots + aq^{n-1} + aq^n \\\\ q\\,${c("area", "S_n")} - ${c("area", "S_n")} &= aq^n - ${c("point", "a")} \\end{aligned}`} />
        <p>
          On the left you have (q − 1) · Sₙ. Divide by q − 1. That is allowed because q is not 1. With q = 1 all terms are the same, and the sum is simply n · a.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "Seats in a hall",
      problem: <p>A hall has 15 rows. The first has 20 seats, and each row has 2 more than the one in front of it. How many seats are there?</p>,
      solution: (
        <p>
          The last row is 14 steps after the first: 20 + 14 · 2 = 48. The average of first and last is 34. So there are 15 · 34 = <strong>510</strong> seats.
        </p>
      ),
    },
    {
      title: "Saving every year",
      problem: <p>At the start of every year you put $100 into an account that grows by 5% a year. How much is in it after 10 years?</p>,
      solution: (
        <>
          <p>The last $100 has grown for 1 year, the one before for 2, and the first for 10. That is a sum with the factor 1.05:</p>
          <Formula display tex="100 \cdot 1.05 \cdot \frac{1.05^{10} - 1}{1.05 - 1} \approx 1320.68" />
          <p>So it is about $1,320.68. You paid in $1,000, and the rest is interest.</p>
        </>
      ),
    },
    {
      title: "A decimal that never ends",
      problem: <p>Which fraction is 0.216216216…?</p>,
      solution: (
        <>
          <p>It is 0.216 + 0.000216 + … with the factor 1/1000. The factor is below 1, so the endless sum has a value:</p>
          <Formula display tex="\frac{0.216}{1 - 0.001} = \frac{216}{999} = \frac{8}{37}" />
          <p>
            That is why every repeating decimal is a fraction. The page on{" "}
            <Link href="/concepts/fractions" className={link}>
              fractions
            </Link>{" "}
            does the same with a trick.
          </p>
        </>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: "“The 10th term of 3, 7, 11, … is 3 + 10 · 4.”",
      fix: "You are at the first term before you take a step. To the 10th it is 9 steps: 3 + 9 · 4 = 39.",
    },
    {
      mistake: "“1 + 2 + 4 + … + 2ⁿ = 2ⁿ − 1.”",
      fix: "Look at the last term. The sum is one less than the next doubling, so it is 2ⁿ⁺¹ − 1. Up to 8 it is 15, not 7.",
    },
    {
      mistake: "“The formula with q − 1 works for every factor.”",
      fix: "For q = 1 it would be 0 divided by 0. Then all terms are the same, and the sum is n · a.",
    },
    {
      mistake: "“1, 2, 4, 8: the next one must be 16.”",
      fix: (
        <>
          A few terms never fix the rule. The aside on{" "}
          <Link href="/concepts/polynomials" className={link}>
            polynomials
          </Link>{" "}
          has a good rule that goes on with 15.
        </>
      ),
    },
  ],

  check: [
    { question: "What is the 10th term of 5, 8, 11, …?", answer: <p>32. Nine steps of 3 lead from 5 to 5 + 27. With ten steps you would get 35, and that is the 11th term.</p> },
    {
      question: "How much is 1/(1·2) + 1/(2·3) + … + 1/(99·100)?",
      answer: <p>99/100. The sum collapses to 1 − 1/100.</p>,
    },
  ],

  deeper: {
    methods: [
      {
        title: "Find the rule from the differences",
        body: (
          <>
            <p>Take 5, 8, 15, 26, 41. Write the differences below, and their differences below that:</p>
            <Formula display tex={(c) => `\\begin{array}{ccccccccc} 5 && 8 && 15 && 26 && 41 \\\\ & 3 && 7 && 11 && 15 & \\\\ && ${c("input", "4")} && ${c("input", "4")} && ${c("input", "4")} && \\end{array}`} />
            <p>
              The second differences are all 4. For n² they are 2, so this list contains 2n². Take 2n² away, which is 2, 8, 18, 32, 50. What is left is 3, 0, −3, −6, −9, and that has steady steps: 6 − 3n. Together:
            </p>
            <Formula display tex={(c) => `a_n = ${c("output", "2n^2 - 3n + 6")}`} />
            <p>This is the simplest rule that fits. Only if you know that the second differences stay 4 is it the right one.</p>
          </>
        ),
      },
      {
        title: "The sum of the squares, from a sum that collapses",
        body: (
          <>
            <p>You want 1² + 2² + … + n². Look at the cubes, because their differences contain squares:</p>
            <Formula display tex="(k+1)^3 - k^3 = 3k^2 + 3k + 1" />
            <p>Add this up for k = 1 to n. The left side collapses. Call the sum of the squares Q:</p>
            <Formula display tex={(c) => `(n+1)^3 - 1 = 3\\,${c("area", "Q")} + 3 \\cdot \\frac{n(n+1)}{2} + n`} />
            <p>Solve for Q:</p>
            <Formula display tex={(c) => `${c("area", "Q")} = \\frac{n(n+1)(2n+1)}{6}`} />
            <p>
              For n = 4 that is 4 · 5 · 9/6 = 30, as above. The page on the{" "}
              <Link href="/concepts/integral-as-area" className={link}>
                integral
              </Link>{" "}
              needs this formula for the area under a parabola.
            </p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: "A sequence has steady steps. Its 4th term is 10 and its 9th term is 30. What are its first and its 20th term?",
        answer: (
          <p>
            <strong>−2 and 74.</strong> From the 4th to the 9th term there are 5 steps, and they add 20. So one step adds 4. Three steps back from 10 is −2. Nineteen steps on from there is −2 + 76 = 74.
          </p>
        ),
      },
      {
        question: "64 teams play a knockout tournament: the loser of each game is out. How many games are there until one team is left?",
        answer: (
          <p>
            <strong>63.</strong> Round by round it is 32 + 16 + 8 + 4 + 2 + 1, one less than 64. Or in one sentence: each game sends one team home, and 63 teams must go home. The second way works for any number of teams.
          </p>
        ),
      },
      {
        question: "Can a full staircase, like the one in the question, have exactly 500 blocks?",
        answer: <p>No. With 31 columns it has 31 · 32/2 = 496 blocks, and with 32 it has 528. The number 500 lies in between.</p>,
      },
      {
        question: "10 + 8 + 6 + … = 24. How many terms are there?",
        answer: (
          <p>
            <strong>3 or 8.</strong> The sum of n terms is n(11 − n). That is 24 for n = 3 and for n = 8. Both are right: 10 + 8 + 6 = 24, and the next five terms, 4, 2, 0, −2 and −4, add up to 0.
          </p>
        ),
      },
    ],
    aside: {
      title: "Cubes add up to a square",
      body: (
        <>
          <p>Add up the first cubes: 1, then 1 + 8 = 9, then 1 + 8 + 27 = 36, then 100. These are all squares, and not any squares:</p>
          <Formula display tex="1^3 + 2^3 + 3^3 + 4^3 = (1 + 2 + 3 + 4)^2 = 100" />
          <CubesPicture />
          <p>
            Put borders around a corner block again, but make them thicker and thicker: 2 blocks, 3 blocks, 4 blocks. The border with thickness k adds exactly k³ blocks. To see it, say the square had the side s = 1 + 2 +
            … + (k − 1) = k(k − 1)/2 before. The border has two arms of k · s blocks and a corner of k², so it has 2ks + k² = k²(k − 1) + k² = k³. So it goes on like that forever, not only up to 4.
          </p>
        </>
      ),
    },
  },
};
