// Theory for the solving equations page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact, and each one is checked by the Fa math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { EqState } from "./math";

export const theory: ConceptTheory<EqState> = {
  answer: (
    <p>
      One box weighs <strong>5 kg</strong>. Taking 4 kg off both pans leaves 3x = 15, and dividing by 3 gives x = 5. Check: 3 × 5 + 4 = 19.
    </p>
  ),

  definition: (
    <>
      <p>
        An <em>equation</em> says that two expressions are equal. A <em>solution</em> is a number that makes it true when you put it in for x. Two moves
        never change the solutions:
      </p>
      <ul className="list-disc space-y-1 pl-5">
        <li>add the same number to both sides, or subtract it;</li>
        <li>multiply or divide both sides by the same number, as long as it isn&rsquo;t 0.</li>
      </ul>
      <p>The same number of x&rsquo;s counts as &ldquo;the same number&rdquo;: whatever x is, it is the same on both sides. For</p>
      <Formula display tex={(c) => `${c("area", "ax + b")} = ${c("output", "cx + d")}`} />
      <p>take cx and then b off both sides. That leaves <span className="whitespace-nowrap">(a − c)x = d − b</span>, and there are three cases:</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          If a ≠ c, there is exactly one solution: <Formula tex={(c) => `${c("input", "x")} = \\frac{d - b}{a - c}`} />.
        </li>
        <li>If a = c and b ≠ d, there is no solution. The two lines are parallel.</li>
        <li>If a = c and b = d, every number is a solution. The two lines are the same.</li>
      </ul>
    </>
  ),

  why: {
    title: "Why these moves are safe, and why 0 is not allowed",
    collapsed: true,
    body: (
      <>
        <p>
          Suppose x makes the equation true. Then both sides are the same number, and doing the same thing to the same number gives the same result. So x
          also solves the new equation. No solution gets <em>lost</em>.
        </p>
        <p>
          Could a new one sneak in? Not if the move can be undone. After adding 4 to both sides, you can subtract 4 again. After multiplying by 3, you can
          divide by 3. So every solution of the new equation is also a solution of the old one. Both equations have exactly the same solutions.
        </p>
        <p>
          Multiplying by 0 is different. It turns 3x + 4 = 19 into 0 = 0, which is true for every x. The solution 5 is still there, but so is every other
          number, because nothing undoes a multiplication by 0: you would have to divide by 0.
        </p>
        <p>
          The same trap can hide behind a letter. Dividing x · x = 3x by x gives x = 3, and the solution x = 0 is lost. Dividing by x is safe only if you
          know that x isn&rsquo;t 0, so look at x = 0 separately.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "A taxi ride",
      problem: <p>A taxi costs 3 dollars to get in, plus 2 dollars per kilometer. You paid 17 dollars. How far did you go?</p>,
      solution: <p>If x is the distance in kilometers, 2x + 3 = 17. Subtract 3: 2x = 14. Divide by 2: x = 7. You went 7 kilometers.</p>,
      sandbox: { a: 2, b: 3, c: 0, d: 17, x: 7, trying: true, solved: true },
    },
    {
      title: "How old is Mina?",
      problem: <p>In 6 years, Mina will be three times as old as she was 4 years ago. How old is she now?</p>,
      solution: (
        <p>
          If she is x now, then x + 6 = 3(x − 4). Multiply out: x + 6 = 3x − 12. Subtract x: 6 = 2x − 12. Add 12: 18 = 2x, so x = 9. Check: in 6 years she
          is 15, and 4 years ago she was 5.
        </p>
      ),
      sandbox: { a: 1, b: 6, c: 3, d: -12, x: 9, trying: true, solved: true },
    },
    {
      title: "Fractions in the equation",
      problem: (
        <p>
          Solve <Formula tex="\frac{x}{2} + \frac{1}{3} = \frac{3}{4}" />.
        </p>
      ),
      solution: (
        <p>
          Multiply both sides by 12, because 2, 3 and 4 all divide 12: 6x + 4 = 9. Then 6x = 5, so x = 5/6. Check: 5/12 + 4/12 = 9/12 = 3/4.
        </p>
      ),
      sandbox: { a: 6, b: 4, c: 0, d: 9, x: 1, trying: true, solved: true },
    },
  ],

  pitfalls: [
    {
      mistake: <>Changing only one side.</>,
      fix: <>Taking 4 kg off the left pan alone tips the scale. Whatever you do, do it to both sides.</>,
    },
    {
      mistake: <>Dividing only part of a side: from 3x + 6 = 21 to x + 6 = 7.</>,
      fix: <>Every part of both sides is divided by 3: x + 2 = 7, so x = 5.</>,
    },
    {
      mistake: <>Losing the sign: from 5 − 2x = 1 to 2x = −4.</>,
      fix: <>Add 2x to both sides first: 5 = 2x + 1. Then 4 = 2x, so x = 2. Check: 5 − 2 × 2 = 1.</>,
    },
  ],

  check: [
    {
      question: <>Solve 4x + 1 = 7.</>,
      answer: <>4x = 6, so x = 6/4 = 3/2. Check: 4 × 3/2 + 1 = 7. A solution doesn&rsquo;t have to be a whole number.</>,
    },
    {
      question: <>Solve 3(x + 2) = 3x + 5.</>,
      answer: <>The left side is 3x + 6. Take 3x off both sides, and 6 = 5 is left. That is never true, so there is no solution.</>,
    },
    {
      question: <>What must d be so that every number solves 4x + 6 = 2(2x + d)?</>,
      answer: <>The right side is 4x + 2d, so 2d has to be 6. That gives d = 3.</>,
    },
  ],
};
