// Theory for the vector fields page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 6c math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { FieldsState } from "./math";

export const theory: ConceptTheory<FieldsState> = {
  answer: (
    <p>
      No. In the whirlpool (−y, x), the water does <strong>π ≈ 3.142 J</strong> of work on the boat that takes the north half from (1, 0) to (−1, 0), and <strong>−π J</strong> on the boat that takes the south half. Straight through the middle, it does none.
    </p>
  ),

  definition: (
    <>
      <p>
        A <em>vector field</em> in the plane gives every point an arrow, F(x, y) = (P(x, y), Q(x, y)). Suppose P and Q are continuous, and a route C is given by a smooth path r(t) for t from a to b. The <em>line integral</em> of F along C is
      </p>
      <Formula display tex={(c) => `\\int_C ${c("vector", "F")}\\cdot d${c("input", "r")} = \\int_a^b ${c("vector", "F(r(t))")}\\cdot ${c("input", "r'(t)")}\\,dt`} />
      <p>
        Its value doesn&rsquo;t depend on how fast you travel, only on the route and its direction. Routes with corners are added up leg by leg. If F is a force, the integral is the <em>work</em> it does.
      </p>
      <p>
        If F = ∇h for some function h, the field is a <em>gradient field</em>, also called conservative. Then the integral is h(end) − h(start). This is the fundamental theorem of calculus for routes.
      </p>
      <p>
        For a continuous field, &ldquo;every route between the same two points gives the same total&rdquo; and &ldquo;every closed route gives 0&rdquo; say the same thing. In a region where any two points can be joined by a route, both are true exactly for gradient fields.
      </p>
    </>
  ),

  why: {
    title: "Why only start and goal count in a gradient field",
    collapsed: true,
    body: (
      <>
        <p>
          Let h have continuous partial derivatives, and let r(t) be the path. By the chain rule, your height h(r(t)) changes at the rate ∇h(r(t)) · r′(t). That is exactly what the line integral adds up. So, by the fundamental theorem of calculus,
        </p>
        <Formula display tex={(c) => `\\int_a^b ${c("vector", "\\nabla h(r(t))")}\\cdot ${c("input", "r'(t)")}\\,dt = ${c("output", "h(r(b))")} - ${c("output", "h(r(a))")}`} />
        <p>
          <strong>Closed routes.</strong> Take two routes from A to B. Go out along the first and back along the second. Going back flips the sign, so the closed route gives the difference of the two totals. If closed routes always give 0, the two totals are equal. The other way around, cut a closed route at two points to get two routes with the same ends.
        </p>
        <p>
          <strong>Building the height.</strong> If routes don&rsquo;t matter, fix a starting point and let h(x, y) be the total along any route to (x, y). A small step to the east then changes h by about P times the step, so ∂h/∂x = P. In the same way ∂h/∂y = Q.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "By ramp or by ladder",
      problem: <p>You carry a 10 kg box up to a shelf 3 m high, once over a long ramp and once up a ladder. How much work do you do against gravity? Take g = 9.81 m/s².</p>,
      solution: (
        <p>
          Gravity near the ground pulls with the same force everywhere, 98.1 N straight down. That is a gradient field, so only the height counts: 98.1 · 3 = 294.3 J, on both routes. The ramp is easier because the same work is spread over a longer way.
        </p>
      ),
    },
    {
      title: "One field, two totals",
      problem: <p>Let F = (y³, xy²). Go from (0, 0) to (1, 1), first through (1, 0), then through (0, 1).</p>,
      solution: (
        <>
          <p>
            Through (1, 0): on the way east y = 0, so P = 0 and the total is 0. On the way north x = 1, and ∫ y² dy from 0 to 1 is 1/3.
          </p>
          <p>
            Through (0, 1): on the way north x = 0, so Q = 0. On the way east y = 1, so P = 1 along 1 unit, which gives 1. The totals 1/3 and 1 differ, so F is not the gradient of any height.
          </p>
        </>
      ),
    },
    {
      title: "The whirlpool around a rectangle",
      problem: <p>Walk counterclockwise around the rectangle with corners (0, 0), (3, 0), (3, 2) and (0, 2) in the whirlpool (−y, x).</p>,
      solution: (
        <p>
          The first side and the last one lie on lines through the middle, so they give 0. Going north at x = 3 gives 3 · 2 = 6. Going west at y = 2 gives 2 · 3 = 6. The total is 12, twice the area of the rectangle. That is no accident, and Green&rsquo;s theorem explains it. Explore shows the two sides that count for a 2 by 1 rectangle: 2 + 2 = 4, again twice the area.
        </p>
      ),
      sandbox: { field: "whirl", route: "corner", from: [2, 0], to: [0, 1], corner: [2, 1], wedges: true, s: 1 },
    },
  ],

  pitfalls: [
    {
      mistake: <>Forgetting the direction of travel.</>,
      fix: <>The same route walked backward has the opposite total. The north half gives π from east to west, and −π from west to east.</>,
    },
    {
      mistake: <>Taking neat arrows for the gradient of something.</>,
      fix: <>The whirlpool looks perfectly regular, but one lap gives 2π instead of 0. One closed route with a total other than 0 is enough to rule out a height.</>,
    },
    {
      mistake: <>Thinking that a longer route means more work.</>,
      fix: <>Only the part of the arrows along the route counts. The detour through (2.5, 1) is almost twice as long as the route through (0, 1), and both give 2 J.</>,
    },
  ],

  check: [
    {
      question: <>In the whirlpool, what does a route from (1, 0) to (−1, 0) through the corner (−2, −1) give?</>,
      answer: <>2b with b = −1, so −2 J. The −2 for the east–west place doesn&rsquo;t matter.</>,
    },
    {
      question: <>The field (x, y) is the gradient of (x² + y²)/2. What is its total from (1, 0) to (0, 3)?</>,
      answer: <>9/2 − 1/2 = 4, on every route.</>,
    },
    {
      question: <>A closed walk on the oval hill passes over the summit. What is the total of ∇h along it?</>,
      answer: <>0. You end at the height at which you started.</>,
    },
  ],
};
