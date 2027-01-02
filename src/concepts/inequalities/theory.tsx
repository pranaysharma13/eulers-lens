// Theory for inequalities. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact, and each one is checked by the A2 math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import { HalfPlanePicture } from "./HalfPlanePicture";
import type { FitState } from "./math";

const link = "underline underline-offset-4";

export const theory: ConceptTheory<FitState> = {
  answer: (
    <p>
      Exactly the numbers <strong>between 0 and 1</strong>, without 0 and 1: x &gt; x² holds when 0 &lt; x &lt; 1, and for no other number.
    </p>
  ),

  definition: (
    <>
      <p>
        On the number line, <strong>a &lt; b</strong> means that a lies to the left of b. In other words, b − a is positive. To solve an inequality is to find every number that makes it true. You may:
      </p>
      <ul className="list-disc space-y-1 pl-6">
        <li>add or subtract the same number on both sides;</li>
        <li>multiply or divide both sides by the same positive number;</li>
        <li>
          multiply or divide both sides by the same <strong>negative</strong> number, if you also <strong>flip the sign</strong>.
        </li>
      </ul>
      <p>
        <strong>Distance.</strong> For r &gt; 0,
      </p>
      <Formula display tex={(c) => `|x - ${c("point", "a")}| < ${c("input", "r")} \\iff ${c("point", "a")} - ${c("input", "r")} < x < ${c("point", "a")} + ${c("input", "r")}`} />
      <p>
        <strong>Products.</strong> Bring everything to one side and write it as a product. A factor like x − p changes its sign only where it is 0. These places cut the line into parts, and inside one part no sign
        changes. So one test number for each part is enough. For two roots p &lt; q:
      </p>
      <Formula display tex={(c) => `\\begin{aligned} (x - p)(x - q) < 0 &\\iff ${c("secant", "p < x < q")} \\\\ (x - p)(x - q) > 0 &\\iff ${c("area", "x < p \\text{ or } x > q")} \\end{aligned}`} />
      <p>
        With ≤ or ≥ the ends count too, as long as the expression exists there. A{" "}
        <Link href="/concepts/quadratics" className={link}>
          parabola
        </Link>{" "}
        shows the same: it opens up, so it is below the axis between its roots.
      </p>
    </>
  ),

  why: {
    title: "Why a negative factor flips the sign",
    collapsed: true,
    body: (
      <>
        <p>
          Say a &lt; b. Then b − a is positive. Multiply by c, and look at the difference of the two new numbers:
        </p>
        <Formula display tex={(c) => `${c("output", "bc - ac")} = (b - a)\\,c`} />
        <p>
          If c is positive, this is positive times positive, so bc − ac &gt; 0 and ac &lt; bc. The order stays. If c is negative, it is positive times negative, so bc − ac &lt; 0 and bc &lt; ac. The order is
          turned around. And if c is 0, both sides become 0, and nothing is left of the order.
        </p>
        <p>Adding is simpler: (b + c) − (a + c) = b − a. The difference doesn&rsquo;t change at all.</p>
      </>
    ),
  },

  examples: [
    {
      title: "When does a membership pay off?",
      problem: <p>A museum charges $14 a visit. A membership costs $48 a year, and then each visit is $5. From how many visits a year is the membership cheaper?</p>,
      solution: (
        <>
          <p>For v visits you want 48 + 5v &lt; 14v.</p>
          <Formula display tex="48 < 9v \;\;\Longrightarrow\;\; v > \tfrac{48}{9} = 5\tfrac{1}{3}" />
          <p>
            You can&rsquo;t go 5⅓ times, so it pays off from the <strong>6th</strong> visit: $78 against $84. With 5 visits you would pay $73 against $70.
          </p>
        </>
      ),
    },
    {
      title: "A size with something inside",
      problem: <p>Solve |2x − 1| ≤ 5.</p>,
      solution: (
        <>
          <p>2x − 1 is at most 5 away from 0, so it lies between −5 and 5. Work on all three parts at once:</p>
          <Formula display tex="\begin{aligned} -5 \le 2x - 1 &\le 5 \\ -4 \le 2x &\le 6 \\ -2 \le x &\le 3 \end{aligned}" />
          <p>It is the same as |x − ½| ≤ 2½. The middle is ½, and both ends are 2½ away and count.</p>
        </>
      ),
    },
    {
      title: "x in the bottom",
      problem: (
        <p>
          For which x is <Formula tex="\dfrac{x + 2}{x - 3} \le 0" />?
        </p>
      ),
      solution: (
        <>
          <p>
            A quotient has the same sign rule as a product. The top changes its sign at −2 and the bottom at 3. To the left of −2 both are negative, and to the right of 3 both are positive, so there the quotient is
            positive. In between it is negative.
          </p>
          <p>
            At −2 it is 0, and that is allowed. At 3 it doesn&rsquo;t exist. So the answer is <strong>−2 ≤ x &lt; 3</strong>.
          </p>
        </>
      ),
      sandbox: { look: "free", view: "chart", p: -2, q: 3 },
    },
  ],

  pitfalls: [
    {
      mistake: "“−2x > 4, so x > −2.”",
      fix: "Dividing by −2 flips the sign: x < −2. Test one number. For x = 0 you would need 0 > 4.",
    },
    {
      mistake: "“(x + 2)/(x − 3) ≤ 0. I multiply by x − 3 and get x + 2 ≤ 0.”",
      fix: "x − 3 can be negative, and then the sign flips. Use a sign chart instead. This shortcut would give x ≤ −2, and even x = 0 is missing.",
    },
    {
      mistake: "“−3 < 2, so (−3)² < 2².”",
      fix: "9 is not below 4. Squaring keeps the order only when both numbers are 0 or positive.",
    },
    {
      mistake: "“x < 0 or x > 1, in short 1 < x < 0.”",
      fix: "That would say that x is above 1 and below 0 at the same time. No number is. Two separate stretches need the word “or”.",
    },
  ],

  check: [
    {
      question: "Solve 7 − 3x ≥ 1.",
      answer: <p>x ≤ 2. Subtract 7 to get −3x ≥ −6, then divide by −3 and flip the sign. At x = 2 both sides are 1, so 2 counts.</p>,
    },
    {
      question: "Which numbers satisfy |x| < −1? And which satisfy |x| > −1?",
      answer: <p>None, and all of them. A distance is never negative.</p>,
    },
    {
      question: "How many whole numbers satisfy |x − 4| < 3?",
      answer: <p>Five: 2, 3, 4, 5 and 6. The ends 1 and 7 are exactly 3 away, so they don&rsquo;t count.</p>,
      },
  ],

  deeper: {
    methods: [
      {
        title: "A sign chart with more factors",
        body: (
          <>
            <p>
              Solve (x − 1)²(x − 4) &lt; 0. The places where a factor is 0 are 1 and 4. Go through the parts and multiply the signs. The square is special: it is positive on both sides of 1, so nothing changes
              there.
            </p>
            <Formula display tex="\begin{array}{c|ccc} & x < 1 & 1 < x < 4 & x > 4 \\ \hline (x-1)^2 & + & + & + \\ x - 4 & - & - & + \\ \hline \text{product} & - & - & + \end{array}" />
            <p>
              So all numbers below 4 fit, except 1, where the product is 0 and not below it: x &lt; 1 or 1 &lt; x &lt; 4. A factor with an even power doesn&rsquo;t change the sign. One with an odd power does. What
              that looks like on a curve is told on{" "}
              <Link href="/concepts/polynomials" className={link}>
                polynomials
              </Link>
              .
            </p>
          </>
        ),
      },
      {
        title: "Prove it with a square",
        body: (
          <>
            <p>
              A square is never negative. That one fact proves many inequalities. Take two numbers a and b that are 0 or positive, and start with a square that is certainly true:
            </p>
            <Formula display tex={(c) => `\\begin{aligned} (\\sqrt{a} - \\sqrt{b})^2 &\\ge 0 \\\\ a - 2\\sqrt{ab} + b &\\ge 0 \\\\ ${c("output", "\\tfrac{a + b}{2}")} &\\ge ${c("input", "\\sqrt{ab}")} \\end{aligned}`} />
            <p>
              The usual average is never below the root of the product. For 4 and 9 it says 6.5 ≥ 6. Both are equal only when the square is 0, and that means a = b.
            </p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: "Which numbers are smaller than their cube?",
        answer: (
          <p>
            x &lt; x³ means 0 &lt; x³ − x = x(x − 1)(x + 1). The signs change at −1, 0 and 1. The product is positive for −1 &lt; x &lt; 0 and for x &gt; 1. So −1/2 is smaller than its cube, which is −1/8.
          </p>
        ),
      },
      {
        question: "Which numbers are smaller than 1 divided by themselves?",
        answer: (
          <p>
            x &lt; 1/x means x − 1/x &lt; 0, or (x − 1)(x + 1)/x &lt; 0. The sign chart gives x &lt; −1 or 0 &lt; x &lt; 1. Multiplying by x right away would give x² &lt; 1, and that is wrong for every
            negative number but −1.
          </p>
        ),
      },
      {
        question: "Which number beats its square by the most?",
        answer: (
          <p>
            1/2, by 1/4. Complete the square: x − x² = 1/4 − (x − 1/2)². What is subtracted is never negative, so the difference is at most 1/4, and it reaches 1/4 only at x = 1/2.
          </p>
        ),
      },
      {
        question: "For which x is |x − 1| < |x − 5|? Can you do it without calculating?",
        answer: <p>For x &lt; 3. Read it as distances: x is closer to 1 than to 5. The point with the same distance to both is halfway, at 3.</p>,
      },
      {
        question: "Show that x + 1/x is never below 2 when x is positive. What about negative x?",
        answer: (
          <p>
            x + 1/x − 2 = (x − 1)²/x. For positive x this is never negative, and it is 0 only at x = 1. For negative x, x + 1/x is always −2 or less. You can see it by changing the sign of x.
          </p>
        ),
      },
    ],
    aside: {
      title: "Cutting the plane in half",
      body: (
        <>
          <p>
            With two letters, an inequality cuts the plane. The line x + 3y = 9 has two sides, and x + 3y ≤ 9 is one of them, line included. That is a <strong>half plane</strong>. Say a workshop makes x tables and y
            shelves a day. Wood allows x + 3y ≤ 9, working time allows 2x + y ≤ 8, and neither number is below 0. What is left is a piece with four corners.
          </p>
          <HalfPlanePicture />
          <p>
            How many pieces can it make at most, both kinds together? All points with the same x + y lie on a line that falls with slope −1. Push this line away from 0 for as long as it still touches the piece. It
            leaves at a corner, here at (3, 2), with 3 + 2 = 5. That is no accident. If x + y has a largest value on a piece with straight edges and corners, a corner has it. Planning problems with thousands of letters
            are solved with the same idea.
          </p>
        </>
      ),
    },
  },
};
