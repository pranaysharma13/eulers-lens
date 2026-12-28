// Theory for the Green's theorem page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 6c math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { GreenState } from "./math";

export const theory: ConceptTheory<GreenState> = {
  answer: (
    <p>
      Yes. Each side adds ½(x₁y₂ − x₂y₁), which needs only its two corners. For the field (0, 0), (4, 0), (5, 3), (2, 5), (0, 3) that is 0 + 6 + 9.5 + 3 + 0 = <strong>18.5 squares</strong>, or 1850 m² with squares of 10 m by 10 m.
    </p>
  ),

  definition: (
    <>
      <p>
        Let D be a region in the plane whose edge C is one closed curve that doesn&rsquo;t cross itself and is made of finitely many smooth pieces. Walk along C <em>counterclockwise</em>, with D on your left. Let F = (P, Q) have continuous partial derivatives on D and its edge. Then <em>Green&rsquo;s theorem</em> says:
      </p>
      <Formula display tex={(c) => `\\oint_{${c("input", "C")}} P\\,dx + Q\\,dy = \\iint_D \\left(${c("output", "\\frac{\\partial Q}{\\partial x} - \\frac{\\partial P}{\\partial y}")}\\right) dA`} />
      <p>
        On the left, P dx + Q dy is another way to write F · dr, the total along the walk. On the right, the curl is added up over the inside.
      </p>
      <p>
        If the curl is 1, the right side is the area of D. The fields (−y, x)/2, (0, x) and (−y, 0) all do this. For a polygon with the corners (x₁, y₁), …, (xₙ, yₙ) in counterclockwise order, the first one gives the <em>shoelace formula</em>. After the last corner comes the first one again:
      </p>
      <Formula display tex={(c) => `${c("area", "\\text{area}")} = \\tfrac12 \\sum_{i=1}^{n} (x_i y_{i+1} - x_{i+1} y_i)`} />
    </>
  ),

  why: {
    title: "Why the edge knows the inside",
    collapsed: true,
    body: (
      <>
        <p>
          <strong>A rectangle.</strong> Take a ≤ x ≤ b and c ≤ y ≤ d. On the east side you walk north and collect Q(b, y), on the west side you walk south and collect −Q(a, y). By the fundamental theorem of calculus,
        </p>
        <Formula display tex={(c) => `\\begin{aligned} \\int_c^d &\\big(Q(b, y) - Q(a, y)\\big)\\,dy \\\\ &= \\int_c^d\\!\\int_a^b ${c("output", "\\frac{\\partial Q}{\\partial x}")}\\,dx\\,dy \\end{aligned}`} />
        <p>
          The south and north sides give P(x, c) − P(x, d), which adds up to minus the double integral of ∂P/∂y. Together that is the theorem for a rectangle.
        </p>
        <p>
          <strong>Gluing.</strong> Put two regions side by side. Their shared edge is walked once in each direction, so it cancels. What is left is the walk around both together, and the insides add up. So if the theorem holds for the pieces, it holds for the whole.
        </p>
        <p>
          <strong>Other shapes.</strong> Pieces with a slanted or curved side work in the same way: integrate along each line from edge to edge, and use the fundamental theorem there. A full proof for every region of the theorem needs more care than we take here.
        </p>
        <p>
          <strong>In space.</strong> For a surface with an edge, the same sum of small laps is Stokes&rsquo; theorem. For a solid, the flow out through its surface is the sum of the divergence inside, which is Gauss&rsquo;s theorem.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "A triangle away from the tower",
      problem: <p>Find the area of the triangle with corners (1, 1), (4, 2) and (2, 5).</p>,
      solution: (
        <p>
          ½(1 · 2 − 4 · 1) = −1, then ½(4 · 5 − 2 · 2) = 8, then ½(2 · 1 − 1 · 5) = −1.5. The sum is 5.5. Two sides count negative, because (0, 0) lies outside. Explore always has five corners, so there two of them sit halfway along a side.
        </p>
      ),
      sandbox: { pts: [[1, 1], [2.5, 1.5], [4, 2], [3, 3.5], [2, 5]], tower: [0, 0], wedges: true, sides: true, names: true, s: 1 },
    },
    {
      title: "A running track",
      problem: <p>A small track has two straight sides of 4 m, joined by half circles with a radius of 1 m. Find the area inside with the field (0, x).</p>,
      solution: (
        <p>
          Put the middle at (0, 0). On the straight sides y doesn&rsquo;t change, so (0, x) gives 0. On the east half circle x = 2 + cos t and dy = cos t dt, for t from −π/2 to π/2. The total is ∫ (2 cos t + cos² t) dt = 4 + π/2. The west one gives the same, so the area is 8 + π ≈ 11.14 m². That fits: a rectangle of 4 by 2, and one full circle. In the same way, the edge of the oval hill, x² + 2y² = 12, gives its base, 6√2 π ≈ 26.66 squares, the number on the double integrals page.
        </p>
      ),
    },
    {
      title: "Skip the five integrals",
      problem: <p>Find the total of F = (x² − 2y, 5x + y²) around the field of this page, counterclockwise.</p>,
      solution: (
        <p>
          The curl is 5 − (−2) = 7 everywhere. So the total is 7 · 18.5 = 129.5, without a single integral along a side. The parts x² and y² add nothing on a closed walk.
        </p>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>Walking the wrong way around.</>,
      fix: <>Clockwise, every total changes its sign: the field gives −18.5. The inside has to be on your left.</>,
    },
    {
      mistake: <>Forgetting the edge of a hole.</>,
      fix: <>If the field has a pond in it, the edge has two parts. Walk around the outside counterclockwise and around the pond clockwise, so that the ground is always on your left. The pond&rsquo;s area is then taken away.</>,
    },
    {
      mistake: <>Using the theorem although the field breaks down inside.</>,
      fix: <>The bathtub flow (−y, x)/(x² + y²) has curl 0 everywhere except at the drain, where it isn&rsquo;t defined. A lap around the drain gives 2π, not 0. The theorem doesn&rsquo;t apply there, because the drain is inside.</>,
    },
  ],

  check: [
    {
      question: <>What is the area of the four-sided field (0, 0), (3, 1), (4, 4), (1, 2)?</>,
      answer: <>½(0 + (3 · 4 − 4 · 1) + (4 · 2 − 1 · 4) + 0) = ½(8 + 4) = 6.</>,
    },
    {
      question: <>You walk counterclockwise around a region with an area of 5 in the field (−3y, 0). What is the total?</>,
      answer: <>The curl is 0 − (−3) = 3, so the total is 15.</>,
    },
    {
      question: <>The field is the gradient of a smooth hill. What does Green&rsquo;s theorem say about a closed walk?</>,
      answer: <>The curl of a gradient is 0, so the total is 0. You come back to the same height.</>,
    },
  ],
};
