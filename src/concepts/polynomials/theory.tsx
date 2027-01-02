// Theory for polynomials. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact, and each one is checked by the A3 math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import { FifthTermPicture } from "./FifthTermPicture";
import type { PolyState } from "./math";

const link = "underline underline-offset-4";

export const theory: ConceptTheory<PolyState> = {
  answer: (
    <p>
      <strong>−10.</strong> The curve is ½(x + 2)(x − 1)(x − 5), and no other cubic has these three roots and passes through (0, 5). At x = 3 that gives ½ · 5 · 2 · (−2) = −10.
    </p>
  ),

  definition: (
    <>
      <p>
        A <strong>polynomial</strong> of degree n is a sum of powers of x with whole-number exponents from 0 to n, where the number in front of xⁿ is not 0:
      </p>
      <Formula display tex={(c) => `p(x) = ${c("output", "a_n")}x^n + a_{n-1}x^{n-1} + \\dots + a_1x + a_0`} />
      <p>
        A <strong>root</strong> is a number r with p(r) = 0. These facts hold for every polynomial of degree n ≥ 1:
      </p>
      <ul className="list-disc space-y-2 pl-6">
        <li>
          <strong>The remainder is the value.</strong> Divide p by x − r. What is left over is the number p(r):
          <Formula display tex={(c) => `p(x) = (x - ${c("input", "r")})\\,q(x) + ${c("output", `p(${c("input", "r")})`)}`} />
        </li>
        <li>
          <strong>Roots are factors.</strong> So r is a root exactly when x − r divides p with nothing left over.
        </li>
        <li>
          <strong>At most n roots,</strong> also when a double root counts twice and a triple root three times.
        </li>
        <li>
          <strong>Cross or touch.</strong> If the factor x − r appears an even number of times, the curve touches the axis at r. If it appears an odd number of times, the curve crosses.
        </li>
        <li>
          <strong>The ends.</strong> Far from 0 the curve goes up or down like its highest power alone. An odd degree sends the ends in opposite directions, an even degree in the same one.
        </li>
      </ul>
      <p>
        <strong>Sum and product of the roots.</strong> Multiply out a(x − r)(x − s) and a(x − r)(x − s)(x − t), and compare with the usual form:
      </p>
      <Formula display tex={(c) => `\\begin{aligned} &ax^2 + bx + c: \\\\ &\\quad ${c("input", "r + s")} = -\\tfrac{b}{a}, \\quad ${c("input", "rs")} = \\tfrac{c}{a} \\\\[6pt] &ax^3 + bx^2 + cx + d: \\\\ &\\quad ${c("input", "r + s + t")} = -\\tfrac{b}{a}, \\quad ${c("input", "rst")} = -\\tfrac{d}{a} \\end{aligned}`} />
    </>
  ),

  why: {
    title: "Why a root is a factor, and why there are at most n",
    collapsed: true,
    body: (
      <>
        <p>
          Take p(x) and subtract the number p(r). The constant cancels, and every other part turns into a number times a difference like x² − r² or x³ − r³. Each of these contains the factor x − r:
        </p>
        <Formula display tex={(c) => `\\begin{aligned} x^2 - r^2 &= ${c("input", "(x - r)")}(x + r) \\\\ x^3 - r^3 &= ${c("input", "(x - r)")}(x^2 + rx + r^2) \\end{aligned}`} />
        <p>
          It goes on like this for higher powers. So p(x) − p(r) = (x − r)·q(x), and q has one degree less. That is the first fact. If p(r) = 0, it says p(x) = (x − r)·q(x), which is the second.
        </p>
        <p>
          Now let s be another root. Then 0 = p(s) = (s − r)·q(s), and s − r is not 0, so s is a root of q. Take out x − s as well, and so on. Every step lowers the degree by 1. After n steps only a number is left,
          and it isn&rsquo;t 0. So there can&rsquo;t be one more root.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "A remainder without dividing",
      problem: <p>What is left over when you divide x³ − 3x + 7 by x − 2?</p>,
      solution: (
        <p>
          Put in x = 2: 8 − 6 + 7 = <strong>9</strong>. So you know the remainder without doing the division. If you do it, you get x³ − 3x + 7 = (x − 2)(x² + 2x + 1) + 9.
        </p>
      ),
    },
    {
      title: "Make it a factor",
      problem: <p>For which number k is x + 1 a factor of x³ + kx² − 4?</p>,
      solution: (
        <p>
          x + 1 belongs to the root −1. So the value at −1 must be 0: −1 + k − 4 = 0, and <strong>k = 5</strong>.
        </p>
      ),
    },
    {
      title: "Factor a cubic",
      problem: <p>Write x³ − 4x² + x + 6 as a product.</p>,
      solution: (
        <>
          <p>
            Look for one root first. If a whole number r is a root, then 6 = −r(r² − 4r + 1), so r divides 6. Try 1, −1, 2 and so on. 1 gives 4, but −1 gives −1 − 4 − 1 + 6 = 0.
          </p>
          <p>Divide by x + 1. A parabola is left, and you can factor it:</p>
          <Formula display tex="\begin{aligned} x^3 - 4x^2 + x + 6 &= (x + 1)(x^2 - 5x + 6) \\ &= (x + 1)(x - 2)(x - 3) \end{aligned}" />
        </>
      ),
      sandbox: { look: "free", n: 3, r1: -1, r2: 2, r3: 3, a: 1, level: 0 },
    },
  ],

  pitfalls: [
    {
      mistake: "“x − 3 is a factor, so −3 is a root.”",
      fix: "The factor is 0 when x is +3. So the root is 3.",
    },
    {
      mistake: "“The roots are −2, 1 and 5, so it is (x + 2)(x − 1)(x − 5).”",
      fix: "Any number may still stand in front. You need one more point to find it.",
    },
    {
      mistake: "“A cubic crosses the axis three times.”",
      fix: "At most three times. It crosses at least once, because its ends go in opposite directions. The curve of x³ + 1 crosses only at −1.",
    },
    {
      mistake: "“I can take out x − 1 from x³ + 1.”",
      fix: "Only roots give factors. At 1 the value is 2, so 2 is left over: x³ + 1 = (x − 1)(x² + x + 1) + 2.",
    },
  ],

  check: [
    { question: "Which root belongs to the factor x + 4?", answer: <p>−4, because −4 + 4 = 0.</p> },
    { question: "You multiply a cubic and a parabola. What is the degree of the product?", answer: <p>5. The highest powers are multiplied: x³ · x² = x⁵. The degrees add, they don&rsquo;t multiply.</p> },
    {
      question: "How often can a slanted line y = mx + b meet a cubic?",
      answer: <p>At most three times. Where they meet, p(x) − mx − b is 0. That is a cubic again, so it has at most three roots.</p>,
    },
  ],

  deeper: {
    methods: [
      {
        title: "Divide by x − r in a small table",
        body: (
          <>
            <p>Divide 2x³ − 7x² + 5 by x − 3. Write down only the numbers in front of the powers, with a 0 for the missing x. Bring the first one down. Then, again and again: times 3, and add to the next one.</p>
            <Formula display tex={(c) => `\\begin{array}{r|rrrr} ${c("input", "3")} & 2 & -7 & 0 & 5 \\\\ & & 6 & -3 & -9 \\\\ \\hline & 2 & -1 & -3 & ${c("output", "-4")} \\end{array}`} />
            <p>
              The last number is the remainder, and the others belong to what is left: 2x³ − 7x² + 5 = (x − 3)(2x² − x − 3) − 4. It works because of how a product with x − 3 is multiplied out: each new number is the
              old one plus 3 times the one before.
            </p>
            <p>So the same table finds the value at 3, which is −4. With a 0 at the end you have found a root.</p>
          </>
        ),
      },
      {
        title: "Find roots that are fractions",
        body: (
          <>
            <p>
              Take 3x³ − 4x² − 17x + 6. Say the fraction m/n, in lowest terms, is a root. Put it in and multiply by n³:
            </p>
            <Formula display tex={(c) => `3${c("input", "m")}^3 - 4${c("input", "m")}^2${c("output", "n")} - 17${c("input", "m")}${c("output", "n")}^2 + 6${c("output", "n")}^3 = 0`} />
            <p>
              All parts but the last contain m, so m divides 6n³. It shares no factor with n, so m divides 6. In the same way n divides 3. That leaves 12 candidates: ±1, ±2, ±3, ±6, ±1/3 and ±2/3.
            </p>
            <p>
              −2 works: −24 − 16 + 34 + 6 = 0. Divide, and 3x² − 10x + 3 = (3x − 1)(x − 3) is left. So the roots are −2, 1/3 and 3. The list only says where a <em>fraction</em> could be. A root like √2 is never on it.
            </p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: "A cubic starts with x³ and has the value 4 at x = 1, at x = 2 and at x = 3. What is its value at 5?",
        answer: (
          <p>
            <strong>28.</strong> Subtract 4, and you have a cubic with the roots 1, 2 and 3. So p(x) = (x − 1)(x − 2)(x − 3) + 4, and p(5) = 4 · 3 · 2 + 4 = 28.
          </p>
        ),
      },
      {
        question: (
          <>
            What is left over when you divide <Formula tex="x^{100} + 1" /> by x + 1?
          </>
        ),
        answer: (
          <p>
            <strong>2.</strong> The remainder is the value at −1, and (−1)¹⁰⁰ + 1 = 1 + 1.
          </p>
        ),
      },
      {
        question: "Can a cubic miss the x-axis completely? Can a polynomial of degree 4?",
        answer: (
          <p>
            A cubic can&rsquo;t. One end goes up and the other goes down, and the curve has no gaps, so it must cross somewhere (see{" "}
            <Link href="/concepts/continuity" className={link}>
              continuity
            </Link>
            ). Degree 4 can: x⁴ + 1 is never below 1.
          </p>
        ),
      },
      {
        question: "For which x is x⁴ − 10x² + 9 below 0?",
        answer: (
          <p>
            For −3 &lt; x &lt; −1 and for 1 &lt; x &lt; 3. Read it as a parabola in x²: (x² − 1)(x² − 9) = (x + 3)(x + 1)(x − 1)(x − 3). There are four single roots, so the sign changes at each one, and far out it is
            positive.
          </p>
        ),
      },
    ],
    aside: {
      title: "1, 2, 4, 8, and then 15",
      body: (
        <>
          <p>What comes after 1, 2, 4, 8? Most people say 16. But there is a cubic that passes through the same four numbers and goes on with 15:</p>
          <FifthTermPicture />
          <p>
            It isn&rsquo;t a trick without a use, either. Cut a block of cheese with straight cuts, without moving the pieces. With no cut you have 1 piece. One, two and three cuts give up to 2, 4 and 8 pieces, and four cuts
            give at most 15.
          </p>
          <p>
            You can get any other fifth number as well. Add c(x − 1)(x − 2)(x − 3)(x − 4) to the cubic. That is 0 at 1, 2, 3 and 4, so the first four numbers stay. At 5 it adds 24c, and you can choose c as you like. Four
            numbers never decide the fifth. You need to know where they come from.
          </p>
        </>
      ),
    },
  },
};
