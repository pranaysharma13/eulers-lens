// Theory for the divergence and curl page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 6c math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { CurlState } from "./math";

export const theory: ConceptTheory<CurlState> = {
  answer: (
    <p>
      Yes. In the stream (1 − y², 0) the curl is 2y, and a tiny wheel turns at half of that. Halfway to the north bank it turns counterclockwise at <strong>0.5 radians per second</strong>, one full turn in 4π ≈ 12.57 s. South of the middle it turns clockwise, and in the middle not at all.
    </p>
  ),

  definition: (
    <>
      <p>
        Let F = (P, Q) be a vector field in the plane whose components have continuous partial derivatives. At every point it has two numbers:
      </p>
      <Formula display tex={(c) => `${c("area", "\\text{div}\\,F")} = \\frac{\\partial P}{\\partial x} + \\frac{\\partial Q}{\\partial y}`} />
      <Formula display tex={(c) => `${c("output", "\\text{curl}\\,F")} = \\frac{\\partial Q}{\\partial x} - \\frac{\\partial P}{\\partial y}`} />
      <p>
        <em>Divergence</em> is the net flow out of a small region, divided by its area. If F is the velocity of a flow, a small patch that drifts along grows at the rate div F times its own area. A flow with divergence 0 everywhere keeps every area, and is called <em>incompressible</em>.
      </p>
      <p>
        <em>Curl</em> is the total along the edge of a small region, walked counterclockwise, divided by its area. If F is a velocity, a tiny wheel turns at half the curl, counterclockwise if it is positive.
      </p>
      <p>
        In space, a flow can spin around any axis, so there the curl is an arrow along the axis. Our number is its part that points up out of the plane. Divergence stays a number in space, and Gauss&rsquo;s theorem adds it up over a solid to get the flow out through its surface.
      </p>
    </>
  ),

  why: {
    title: "Why these two formulas measure spreading and spinning",
    collapsed: true,
    body: (
      <>
        <p>
          Take a small square with side s, whose southwest corner is at (x, y). We compare opposite sides. For a small s, all of this holds up to errors that vanish when we divide by s² and let s shrink.
        </p>
        <p>
          <strong>Flow out.</strong> Through the east side, water leaves at about P(x + s, y) · s, and through the west side it enters at about P(x, y) · s. The difference is about ∂P/∂x · s². North and south give ∂Q/∂y · s² in the same way. Divide the sum by the area s², and you have the divergence.
        </p>
        <p>
          <strong>Flow along the edge.</strong> Walk counterclockwise. On the east side you go north, which gives Q(x + s, y) · s, and on the west side you go south, which gives −Q(x, y) · s. Together that is about ∂Q/∂x · s². On the south side you go east, P(x, y) · s, and on the north side west, −P(x, y + s) · s. Together that is about −∂P/∂y · s². Divide by s², and you have the curl.
        </p>
        <p>
          <strong>Why half.</strong> If everything turns like a solid disk at the rate w, the velocity is (−wy, wx), and its curl is w + w = 2w. So the turning rate is half the curl.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "Where nothing spreads or spins",
      problem: <p>Find the points where the field (x² + y, 3x − xy) has divergence 0 and curl 0.</p>,
      solution: (
        <p>
          The divergence is 2x − x = x. The curl is (3 − y) − 1 = 2 − y. Both are 0 only at (0, 2). Everywhere else, a small patch grows, shrinks or turns.
        </p>
      ),
    },
    {
      title: "Make it incompressible",
      problem: <p>For which number c does the flow (x², cxy) keep the area of every patch of dye?</p>,
      solution: <p>The divergence is 2x + cx = (2 + c)x. It is 0 everywhere only if c = −2. The flow (x², −2xy) changes shapes, but no areas.</p>,
    },
    {
      title: "Is there a hill?",
      problem: <p>Is (y³, 3xy²) the gradient of some height?</p>,
      solution: (
        <p>
          The curl is 3y² − 3y² = 0 everywhere in the plane, so it can be. And it is: for h = xy³, ∂h/∂x = y³ and ∂h/∂y = 3xy².
        </p>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>&ldquo;Water that goes around in circles has curl.&rdquo;</>,
      fix: <>Not always. Around the bathtub drain the water circles, but away from the drain the curl is 0, and a tiny wheel keeps pointing the same way.</>,
    },
    {
      mistake: <>&ldquo;Water that flows straight has no curl.&rdquo;</>,
      fix: <>The stream flows dead straight and has curl 2y. What counts is how the speed changes from one side to the other.</>,
    },
    {
      mistake: <>&ldquo;Curl 0 means that the field is a gradient.&rdquo;</>,
      fix: <>That is true in the whole plane, or in any region without holes. The bathtub flow isn&rsquo;t defined at the drain, so there is a hole. One lap around it gives 2π, so it isn&rsquo;t the gradient of any height there.</>,
    },
  ],

  check: [
    {
      question: <>What are the divergence and the curl of (3x − y, 4x + 2y)?</>,
      answer: <>Divergence 3 + 2 = 5, and curl 4 − (−1) = 5.</>,
    },
    {
      question: <>In the stream, where does a wheel turn fastest?</>,
      answer: <>Close to the banks. There |y| is almost 1, so the wheel turns at almost 1 radian per second, although the water there hardly moves.</>,
    },
    {
      question: <>1 m² of dye floats in the flow (−x, −y). How large is it after half a second?</>,
      answer: <>The divergence is −2, so its area is e<sup>−1</sup> ≈ 0.3679 m².</>,
    },
  ],
};
