// Theory for the gradient descent page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 5c math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { DescentState } from "./math";

const LONG = { view: "valley", a: 4, start: [4, 1], fog: 0 } as const;

export const theory: ConceptTheory<DescentState> = {
  answer: (
    <p>
      Yes. In the valley x² + 4y², start at (4, 1), at height <strong>20</strong>, with step size 0.3. The heights are 20, 10.4, ≈ 15.78, <strong>≈ 30.18</strong>, and they keep growing. Every step starts downhill, but it lands too far up on the other side.
    </p>
  ),

  definition: (
    <>
      <p>
        <em>Gradient descent</em> looks for a low point of a function f. Pick a starting point P and a step size η &gt; 0. Then repeat:
      </p>
      <Formula display tex={(c) => `P_{\\text{new}} = P - ${c("input", "\\eta")}\\, ${c("vector", "\\nabla f(P)")}`} />
      <p>
        The gradient ∇f(P) points the steepest way up, so the step goes the steepest way down. The step size isn&rsquo;t the length of the step. The length is η · |∇f(P)|, so the steps get shorter where the ground gets flatter.
      </p>
      <p>
        If f is smooth and the gradient isn&rsquo;t 0, a small enough step always leads lower. For f = x² + ay², with the gradient g = (2x, 2ay), one step gives exactly
      </p>
      <Formula display tex={(c) => `f_{\\text{new}} = f - ${c("input", "\\eta")}\\,|${c("vector", "g")}|^2 + ${c("input", "\\eta")}^2\\,(4x^2 + 4a^3y^2)`} />
      <p>For small η the middle part wins and you go down. For large η the last part wins.</p>
    </>
  ),

  why: {
    title: "Which step sizes work, and which is best",
    collapsed: true,
    body: (
      <>
        <p>
          <strong>Two numbers tell everything.</strong> In the valley x² + ay², with a ≥ 1, one step replaces x by x − η · 2x and y by y − η · 2ay. So each coordinate is only multiplied:
        </p>
        <Formula display tex={(c) => `${c("basisI", "x \\to (1 - 2\\eta)\\,x")},\\quad ${c("basisJ", "y \\to (1 - 2a\\eta)\\,y")}`} />
        <p>
          <strong>When it works.</strong> Multiplying again and again shrinks a number toward 0 exactly when the factor lies between −1 and 1. For y that means 0 &lt; η &lt; 1/a. Since a ≥ 1, x then shrinks too. So every start leads to the bottom exactly when 0 &lt; η &lt; 1/a.
        </p>
        <p>
          <strong>The best step size.</strong> The slower direction is the one with the larger |factor|. That larger value is smallest where 1 − 2η = −(1 − 2aη), at η = 1/(1 + a). Both factors then have the size (a − 1)/(a + 1). For a = 4 that is 0.2 and 0.6.
        </p>
        <p>
          <strong>From (4, 1), 0.2 beats every other fixed step size,</strong> after any number of steps n. Write η = 0.2 + s. The height after n steps is 20 times
        </p>
        <Formula display tex="\tfrac45(0.6 - 2s)^{2n} + \tfrac15(0.6 + 8s)^{2n}" />
        <p>
          This is a weighted average of two values of the curve t²ⁿ. That curve bends upward, so the average is at least the value at the averaged place, ⅘(0.6 − 2s) + ⅕(0.6 + 8s) = 0.6. So the height is never below 20 · 0.6²ⁿ, which is what s = 0 gives, and for any other s it is larger.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "Two steps by hand",
      problem: <p>Take two steps in x² + 4y² from (4, 1) with step size 0.1.</p>,
      solution: (
        <p>
          The gradient at (4, 1) is (8, 8), so you go to (4 − 0.8, 1 − 0.8) = (3.2, 0.2). There it is (6.4, 1.6), and you go to (3.2 − 0.64, 0.2 − 0.16) = (2.56, 0.04). The height falls from 20 to 10.4 and then to 6.56.
        </p>
      ),
      sandbox: { ...LONG, eta: 0.1, n: 2 },
    },
    {
      title: "The best step size in a very long valley",
      problem: <p>Which step size shrinks both directions of x² + 9y² equally, and how fast is it?</p>,
      solution: (
        <p>
          It is 1/(1 + 9) = 0.1. The factors are 1 − 0.2 = 0.8 for x and 1 − 1.8 = −0.8 for y. So each step leaves 0.8 of the distance, not 0.6. The longer and narrower the valley, the slower the walk.
        </p>
      ),
      sandbox: { view: "valley", a: 9, start: [4, 1], fog: 0, eta: 0.1, n: 10 },
    },
    {
      title: "Why the seven data points give the same valley",
      problem: (
        <p>
          The points are (−3, 0), (−2, 2), (−1, 3.5), (0, 5), (1, 6), (2, 5), (3, 6.5). What is the average squared error of the line y = b + mx?
        </p>
      ),
      solution: (
        <>
          <p>
            The x values add up to 0 and their squares average 4. The y values average 4, and the products xy also average 4. Multiply out the squares, take the average and complete the square twice:
          </p>
          <Formula display tex="\text{error} = (b - 4)^2 + 4(m - 1)^2 + \tfrac{9}{14}" />
          <p>
            That is x² + 4y² with its bottom moved to b = 4, m = 1 and lifted by 9/14. So the best line is y = 4 + x.
          </p>
        </>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>Assuming that a larger step size gets you there sooner.</>,
      fix: <>In x² + 4y², 0.2 beats 0.1, but 0.25 never arrives and 0.3 runs away.</>,
    },
    {
      mistake: <>Playing it safe with a tiny step size.</>,
      fix: <>With 0.01 from (4, 1), the height is still ≈ 11.44 after 10 steps. It gets there in the end, but slowly.</>,
    },
    {
      mistake: <>Reading a gradient of 0 as &ldquo;the lowest point&rdquo;.</>,
      fix: <>Gradient descent stands still wherever the gradient is 0. That can be a mountain pass, or the bottom of a small valley with a deeper one next to it.</>,
    },
  ],

  check: [
    {
      question: <>For f(x) = x² you start at x = 3 with step size 0.25. Where are you after two steps?</>,
      answer: <>At 0.75. Each step multiplies x by 1 − 2 · 0.25 = 0.5, so you go from 3 to 1.5 to 0.75.</>,
    },
    {
      question: <>Which step sizes always lead to the bottom of x² + 9y²?</>,
      answer: <>Those between 0 and 1/9. At exactly 1/9, y jumps back and forth between two values, unless it starts at 0.</>,
    },
    {
      question: <>In x² + 4y² you start at (4, 0) with step size 0.3. Do you get to the bottom?</>,
      answer: <>Yes. Here y is 0 and stays 0, and x is multiplied by 0.4 each time. The start matters too: any y other than 0 would grow.</>,
    },
  ],
};
