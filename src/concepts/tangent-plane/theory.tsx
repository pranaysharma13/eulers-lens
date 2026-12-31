// Theory for the tangent plane page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 6a math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { TangentState } from "./math";

export const theory: ConceptTheory<TangentState> = {
  answer: (
    <p>
      Yes. The two strips give 5 · 0.2 + 10 · 0.3 = <strong>4 m²</strong>. Exactly, the gain is 10.2 · 5.3 − 50 = 4.06 m². The estimate leaves out only the corner, 0.2 · 0.3 = 0.06 m².
    </p>
  ),

  definition: (
    <>
      <p>
        Let f be a function of two variables whose partial derivatives at (a, b) exist. The candidate for the <em>tangent plane</em> there has the height and the two slopes of f:
      </p>
      <Formula display tex={(c) => `\\begin{aligned} L(\\Delta x, \\Delta y) &= f(a,b)\\\\ &\\;+ ${c("basisI", "\\tfrac{\\partial f}{\\partial x}\\,\\Delta x")} + ${c("basisJ", "\\tfrac{\\partial f}{\\partial y}\\,\\Delta y")} \\end{aligned}`} />
      <p>
        f is <em>differentiable</em> at (a, b) if this plane misses the surface by so little that even the error divided by the length of the step goes to 0:
      </p>
      <Formula display tex="\frac{f(a+\Delta x,\,b+\Delta y) - L(\Delta x, \Delta y)}{\sqrt{\Delta x^2 + \Delta y^2}} \to 0" />
      <p>
        as the step (Δx, Δy) shrinks to (0, 0), from whatever direction. Only then is the plane called the tangent plane. If both partial derivatives exist near the point and are continuous there, f is differentiable. That covers every polynomial.
      </p>
    </>
  ),

  why: {
    title: "Why the error shrinks so fast for a garden",
    collapsed: true,
    body: (
      <>
        <p>For the area f = xy, multiply out:</p>
        <Formula display tex={(c) => `\\begin{aligned} &(a+\\Delta x)(b+\\Delta y)\\\\ &\\;= ab + ${c("basisI", "b\\,\\Delta x")} + ${c("basisJ", "a\\,\\Delta y")} + \\Delta x\\,\\Delta y \\end{aligned}`} />
        <p>
          The first three parts are the plane, so the error is exactly Δx · Δy, the corner. (With one variable, the same picture gives the{" "}
          <Link href="/concepts/derivative-rules" className="underline underline-offset-4">
            product rule
          </Link>
          .) How large can it be for a step of length s = √(Δx² + Δy²)? A square is never negative, so (|Δx| − |Δy|)² ≥ 0. Multiplied out, that says
        </p>
        <Formula display tex="|\Delta x\,\Delta y| \le \tfrac{1}{2}\left(\Delta x^2 + \Delta y^2\right) = \tfrac{1}{2}s^2" />
        <p>
          Divide by the length s: the error per meter of step is at most s/2, and that goes to 0 with s. So the plane is the tangent plane at every point. A step ten times as short makes the error exactly a hundred times as small, if its direction stays the same.
        </p>
        <p>
          The oval hill works the same way. There the error is exactly −(Δx² + 2Δy²), which is never larger than 2s². It is never positive, so this plane touches the hill at one point and lies above it everywhere else.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "A plane by hand",
      problem: <p>Find the tangent plane of h = 12 − x² − 2y² at (2, 1), and use it to estimate h(2.1, 1.1).</p>,
      solution: (
        <p>
          The height is 6. The slopes are −2x = −4 and −4y = −4, so the plane is 6 − 4Δx − 4Δy. With Δx = Δy = 0.1 it gives 5.2. The exact height is 12 − 4.41 − 2.42 = 5.17.
        </p>
      ),
      sandbox: { surface: "hill", view: "land", yaw: 0, pitch: 90, zoom: 1, p: [2, 1], dx: 0.1, dy: 0.1, plane: true },
    },
    {
      title: "A can that gets wider and lower",
      problem: <p>The radius of a can grows by 1% and its height shrinks by 1%. What happens to its volume V = πr²h?</p>,
      solution: (
        <p>
          The slopes are 2πrh and πr². So the change is about 2πrh · 0.01r − πr² · 0.01h = 0.01 · πr²h, which is 1% more. The radius counts twice because it is squared. Exactly, 1.01² · 0.99 = 1.009899, so the gain is 0.9899%.
        </p>
      ),
    },
    {
      title: "A plane from three heights",
      problem: <p>A flat roof is 3 m high at (0, 0), 4 m at (2, 0) and 2 m at (0, 4). How high is it at (2, 4)?</p>,
      solution: (
        <p>
          To the east it rises 1 m over 2 m, slope 1/2. To the north it falls 1 m over 4 m, slope −1/4. So z = 3 + x/2 − y/4, and at (2, 4) that is 3 + 1 − 1 = 3 m. Three points that aren&rsquo;t on one line on the map always fix one such plane.
        </p>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>Expecting a tangent plane to touch the surface at a single point and stay on one side.</>,
      fix: <>On the oval hill it does. On z = xy it cuts through: the error is Δx · Δy, so the surface is above the plane when both changes have the same sign, and below it when the signs differ.</>,
    },
    {
      mistake: <>Thinking that two partial derivatives are enough for a tangent plane.</>,
      fix: (
        <>
          Take √|xy|. Along both axes it is 0, so both partial derivatives at the origin are 0 and the only candidate is the level plane z = 0. But at (t, t) the height is |t|, after a step of length √2 |t|. The error divided by the length is always 1/√2 and never gets smaller.
        </>
      ),
    },
    {
      mistake: <>Using the plane far away from its point.</>,
      fix: <>Double both sides of the 10 × 5 garden, and the plane predicts a gain of 5 · 10 + 10 · 5 = 100 m². The real gain is 150 m². The plane is an estimate for small steps.</>,
    },
  ],

  check: [
    {
      question: <>What is the tangent plane of f(x, y) = x²y at (3, 2), and what does it say for (3.1, 1.9)?</>,
      answer: <>The height is 18, and the slopes are 2xy = 12 and x² = 9, so it is 18 + 12Δx + 9Δy. It gives 18 + 1.2 − 0.9 = 18.3. Exactly, 3.1² · 1.9 = 18.259.</>,
    },
    {
      question: <>You measure a table top as 200 cm by 100 cm, and each length may be off by up to 1 cm. By how much can the area be off?</>,
      answer: <>By about 100 · 1 + 200 · 1 = 300 cm². In the worst case, 201 · 101 = 20301, it is 301 cm².</>,
    },
    {
      question: <>Does |x| + |y| have a tangent plane at (1, 0)? And at (1, 1)?</>,
      answer: <>Not at (1, 0): the fold along the x-axis runs through that point. At (1, 1) it does. Near that point the surface is x + y, a plane already, so the estimate has no error at all until you reach a fold.</>,
    },
  ],
};
