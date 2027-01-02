// Theory for the slope page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the T3a math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import { DistancePicture } from "./DistancePicture";
import type { SlopeState } from "./math";

const link = "underline underline-offset-4";

export const theory: ConceptTheory<SlopeState> = {
  answer: (
    <p>
      The first road is steeper. Its slope is 3/4 = 0.75 and the second road&rsquo;s is 5/8 = 0.625, so it climbs exactly{" "}
      <strong>1/8 of a metre more</strong> for every metre across.
    </p>
  ),

  definition: (
    <>
      <p>The slope of the line through two points (x₁, y₁) and (x₂, y₂) with x₁ ≠ x₂ is</p>
      <Formula display tex={(c) => `${c("slope", "m")} = \\frac{${c("output", "\\text{rise}")}}{${c("input", "\\text{run}")}} = \\frac{${c("output", "y_2 - y_1")}}{${c("input", "x_2 - x_1")}}.`} />
      <p>
        If x₁ = x₂ the line is vertical and its slope is undefined. A line with slope m through (x₁, y₁) is the set of points
        (x, y) with
      </p>
      <Formula display tex={(c) => `\\begin{gathered} y - y_1 = ${c("slope", "m")}\\,(x - x_1), \\\\[4pt] \\text{or}\\quad y = ${c("slope", "m")}x + ${c("output", "b")},\\quad ${c("output", "b")} = y_1 - ${c("slope", "m")}x_1. \\end{gathered}`} />
      <p>
        When both axes use the same unit, m = tan θ, where θ is the angle from the positive x-axis up to the line, because rise
        and run are the two legs of a right triangle with that angle. Two lines with slopes are parallel (or the same line)
        exactly when their slopes are equal.
      </p>
      <p>
        <strong>Slope as a rate.</strong> If x and y have units, so has the slope. A taxi that takes 2 dollars for each kilometer has a price line with the slope 2 dollars <em>per</em> kilometer. And if the line
        goes through (0, 0), it is y = kx. Then twice the x always gives twice the y. We say y is <em>proportional</em> to x, and for x ≠ 0 the{" "}
        <Link href="/concepts/ratios-and-percentages" className={link}>
          ratio
        </Link>{" "}
        y : x is always k : 1.
      </p>
    </>
  ),

  why: {
    title: "Why any two points agree, and why perpendicular slopes multiply to −1",
    collapsed: true,
    body: (
      <>
        <p>
          <strong>Any two points.</strong> Take the line y = mx + b and two of its points. Then y₂ − y₁ = (mx₂ + b) − (mx₁ + b)
          = m(x₂ − x₁). Divide by x₂ − x₁, which isn&rsquo;t 0, and you get m whichever points you picked.
        </p>
        <p>
          <strong>Perpendicular lines.</strong> A line with slope m goes in the direction &ldquo;1 across, m up&rdquo;. Turn that
          step a quarter turn counter-clockwise. What pointed across now points up, and what pointed up now points left, so the
          step becomes &ldquo;m to the left, 1 up&rdquo;. If m ≠ 0, its slope is
        </p>
        <Formula display tex={(c) => `\\frac{1}{-${c("slope", "m")}} = -\\frac{1}{${c("slope", "m")}}.`} />
        <p>
          So when neither line is vertical, two lines are perpendicular exactly when m₁m₂ = −1. If m = 0 the line is
          horizontal, and the lines perpendicular to it are vertical, with no slope.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "The line through two points",
      problem: <p>Find the equation of the line through (1, 1) and (5, 4).</p>,
      solution: (
        <p>
          m = (4 − 1)/(5 − 1) = 3/4. Then b = 1 − (3/4)·1 = 1/4, so y = (3/4)x + 1/4. Check the other point: (3/4)·5 + 1/4 =
          16/4 = 4.
        </p>
      ),
      sandbox: { mode: "points", p1: [1, 1], p2: [5, 4], showTriangle: true, showEquation: true, other: null, fine: false },
    },
    {
      title: "At a right angle",
      problem: <p>Find the line through (1, 1) that is perpendicular to y = (3/4)x + 1/4.</p>,
      solution: (
        <p>
          Its slope is −1/(3/4) = −4/3. Then b = 1 + 4/3 = 7/3, so y = −(4/3)x + 7/3. From (1, 1), go 3 across and 4 down to
          reach (4, −3).
        </p>
      ),
      sandbox: { mode: "points", p1: [1, 1], p2: [4, -3], showTriangle: true, showEquation: true, other: null, fine: false },
    },
    {
      title: "Are three points on one line?",
      problem: <p>Do (0, 0), (4, 3) and (8, 5) lie on one line?</p>,
      solution: (
        <p>
          From (0, 0) to (4, 3) the slope is 3/4. From (4, 3) to (8, 5) it is 2/4 = 1/2. The slopes differ, so no line passes
          through all three.
        </p>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>Dividing run by rise.</>,
      fix: <>Slope is up per across: rise goes on top. For road one that is 3/4, not 4/3.</>,
    },
    {
      mistake: <>Taking y₂ − y₁ on top but x₁ − x₂ below.</>,
      fix: <>Start from the same point in both. You may swap the points, but swap them everywhere; mixing flips the sign.</>,
    },
    {
      mistake: <>Saying a vertical line has slope 0, or slope infinity.</>,
      fix: <>Slope 0 is a horizontal line. A vertical line has no slope, because the run is 0.</>,
    },
    {
      mistake: <>Judging steepness by the climb alone.</>,
      fix: <>Road two climbs 5 and road one only 3, yet road one is steeper, because it does it in half the distance.</>,
    },
  ],

  check: [
    {
      question: <>What is the slope of the line from (−1, 4) to (3, −2)?</>,
      answer: <>(−2 − 4)/(3 − (−1)) = −6/4 = −3/2.</>,
    },
    {
      question: <>Which line is parallel to y = 2x + 1 and passes through (3, 1)?</>,
      answer: <>The slope is 2 and b = 1 − 2·3 = −5, so y = 2x − 5.</>,
    },
    {
      question: <>If you double a slope from 1 to 2, does the angle double too?</>,
      answer: <>No. Slope 1 is an angle of exactly 45°. Slope 2 is about 63.4°, not 90°. At 90° there would be no slope at all.</>,
    },
  ],

  deeper: {
    methods: [
      {
        title: "Read the slope from any form of the equation",
        body: (
          <>
            <p>Lines often come as 3x + 2y = 6. To see the slope, get y alone:</p>
            <Formula display tex={(c) => `2y = -3x + 6 \\;\\Longrightarrow\\; y = ${c("slope", "-\\tfrac{3}{2}")}x + ${c("output", "3")}`} />
            <p>
              So the slope is −3/2 and the line cuts the y-axis at 3. To draw it, two points are enough. Set x = 0 and get y = 3. Set y = 0 and get x = 2. If there is no y at all, as in 3x = 6, the line is
              vertical and has no slope.
            </p>
          </>
        ),
      },
      {
        title: "How far is a point from a line?",
        body: (
          <>
            <p>
              How far is (5, 0) from the line y = 2x? The shortest way meets the line at a right angle, so it has the slope −1/2. Through (5, 0) that is y = −½(x − 5). Where the two lines meet, both give the same y:
            </p>
            <Formula display tex="\begin{aligned} 2x &= -\tfrac{1}{2}(x - 5) \\ 4x &= -x + 5 \\ x &= 1 \end{aligned}" />
            <p>So the nearest point is (1, 2). From there it is 4 across and 2 down to (5, 0):</p>
            <Formula display tex="\sqrt{4^2 + 2^2} = \sqrt{20} = 2\sqrt{5} \approx 4.472" />
            <DistancePicture />
            <p>
              Every other point of the line is farther away. Together with (1, 2) and (5, 0) it makes a right triangle, and its distance is the longest side. The length of a slanted line comes from the{" "}
              <Link href="/concepts/pythagorean-theorem" className={link}>
                Pythagorean theorem
              </Link>
              .
            </p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: <>Find the line through (−2, 5) that is parallel to 3x + 2y = 6. How large is the triangle it makes with the two axes?</>,
        answer: (
          <p>
            Its slope is −3/2, so y = −(3/2)(x + 2) + 5 = −(3/2)x + 2. It cuts the y-axis at 2 and the x-axis at 4/3. The triangle has the area ½ · 2 · 4/3 = 4/3.
          </p>
        ),
      },
      {
        question: <>Water runs into a tank at a steady rate. After 4 minutes it holds 50 liters, after 10 minutes 80 liters. How much was in it at the start, and when does it hold 100 liters?</>,
        answer: (
          <p>
            30 liters came in during 6 minutes, so the slope is 5 liters per minute. In the first 4 minutes 20 liters came in, so it started with 30. The line is y = 5x + 30, and it reaches 100 at x = 14, after 14
            minutes.
          </p>
        ),
      },
      {
        question: <>Is the triangle with the corners (1, 1), (4, 3) and (−1, 4) right-angled? You may use only slopes.</>,
        answer: (
          <p>
            Yes, at (1, 1). The slopes of the two sides that meet there are (3 − 1)/(4 − 1) = 2/3 and (4 − 1)/(−1 − 1) = −3/2. Their product is −1.
          </p>
        ),
      },
      {
        question: <>Put different numbers for m into y = m(x − 2) + 3. What do all these lines have in common?</>,
        answer: (
          <p>
            They all go through (2, 3), because for x = 2 the m is multiplied by 0. The number m only turns the line around this point. One line through (2, 3) is missing: the vertical one, because it has no slope.
          </p>
        ),
      },
    ],
    aside: {
      title: "A 100% road is not a wall",
      body: (
        <>
          <p>
            A road sign that says 10% gives you a slope: 10 meters up for every 100 meters across, or 0.1. That sounds flat, and as an angle it is only about 5.71°. For a road it is steep. Trucks are told to shift down.
          </p>
          <p>
            Is 100% then straight up? No. It means 100 meters up for 100 meters across, and that is exactly 45°. A road at 200% would still not be a wall: its angle is about 63.4°. The percentage has no upper limit. The
            closer you get to 90°, the faster it grows, and a wall itself has no percentage at all.
          </p>
        </>
      ),
    },
  },
};
