// Theory for the gradient page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 5c math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { GradientState } from "./math";

const OVAL = { hill: "oval", yaw: 0, pitch: 90, cut: "none" } as const;

export const theory: ConceptTheory<GradientState> = {
  answer: (
    <p>
      No. At (2, 1) the steepest way up is the gradient, <strong>(−4, −4)</strong>, exactly southwest, with slope 4√2 ≈ 5.657. Straight toward the summit, the slope is only 12/√5 ≈ 5.367.
    </p>
  ),

  definition: (
    <>
      <p>
        For a function h of two variables, the <em>partial derivative</em> with respect to x is an ordinary derivative with y held still:
      </p>
      <Formula display tex={(c) => `${c("basisI", "\\frac{\\partial h}{\\partial x}")}(x, y) = \\lim_{t\\to 0}\\frac{h(x+t,\\,y) - h(x, y)}{t}`} />
      <p>
        and in the same way for y. Together they form the <em>gradient</em>, an arrow at each point of the map:
      </p>
      <Formula display tex={(c) => `${c("vector", "\\nabla h")} = \\left(${c("basisI", "\\frac{\\partial h}{\\partial x}")},\\; ${c("basisJ", "\\frac{\\partial h}{\\partial y}")}\\right)`} />
      <p>When both partial derivatives exist and are continuous near a point, three things hold there:</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          In a direction u of length 1, the slope is <Formula tex={(c) => `${c("vector", "\\nabla h")}\\cdot ${c("input", "u")}`} />.
        </li>
        <li>If the gradient isn&rsquo;t 0, it points in the direction of the largest slope, and its length is that slope.</li>
        <li>If the gradient isn&rsquo;t 0, it is at right angles to the contour line through the point.</li>
      </ul>
    </>
  ),

  why: {
    title: "Why all three hold on this hill",
    collapsed: true,
    body: (
      <>
        <p>
          <strong>The slope in any direction.</strong> Start at any point (x, y) and walk a distance t in the direction u = (a, b), where a² + b² = 1. Put x + ta and y + tb into h = 12 − x² − 2y² and multiply out:
        </p>
        <Formula display tex={(c) => `\\begin{aligned} &h(x + ta,\\,y + tb) - h(x, y)\\\\ &\\;= (${c("basisI", "-2x")}\\,a ${c("basisJ", "-\\,4y")}\\,b)\\,t - (a^2 + 2b^2)\\,t^2 \\end{aligned}`} />
        <p>
          Divide by t and let t go to 0. The last part vanishes, and what remains is −2xa − 4yb, the dot product of the gradient (−2x, −4y) and u.
        </p>
        <p>
          <strong>The steepest direction.</strong> Since |u| = 1, the dot product is |∇h| cos θ, with θ the angle between the two arrows. That is largest when θ = 0, and then it is |∇h|.
        </p>
        <p>
          <strong>The right angle.</strong> Take a direction u at right angles to a gradient that isn&rsquo;t 0. Then the first part is 0, and the height changes by exactly −(a² + 2b²)t². That is negative for every t except 0. So the straight line in the direction u touches the
          contour line at one point and lies outside it everywhere else. It is the tangent.
        </p>
        <p>The same steps work for every hill of this kind. For other smooth functions the three facts hold as well. The proof uses the chain rule, and the page “The chain rule: height along a path” gives it.</p>
      </>
    ),
  },

  examples: [
    {
      title: "A gradient by hand",
      problem: <p>On the oval hill, find the gradient at (1.5, 1) and the steepest slope there.</p>,
      solution: (
        <p>
          The gradient is (−2 · 1.5, −4 · 1) = (−3, −4). Its length is √(9 + 16) = 5, so the steepest way up climbs 5 meters per square.
        </p>
      ),
      sandbox: { ...OVAL, p: [1.5, 1], gradient: true, parts: true },
    },
    {
      title: "The slope in a given direction",
      problem: <p>From (2, 1), how steep is it to the northwest?</p>,
      solution: (
        <p>
          Northwest is u = (−1/√2, 1/√2). The slope is (−4)(−1/√2) + (−4)(1/√2) = 0. That way you walk along the contour line, at right angles to the gradient.
        </p>
      ),
      sandbox: { ...OVAL, p: [2, 1], turn: true, dir: 135 },
    },
    {
      title: "The path of steepest ascent",
      problem: <p>Why does the steepest path from (2, 1) follow y = x²/4?</p>,
      solution: (
        <p>
          On the map, the gradient (−2x, −4y) has slope −4y/(−2x) = 2y/x. The curve y = x²/4 has slope x/2, and 2y/x = 2(x²/4)/x = x/2 as well. So at every point with x &gt; 0, the curve goes the way the gradient points. It also passes through (2, 1), because 4/4 = 1.
        </p>
      ),
      sandbox: { ...OVAL, p: [2, 1], path: true, straight: true, gradient: false },
    },
  ],

  pitfalls: [
    {
      mistake: <>Drawing the gradient as an arrow that climbs the hillside.</>,
      fix: <>It lies flat on the map. It has two parts, one for x and one for y, and it tells you which way to walk. How steep it gets is its length.</>,
    },
    {
      mistake: <>Reading the gradient as &ldquo;the way to the top&rdquo;.</>,
      fix: <>It only knows the ground around one point. On the oval hill it points straight at the summit only from places on the two axes.</>,
    },
    {
      mistake: <>Assuming that a gradient of 0 means a summit.</>,
      fix: <>It can also be the bottom of a valley, or a mountain pass: for x² − y² both partial derivatives are 0 at (0, 0), but the ground rises to the east and falls to the north.</>,
    },
    {
      mistake: <>Taking the dot product with an arrow that isn&rsquo;t of length 1.</>,
      fix: <>Toward the summit from (2, 1), the arrow is (−2, −1) with length √5. Without dividing by √5 you get 12, not the slope 12/√5.</>,
    },
  ],

  check: [
    {
      question: <>For f(x, y) = x² + 3xy, what are the two partial derivatives?</>,
      answer: <>∂f/∂x = 2x + 3y, because y counts as a fixed number. ∂f/∂y = 3x, because x² doesn&rsquo;t change with y.</>,
    },
    {
      question: <>On the round hill 12 − x² − y², is straight toward the summit always the steepest way?</>,
      answer: <>Yes, from every point except the summit itself. The gradient is (−2x, −2y), which is the arrow to the summit, (−x, −y), times 2.</>,
    },
    {
      question: <>At some point the gradient is (6, 8). What are the largest and the smallest slope there?</>,
      answer: <>10 and −10. The length is √(36 + 64) = 10, and the opposite direction goes down just as steeply.</>,
    },
  ],
};
