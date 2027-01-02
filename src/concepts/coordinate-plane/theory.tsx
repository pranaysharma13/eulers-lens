// Theory for the coordinate plane page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact, and each one is checked by the T3a math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import { BalanceAside } from "./BalanceAside";
import type { CoordState } from "./math";

const link = "underline underline-offset-4";

export const theory: ConceptTheory<CoordState> = {
  answer: (
    <p>
      Yes: dig at exactly <strong>(1, 2)</strong>. Average the two x&rsquo;s, (−2 + 4)/2 = 1, and the two y&rsquo;s,
      (1 + 3)/2 = 2.
    </p>
  ),

  definition: (
    <>
      <p>
        Take two number lines with the same unit that cross at right angles at their zeros. The <em>coordinates</em> of a
        point P are the ordered pair
      </p>
      <Formula display tex={(c) => `P = (${c("input", "x")},\\ ${c("output", "y")}),`} />
      <p>
        where x is the signed distance from the y-axis (positive to the right) and y is the signed distance from the x-axis
        (positive upward). Each point has exactly one pair, and each pair of real numbers belongs to exactly one point. The{" "}
        <em>midpoint</em> of P = (x₁, y₁) and Q = (x₂, y₂) is
      </p>
      <Formula display tex={(c) => `${c("area", "M")} = \\left(\\frac{x_1 + x_2}{2},\\ \\frac{y_1 + y_2}{2}\\right).`} />
      <p>
        <strong>Mirror in the line y = x.</strong> It swaps the two numbers: (a, b) lands on (b, a). That line runs halfway between the two axes, so the mirror puts each axis on the other one. You will meet
        this mirror again with{" "}
        <Link href="/concepts/functions#theory" className={link}>
          functions that undo each other
        </Link>
        .
      </p>
      <p>
        <strong>Slide.</strong> Sliding a shape adds the same two numbers to every one of its points. Slide by 3 right and 1 down, and every (x, y) becomes (x + 3, y − 1). Such a pair of steps is a{" "}
        <Link href="/concepts/vectors" className={link}>
          vector
        </Link>
        . A whole graph can slide like this too, and then{" "}
        <Link href="/concepts/graph-transformations" className={link}>
          its formula changes
        </Link>
        .
      </p>
    </>
  ),

  why: {
    title: "Why averaging finds the middle, and any other fraction of the way",
    collapsed: true,
    body: (
      <>
        <p>
          To walk straight from P to Q, x has to change by x₂ − x₁ and y by y₂ − y₁. Along a straight line both changes
          happen at the same steady rate: after a fraction r of the way, you have made the fraction r of each change. (The
          right triangles you draw under the path for r and for the whole trip have the same shape.) So the point a fraction
          r of the way from P to Q is
        </p>
        <Formula display tex="\bigl(x_1 + r(x_2 - x_1),\ y_1 + r(y_2 - y_1)\bigr)." />
        <p>
          For the midpoint, r = 1/2, and x₁ + (x₂ − x₁)/2 = (x₁ + x₂)/2. The y part works the same way. That is the average.
        </p>
        <p>
          More generally, suppose a point R splits the segment PQ so that PR : RQ = m : n, with m and n positive. Then
          r = m/(m + n), and the same step gives the <em>section formula</em>:
        </p>
        <Formula display tex="R = \left(\frac{m\,x_2 + n\,x_1}{m + n},\ \frac{m\,y_2 + n\,y_1}{m + n}\right)." />
      </>
    ),
  },

  examples: [
    {
      title: "Two mirrors in a row",
      problem: <p>Reflect (3, 2) across the x-axis, then reflect the result across the y-axis. Where does it end?</p>,
      solution: (
        <p>
          Across the x-axis: (3, −2). Then across the y-axis: (−3, −2). Both signs have changed, so the two mirrors together
          are a half turn around the origin.
        </p>
      ),
      sandbox: { p: [3, 2], showReflections: true, showGuides: false, showQ: false, showMidpoint: false },
    },
    {
      title: "Finding the other end",
      problem: <p>The midpoint of PQ is (1, 1) and P = (3, 2). Where is Q?</p>,
      solution: (
        <p>
          Going from P to the midpoint changes x by −2 and y by −1. Make the same move again: Q = (1 − 2, 1 − 1) = (−1, 0).
          Check: (3 + (−1))/2 = 1 and (2 + 0)/2 = 1.
        </p>
      ),
      sandbox: { p: [3, 2], q: [-1, 0], showQ: true, showMidpoint: true, showGuides: false, showReflections: false },
    },
    {
      title: "A third of the way",
      problem: <p>Find the point one third of the way from P = (−2, 1) to Q = (4, 4).</p>,
      solution: (
        <p>
          The changes are 6 in x and 3 in y. One third of each is 2 and 1, so the point is (−2 + 2, 1 + 1) = (0, 2). The
          section formula with m : n = 1 : 2 agrees: ((1·4 + 2·(−2))/3, (1·4 + 2·1)/3) = (0, 2).
        </p>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>Reading (2, 3) as &ldquo;2 up, 3 right&rdquo;.</>,
      fix: <>The first number is always x, left or right. (2, 3) and (3, 2) are different points.</>,
    },
    {
      mistake: <>Expecting a reflection across the y-axis to change y.</>,
      fix: <>It changes the sign of x. The height stays the same, because the mirror stands straight up.</>,
    },
    {
      mistake: <>Using half the difference as the midpoint. For the two trees that gives (3, 1).</>,
      fix: <>(3, 1) is the move from the first tree to the middle, not the place. Add it to (−2, 1) and you get (1, 2).</>,
    },
    {
      mistake: <>Putting a point on an axis into a quadrant.</>,
      fix: <>A point with x = 0 or y = 0 is on a border, so it is in no quadrant.</>,
    },
  ],

  check: [
    {
      question: <>Which quadrant is (0, −3) in?</>,
      answer: <>None. Its x is 0, so it is on the y-axis, 3 below the origin.</>,
    },
    {
      question: <>What is the midpoint of (−3, 5) and (1, −1)?</>,
      answer: <>((−3 + 1)/2, (5 − 1)/2) = (−1, 2).</>,
    },
    {
      question: <>Start at (1, 1) and walk in a straight line through (2, 3), going twice as far. Where do you stop?</>,
      answer: <>The step to (2, 3) is 1 right and 2 up. Twice that from (1, 1) is (3, 5).</>,
    },
  ],

  deeper: {
    methods: [
      {
        title: "Is it a parallelogram? Compare two midpoints",
        body: (
          <>
            <p>
              Take four corners A, B, C, D in order around a shape, no three of them on one line. The shape is a parallelogram exactly when its diagonals AC and BD have the same midpoint.
            </p>
            <p>
              Why? Two midpoints are equal when A + C = B + D, taken separately for the x&rsquo;s and for the y&rsquo;s. That is the same as B − A = C − D. In words: the step from A to B is the same
              as the step from D to C. So these two sides are parallel and equally long.
            </p>
            <p>
              Example: (−1, 0), (3, 1), (4, 4), (0, 3). The midpoint of the first and third is (1.5, 2), and so is the midpoint of the second and fourth. It is a parallelogram, and you never had to compare
              directions.
            </p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: <>Three corners of a parallelogram are (0, 0), (4, 1) and (1, 3). Where can the fourth one be?</>,
        answer: (
          <>
            <p>
              At three places: (5, 4), (3, −2) or (−3, 2). It depends on which of the three corners lies opposite the new one.
            </p>
            <p>
              Opposite corners have the same sum as the other two. If the new corner is opposite (0, 0), it is (4, 1) + (1, 3) − (0, 0) = (5, 4). Opposite (1, 3) it is (4 + 0 − 1, 1 + 0 − 3) = (3, −2).
              Opposite (4, 1) it is (1 + 0 − 4, 3 + 0 − 1) = (−3, 2).
            </p>
          </>
        ),
      },
      {
        question: <>A triangle has the corners (0, 0), (4, 1) and (1, 3). From each corner, go 2/3 of the way to the middle of the opposite side. Where do you get?</>,
        answer: (
          <>
            <p>
              Each time to (5/3, 4/3). From (0, 0), the middle of the opposite side is (5/2, 2), and 2/3 of that is (5/3, 4/3). The other two corners lead to the same place.
            </p>
            <p>
              It is the average of the three corners: (0 + 4 + 1)/3 and (0 + 1 + 3)/3. Going 2/3 of the way from A to (B + C)/2 always gives A/3 + (B + C)/3, and there A, B and C all count the same.
            </p>
          </>
        ),
      },
      {
        question: <>Mirror a point in the line y = x, then mirror the result in the x-axis. What do the two mirrors do together?</>,
        answer: (
          <p>
            (a, b) goes to (b, a) and then to (b, −a). That is a quarter turn clockwise around the origin: (1, 0) lands on (0, −1), and (0, 1) lands on (1, 0). In the other order you get (−b, a), a quarter
            turn counterclockwise.
          </p>
        ),
      },
      {
        question: <>Your tent is at (−4, 2). You want to fetch water from a river that runs along the x-axis and carry it to a tree at (2, 4). Where should you reach the river so that the walk is as short as possible?</>,
        answer: (
          <p>
            At (−2, 0). Mirror the tent in the river: (−4, −2). From any place on the river, the mirrored tent is exactly as far away as the real one. So the walk is as long as one from (−4, −2) to (2, 4),
            and that is shortest when it is straight. The straight line goes up 1 for each step right, so it crosses the x-axis at x = −2.
          </p>
        ),
      },
    ],
    aside: {
      title: "Where does the cardboard balance?",
      body: (
        <>
          <p>
            Cut a triangle out of cardboard. There is one point where it balances on a fingertip: the average of its three corners. Does the average of the corners always work? Drag the corners first. Then
            mark the middle of one side as a fourth corner.
          </p>
          <BalanceAside />
          <p>
            The mark changes nothing about the cardboard, so the balance point has to stay. But the average moves toward the side with the extra corner. So the average of the corners is the balance point for
            triangles. For a shape with four corners it usually isn&rsquo;t. There you have to cut the shape into triangles and give the bigger ones more weight.
          </p>
        </>
      ),
    },
  },
};
