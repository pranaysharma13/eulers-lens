// Theory for the fractions page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the Fa math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import { FitPicture } from "./FitPicture";
import type { FracState } from "./math";

const link = "underline underline-offset-4";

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
        <strong>Dividing</strong> asks how often one number fits into another. How often does 3/4 fit into 2?
      </p>
      <FitPicture />
      <p>
        Two whole pieces fit, and 1/2 is left over. Be careful here: that 1/2 is not half a piece. It is 2/3 <em>of a piece</em>, since a piece has three quarters and this is two of them. So the answer
        is 2 + 2/3 = 8/3.
      </p>
      <p>
        Here is the quick way. Into 1, the piece 3/4 fits 4/3 times, because 4/3 · 3/4 = 1. Into 2 it fits twice as often: 2 · 4/3 = 8/3. So to divide by a fraction (not 0), multiply by it upside down:
      </p>
      <Formula display tex={(c) => `${c("input", "\\frac{a}{b}")} \\div ${c("vector", "\\frac{c}{d}")} = ${c("input", "\\frac{a}{b}")} \\cdot ${c("vector", "\\frac{d}{c}")}`} />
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
      title: "Filling bottles",
      problem: <p>How many bottles of 3/4 of a liter can you fill with 6 liters of juice?</p>,
      solution: (
        <p>
          How often does 3/4 fit into 6? 6 ÷ 3/4 = 6 · 4/3 = 24/3 = 8 bottles. Check: 8 · 3/4 = 6. The answer is more than 6, and it should be, because each bottle holds less than a liter.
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
      fix: <>2/5 is less than the 1/2 you started with, so it can&rsquo;t be the sum. On a shared grid, 3/6 + 2/6 = 5/6. (What 2/5 does tell you is at the end of Going deeper.)</>,
    },
    {
      mistake: <>Thinking that a bigger denominator makes a bigger fraction.</>,
      fix: <>More parts means smaller parts: 1/8 is less than 1/5. Only the top and bottom together tell you the size.</>,
    },
    {
      mistake: <>Canceling inside a sum: (2 + 3)/3 = 2.</>,
      fix: <>(2 + 3)/3 is 5/3. You may only cancel a factor of the whole top and the whole bottom, as in (2 × 3)/3 = 2.</>,
    },
    {
      mistake: <>Splitting a sum in the denominator: 1/(2 + 3) = 1/2 + 1/3.</>,
      fix: <>The left side is 1/5, the right side is 5/6. A sum on top can be split, (2 + 3)/7 = 2/7 + 3/7, but one at the bottom can&rsquo;t. No two real numbers ever make 1/(a + b) = 1/a + 1/b true.</>,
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

  deeper: {
    methods: [
      {
        title: "Turn a repeating decimal into a fraction",
        body: (
          <>
            <p>
              Call the number x, and shift it until the endless parts line up. Then subtract, and they are gone. For x = 0.216216…, three digits repeat, so multiply by 1000:
            </p>
            <Formula display tex="\begin{aligned} 1000x &= 216.216216\ldots \\ x &= 0.216216\ldots \\ 999x &= 216 \end{aligned}" />
            <p>So x = 216/999. Both are divisible by 27, and x = 8/37.</p>
            <p>
              If other digits come first, shift twice. For x = 0.58333…, take 1000x = 583.333… and 100x = 58.333…. The difference is 900x = 525, so x = 525/900 = 7/12.
            </p>
            <p>
              A repeating decimal is an endless sum, here 0.216 + 0.000216 + …. Why such a sum has a value at all is told on{" "}
              <Link href="/concepts/sequences-and-sums" className={link}>
                sequences and sums
              </Link>
              .
            </p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: <>Is 0.999… (with endless 9s) equal to 1, or a little less?</>,
        answer: (
          <p>
            Equal. With x = 0.999…, 10x − x = 9.999… − 0.999… = 9, so x = 1. If there were a gap, it would be a number greater than 0. But the gap is less than 0.1, less than 0.01, less than 0.001 and so
            on, and no number greater than 0 is that small. They are two names for one point.
          </p>
        ),
      },
      {
        question: <>Is there a fraction between 5/7 and 3/4 with a denominator below 10?</>,
        answer: (
          <>
            <p>No. The simplest one is 8/11.</p>
            <p>
              Here is why. If p/q lies strictly between them, then 7p − 5q and 3q − 4p are both greater than 0, and they are whole numbers, so each is at least 1. Now 4(7p − 5q) + 7(3q − 4p) = q. So q is at
              least 4 + 7 = 11. And 8/11 does lie between: 5/7 = 55/77 &lt; 56/77 = 8/11, and 8/11 = 32/44 &lt; 33/44 = 3/4.
            </p>
          </>
        ),
      },
      {
        question: <>In 3/4 of an hour you walk 2/3 of the way. How long does the whole way take at the same pace?</>,
        answer: (
          <p>
            Time for the whole way × 2/3 = 3/4, so it is 3/4 ÷ 2/3 = 3/4 · 3/2 = 9/8 of an hour. That is 67.5 minutes. Check: one third of the way takes 22.5 minutes, and three of them are 67.5.
          </p>
        ),
      },
      {
        question: <>3/5 of a class play an instrument, and 2/3 of those are in the band. What fraction of the class is that?</>,
        answer: <p>2/3 · 3/5 = 6/15 = 2/5. In a class of 30 that is 18 with an instrument and 12 in the band.</p>,
      },
    ],
    aside: {
      title: "The wrong sum that means something",
      body: (
        <>
          <p>
            A basketball player scores on 1 of 2 shots in the first half, and on 1 of 3 in the second. Over the whole game that is 2 of 5. So here you do add the tops and the bottoms! But this is not the
            sum of 1/2 and 1/3. It is the score rate when both halves are thrown together.
          </p>
          <p>A rate like that always lies between the two rates you started with:</p>
          <Formula display tex="\frac{1}{3} < \frac{2}{5} < \frac{1}{2}" />
          <p>
            It can&rsquo;t be better than the better half or worse than the worse one. The same trick finds a fraction between any two: between 5/7 and 3/4 it gives 8/11. But how close it lies to each one depends
            on the denominators. So write 1/2 as 50/100, and you get 51/103 instead. For how counts like these become{" "}
            <Link href="/concepts/conditional-probability" className={link}>
              probabilities
            </Link>
            , it matters what you divide by.
          </p>
        </>
      ),
    },
  },
};
