// Theory for the solving equations page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact, and each one is checked by the Fa math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import { FarPicture } from "./FarPicture";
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
        <li>If a = c and b = d, every number is a solution. Such an equation is called an <strong>identity</strong>. The two lines are the same.</li>
      </ul>
      <p>
        Not every move is safe. Squaring both sides of x = 3 gives x² = 9, and −3 solves that too. So after squaring, put every answer back into the <em>first</em> equation.
      </p>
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
    {
      mistake: <>Squaring both sides, and then believing every answer.</>,
      fix: <>√x = −3 has no solution, because a root is never negative. Squaring gives x = 9, but √9 is 3. Always check at the end.</>,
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

  deeper: {
    methods: [
      {
        title: "When x is in the bottom of a fraction",
        body: (
          <>
            <p>
              Multiply both sides by the bottom, and note which x would make it 0. That x can&rsquo;t be a solution, because nobody can divide by 0. For x ≠ 1:
            </p>
            <Formula display tex="\begin{aligned} \frac{x + 3}{x - 1} &= 2 \\[2pt] x + 3 &= 2(x - 1) \\ x &= 5 \end{aligned}" />
            <p>Check: 8/4 = 2. The note matters more here:</p>
            <Formula display tex="\frac{x}{x - 2} = \frac{2}{x - 2}" />
            <p>Multiplying by x − 2 leaves x = 2. But for x = 2 both sides are divided by 0. So this equation has no solution.</p>
          </>
        ),
      },
      {
        title: "When x is under a root",
        body: (
          <>
            <p>Get the root alone on one side, square both sides, solve, and check. Take √(x + 6) = x:</p>
            <Formula display tex="\begin{aligned} x + 6 &= x^2 \\ x^2 - x - 6 &= 0 \\ (x - 3)(x + 2) &= 0 \end{aligned}" />
            <p>
              That gives 3 and −2. For 3 it works: √9 = 3. For −2 the left side is √4 = 2, and the right side is −2. So −2 is a stranger that came in when we squared. It solves −√(x + 6) = x, which has the same
              square. The only solution is 3.
            </p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: <>Solve √(x + 1) = −2. Do you need to calculate?</>,
        answer: <p>No. A square root is never negative, so there is no solution. Squaring would give x + 1 = 4 and the stranger x = 3, but √4 is 2.</p>,
      },
      {
        question: <>For which number k does kx + 3 = 2x + 7 have no solution?</>,
        answer: <p>For k = 2. Then both sides have the same number of x&rsquo;s, and 3 = 7 is left. For every other k you get x = 4/(k − 2).</p>,
      },
      {
        question: <>Temperatures in °F are 9/5 times those in °C, plus 32. At which temperature do both show the same number?</>,
        answer: (
          <p>
            At −40. If both show x, then x = (9/5)x + 32. Take (9/5)x off both sides: −(4/5)x = 32, so x = −40. Check: 9/5 · (−40) + 32 = −72 + 32 = −40.
          </p>
        ),
      },
      {
        question: <>A team has won 12 of its 20 games. How many games in a row must it win now, so that it has won 75% of all its games?</>,
        answer: (
          <p>
            With n more wins it has won 12 + n of 20 + n games. So (12 + n)/(20 + n) = 3/4. Multiply by 4(20 + n): 48 + 4n = 60 + 3n, so n = 12. Check: 24 of 32 is 3/4.
          </p>
        ),
      },
    ],
    aside: {
      title: "The answer off the screen",
      body: (
        <>
          <p>
            Solve x² = 12x − 11. You try a few numbers, and 1 works: 1 = 12 − 11. You draw both graphs near 0 and see one crossing. Done? No. Zoom out, and there is another one at 11, where both sides are 121.
          </p>
          <FarPicture />
          <p>
            A drawing shows only what fits in its window. But thinking tells you to look farther. Just after 1 the line is above x². A straight line climbs at the same rate forever, while x² climbs faster and
            faster, so x² has to catch up. Then there are no more: x² − 12x + 11 = (x − 1)(x − 11), and a product is 0 only when one of its factors is.
          </p>
        </>
      ),
    },
  },
};
