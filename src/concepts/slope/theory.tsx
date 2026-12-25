// Theory for the slope page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the T3a math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { SlopeState } from "./math";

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
};
