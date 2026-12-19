// Theory for the unit circle page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 3b math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { UCState } from "./math";

const SHOW = { showTriangle: true, showWave: false, showMirror: false, snap15: false, sweep: false } as const;

export const theory: ConceptTheory<UCState> = {
  answer: (
    <p>
      Exactly <strong>0.5 km</strong> north. One twelfth of 360° is 30°, so you are at (cos 30°, sin 30°) = (√3/2, 1/2)
      km from the center, and sin 30° = 1/2. Along the way you walked one twelfth of the circumference 2π km, which is π/6
      ≈ 0.5236 km.
    </p>
  ),

  definition: (
    <>
      <p>
        The <em>unit circle</em> is x² + y² = 1. Turn counterclockwise from (1, 0) through an angle θ (clockwise if θ is
        negative). The point you reach defines both functions at once:
      </p>
      <Formula display tex={(c) => `(x, y) = (${c("input", "\\cos\\theta")},\\ ${c("output", "\\sin\\theta")}).`} />
      <p>
        The angle in <em>radians</em> is the length of the arc walked, so a full turn is 2π and 180° = π rad: θ in
        radians is θ in degrees times π/180. Where cos θ ≠ 0, tan θ = sin θ / cos θ, the slope of the radius. For an
        acute angle this matches the right-triangle ratios: scale the triangle so its hypotenuse is 1, and the adjacent
        and opposite sides become cos θ and sin θ.
      </p>
    </>
  ),

  why: {
    title: "Why cos² + sin² = 1, and where the exact values come from",
    body: (
      <>
        <p>
          The point (cos θ, sin θ) lies on the circle x² + y² = 1, so cos²θ + sin²θ = 1 for every θ. Equivalently, its
          distance from the origin is 1, which is the Pythagorean theorem on the triangle with legs |cos θ| and |sin θ|.
        </p>
        <p>
          At 30°, the points at 30° and −30° and the origin form a triangle with two sides 1 and a 60° angle between
          them. Its other two angles are equal and sum to 120°, so it is equilateral, its third side is 1, and the
          x-axis halves it: sin 30° = 1/2. Then cos 30° = √(1 − 1/4) = √3/2. At 45° the point is on y = x, so 2x² = 1 and
          both coordinates are √2/2. Reflecting in y = x swaps the coordinates, which turns 30° into 60°.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "An angle in the third quadrant: 210°",
      problem: <p>Find cos 210° and sin 210°.</p>,
      solution: (
        <p>
          210° = 180° + 30°: the 30° point turned halfway round, which flips both signs. So (cos 210°, sin 210°) = (−√3/2,
          −1/2) ≈ (−0.866, −0.5).
        </p>
      ),
      sandbox: { deg: 210, traced: 0, ...SHOW },
    },
    {
      title: "From radians: θ = 3π/4",
      problem: <p>Where on the unit circle is θ = 3π/4, and what is tan θ there?</p>,
      solution: (
        <p>
          3π/4 rad = 3/4 · 180° = 135°, the 45° point mirrored across the y-axis: (−√2/2, √2/2). So tan 135° = (√2/2)/(−√2/2)
          = −1: the radius slopes down to the right at exactly 45°.
        </p>
      ),
      sandbox: { deg: 135, traced: 0, ...SHOW, showTan: true },
    },
    {
      title: "An angle of 1 radian",
      problem: <p>Where is the point after walking a distance of exactly 1 along the unit circle?</p>,
      solution: (
        <p>
          That is θ = 1 rad = 180°/π ≈ 57.30°. Neither coordinate has a simple exact form here, so decimals are the honest
          answer: cos 1 ≈ 0.5403 and sin 1 ≈ 0.8415. They still satisfy cos²1 + sin²1 = 1 exactly.
        </p>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>Expecting sin θ to grow in step with θ, so that sin 30° is a third of sin 90°.</>,
      fix: <>sin 30° = 1/2, not 1/3. The height rises fast near 0° and slowly near 90°, because the circle levels off.</>,
    },
    {
      mistake: <>A calculator in the wrong angle mode.</>,
      fix: <>In radian mode, &ldquo;sin 30&rdquo; means sin of 30 radians ≈ −0.9880. Check the mode, or convert: 30° = π/6 rad.</>,
    },
    {
      mistake: <>Reading sin²θ as sin(θ²).</>,
      fix: <>sin²θ means (sin θ)². At 30° that is (1/2)² = 1/4.</>,
    },
    {
      mistake: <>Saying tan 90° is infinite.</>,
      fix: (
        <>
          At 90°, cos θ = 0, so sin θ / cos θ has no value: tan 90° is undefined. Near 90° it is very large (tan 89° ≈
          57.29), and just past 90° it is very negative.
        </>
      ),
    },
  ],

  check: [
    {
      question: <>What is sin 330°?</>,
      answer: <>330° is 30° below the positive x-axis, the 30° point mirrored in the x-axis, so sin 330° = −1/2.</>,
    },
    {
      question: <>What is cos 180°?</>,
      answer: <>Half a lap from (1, 0) is (−1, 0), so cos 180° = −1 (and sin 180° = 0).</>,
    },
    {
      question: <>How many radians is 90°?</>,
      answer: <>A quarter of 2π: π/2 ≈ 1.571.</>,
    },
  ],
};
