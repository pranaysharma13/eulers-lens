// Theory for highest and lowest points. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the C3 math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { HighState } from "./math";
import { WallPicture } from "./WallPicture";

const link = "underline underline-offset-4";

export const theory: ConceptTheory<HighState> = {
  answer: (
    <p>
      At <strong>45°</strong>. With our speed the water then lands 10 m away. And no: 60° and 30° land at the same spot, <Formula tex="5\sqrt{3} \approx 8.66" /> m away. This holds on flat ground, for a jet
      that starts at ground level, without air resistance.
    </p>
  ),

  definition: (
    <>
      <p>
        On a stretch of the x-axis, f has its <strong>highest value</strong> at c if f(c) ≥ f(x) for every x in the stretch. It has a <strong>peak</strong> (a local maximum) at c if that is true for all x close
        enough to c. Turn the sign around for the lowest value and for a <strong>dip</strong>.
      </p>
      <p>Two facts carry this page:</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          A continuous function on a closed stretch a ≤ x ≤ b always has a highest and a lowest value. (This is the extreme value theorem. We use it without proof.)
        </li>
        <li>
          If f has a peak or a dip at c <em>inside</em> the stretch, and f has a slope there, then
        </li>
      </ul>
      <Formula display tex={(c) => `${c("slope", "f'(c)")} = 0.`} />
      <p>
        So only three kinds of places can win: flat places, places without a slope (corners), and the two ends. List them, calculate f at each, and compare.
      </p>
      <p>To find out what a flat place c is, when f has a slope near c:</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          If f′ changes from + to − at c, it is a peak. From − to +, a dip. If the sign is the same on both sides, neither.
        </li>
        <li>
          Or use the second slope, if it exists at c: <Formula tex={(c) => `${c("area", "f''(c)")} < 0`} /> means a peak, <Formula tex={(c) => `${c("area", "f''(c)")} > 0`} /> a dip. 0 tells you nothing.
        </li>
      </ul>
      <p>
        Where f″ &gt; 0 on a stretch, the graph bends up and lies above its tangents. Where f″ &lt; 0, it bends down and lies below them. An <strong>inflection point</strong> is a place where the
        bending switches.
      </p>
    </>
  ),

  why: {
    title: "Why a peak inside must be flat",
    collapsed: true,
    body: (
      <>
        <p>Let f have a peak at c, with room on both sides, and let the slope f′(c) exist. Take a small step h. Since c is a peak, f(c + h) − f(c) is never positive.</p>
        <Formula display tex="\frac{f(c+h) - f(c)}{h} \;\begin{cases} \le 0 & \text{for } h > 0 \\ \ge 0 & \text{for } h < 0 \end{cases}" />
        <p>
          For h &gt; 0 we divide something that is at most 0 by a positive number. For h &lt; 0 we divide it by a negative one. As h → 0 both sides tend to the same number f′(c). From the right it is at most 0, from
          the left at least 0. So it is 0.
        </p>
        <p>
          For a dip, turn all the signs around. At an end of the stretch only one of the two sides exists. So there the slope doesn&rsquo;t have to be 0.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "The shorter hike",
      problem: (
        <p>
          The trail is <Formula tex="2x^3 - 21x^2 + 60x" /> meters high after x km. You walk from 0 to 6 km. What are the highest and the lowest point?
        </p>
      ),
      solution: (
        <>
          <Formula display tex={(c) => `${c("slope", "f'(x)")} = 6x^2 - 42x + 60 = 6(x-2)(x-5)`} />
          <p>So it is flat at 2 and at 5. Now compare four heights: f(0) = 0, f(2) = 52, f(5) = 25 and f(6) = 36. The highest point is the hilltop with 52 m. The lowest is the start with 0 m.</p>
        </>
      ),
      sandbox: { fn: "trail", view: "graph", look: "free", x: 2, a: 0, b: 6 },
    },
    {
      title: "How fast should the boat go?",
      problem: (
        <p>
          An electric boat uses 500 + 2v³ watts at v km/h: 500 for its systems, the rest against the water. At which speed does it use the least energy per kilometer?
        </p>
      ),
      solution: (
        <>
          <p>One kilometer takes 1/v hours. So it costs</p>
          <Formula display tex={(c) => `\\begin{gathered} E(v) = \\frac{500}{v} + 2v^2 \\text{ Wh} \\\\[4pt] ${c("slope", "E'(v)")} = -\\frac{500}{v^2} + 4v \\end{gathered}`} />
          <p>
            E′ = 0 gives v³ = 125, so v = 5. Before that E′ is negative and after it positive, so this is the lowest value of all: E(5) = 150 Wh. Slower is not always cheaper. At 4 km/h it is 157 Wh, because
            the systems run longer. At 10 km/h it is 250 Wh.
          </p>
        </>
      ),
    },
    {
      title: "Where a normal curve bends",
      problem: (
        <p>
          Heights have the mean 170 cm and the standard deviation 10 cm, and follow a{" "}
          <Link href="/concepts/normal-distribution" className={link}>
            normal curve
          </Link>
          . Where does the curve switch its bending?
        </p>
      ),
      solution: (
        <p>
          The curve is the bell <Formula tex="e^{-z^2/2}" /> with z = (x − 170)/10, times a fixed number. That only moves and stretches it, and its inflection points move along. They are at z = −1 and z = 1, so at{" "}
          <strong>160 cm and 180 cm</strong>. Every normal curve switches exactly one standard deviation from its mean.
        </p>
      ),
      sandbox: { fn: "bell", view: "graph", look: "free", x: 1, a: -3, b: 3 },
    },
  ],

  pitfalls: [
    { mistake: <>Slope 0, so it must be a peak or a dip.</>, fix: <>x³ has slope 0 at x = 0 and climbs on both sides. Check whether the sign of the slope changes.</> },
    { mistake: <>f″ = 0, so the bending switches there.</>, fix: <>For x⁴, f″ = 12x² is 0 at x = 0. But it is positive on both sides, so the curve bends up all the way through. The sign of f″ has to change.</> },
    { mistake: <>Solving f′ = 0 and stopping there.</>, fix: <>On the whole trail the highest point is the end. On the roof 2 − |x| it is a corner. Neither shows up when you solve f′ = 0.</> },
    { mistake: <>There is always a highest value.</>, fix: <>Not without the ends. If you may tilt the jet up to 30° but not to 30° itself, every allowed angle can be beaten by a slightly larger one. The ≈ 8.66 m at 30° are never reached.</> },
  ],

  check: [
    { question: <>&ldquo;Prices are still rising, but more slowly.&rdquo; What are the signs of the first and the second slope of the price?</>, answer: <>The first is positive: prices rise. The second is negative: the slope gets smaller. This is not a peak yet.</> },
    { question: <>f′(3) = 0 and f″(3) = −2. What is at x = 3?</>, answer: <>A peak. The slope is falling as it passes through 0, so it goes from + to −.</> },
    { question: <>f(x) = 5 − 2x on the stretch from 1 to 4. Where is it highest?</>, answer: <>At x = 1, with the value 3. The slope is −2 everywhere, never 0. So only the ends are left.</> },
  ],

  deeper: {
    methods: [
      {
        title: "From words to one variable",
        body: (
          <>
            <p>
              You have 6 m of board for a bookshelf with 3 shelves and 2 uprights. Which shape gives the largest front? Call the width w and the height h, both in meters. The board gives one equation, the area is
              what you want to be large:
            </p>
            <Formula display tex="3w + 2h = 6, \qquad A = w \cdot h" />
            <p>Solve the first for h and put it into the second. Now there is only one variable:</p>
            <Formula display tex={(c) => `\\begin{gathered} A(w) = w \\cdot \\frac{6 - 3w}{2} = 3w - \\tfrac{3}{2}w^2 \\\\[4pt] ${c("slope", "A'(w)")} = 3 - 3w \\end{gathered}`} />
            <p>
              The slope is 0 at w = 1. At the ends, w = 0 and w = 2, the area is 0. So the best shelf is 1 m wide and 1.5 m high, with 1.5 m². Look where the board went: 3 m into the shelves, 3 m into the uprights.
              That is no accident. 3w and 2h always add up to 6, and two numbers with a fixed sum have the largest product when they are equal.
            </p>
          </>
        ),
      },
      {
        title: "Sketch a graph without a table",
        body: (
          <>
            <p>
              What does <Formula tex="f(x) = \tfrac{6}{x^2 + 3}" /> look like? Ask five questions.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Symmetry? Only x² appears, so left and right are mirror images.</li>
              <li>Zeros? None. It is always positive.</li>
              <li>Far out? It sinks toward 0.</li>
              <li>
                Slope? <Formula tex={(c) => `${c("slope", "f'(x) = \\tfrac{-12x}{(x^2+3)^2}")}`} />. Positive on the left, 0 at x = 0, negative on the right. So there is one peak, f(0) = 2.
              </li>
              <li>
                Bending? <Formula tex={(c) => `${c("area", "f''(x) = \\tfrac{36(x^2 - 1)}{(x^2+3)^3}")}`} />. It switches at −1 and 1, where f = 1.5.
              </li>
            </ul>
            <p>That is enough: a hill of height 2 that bends down between −1 and 1, and outside runs out flatter and flatter.</p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: (
          <>
            The café of the{" "}
            <Link href="/concepts/derivative-rules" className={link}>
              rules page
            </Link>{" "}
            takes (3 + 0.1t)(200 − 4t) dollars on day t. It closes after 7 days. Which day from t = 0 to t = 7 takes the most?
          </>
        ),
        answer: (
          <p>
            The slope is 0.1 · (200 − 4t) − 4 · (3 + 0.1t) = 8 − 0.8t. It is 0 only at t = 10, when the café is already closed. Until then it is positive, so the last day wins: 3.70 · 172 = $636.40.
          </p>
        ),
      },
      {
        question: <>You stand at the point (0, 1.5). Which point of the parabola y = x² is nearest?</>,
        answer: (
          <>
            <p>Make the square of the distance small. It is smallest at the same place, and has no root:</p>
            <Formula display tex="x^2 + (x^2 - 1.5)^2 = x^4 - 2x^2 + 2.25" />
            <p>
              The slope 4x³ − 4x is 0 at 0, 1 and −1. The values are 2.25, 1.25 and 1.25. Far out it grows without end. So the nearest points are (1, 1) and (−1, 1), at a distance of √1.25 ≈ 1.118. The lowest point of the parabola
              is 1.5 away.
            </p>
          </>
        ),
      },
      {
        question: <>For which numbers k does x³ + kx have a hill?</>,
        answer: (
          <p>
            Only for k &lt; 0. The slope is 3x² + k. For k &gt; 0 it is never 0. For k = 0 you get x³, flat but without a peak. For k &lt; 0 the slope is + far to the left, then −, then + again. So there is a hill, at{" "}
            <Formula tex="x = -\sqrt{-k/3}" />.
          </p>
        ),
      },
      {
        question: <>A function has the slope (x − 1)²(x − 4). Where are its peaks and dips?</>,
        answer: <p>The square never changes the sign. So the slope is negative before 4 (with a short 0 at x = 1) and positive after it. There is no peak, and one dip at x = 4.</p>,
      },
      {
        question: <>The trail has its hill at 2, its dip at 5, and bends at 3.5, exactly halfway. Is that so for every cubic with a hill and a dip?</>,
        answer: (
          <p>
            Yes. The slope of a cubic is a parabola. The hill and the dip are its two zeros. f″ is 0 where that parabola has its lowest or highest point, and by symmetry this is halfway between the zeros.
          </p>
        ),
      },
    ],
    aside: {
      title: "From a wall, 45° is no longer best",
      body: (
        <>
          <p>
            Put the same sprinkler on a wall 2.2 m high. Now a flatter jet wins: about 39.8°. It lands exactly 12 m away. Write t for tan θ. The jet from height H has the height
          </p>
          <Formula display tex="H + t\,x - \frac{x^2(1 + t^2)}{20}" />
          <p>
            after x meters. To land at x, this must be 0. That is a quadratic equation for t, and it has a solution only if x² ≤ 100 + 20H. The farthest x makes this an equality, and then there is just one solution, t =
            10/x. On the ground H = 0, so x = 10 and t = 1: that is 45°. On the wall x² = 100 + 44 = 144, so x = 12 and t = 10/12.
          </p>
          <WallPicture />
        </>
      ),
    },
  },
};
