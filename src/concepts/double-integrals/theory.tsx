// Theory for the double integrals page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 6b math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { DoubleState } from "./math";

export const theory: ConceptTheory<DoubleState> = {
  answer: (
    <p>
      <strong>Exactly half.</strong> The hill 12 − x² − 2y² holds 36√2 π ≈ 159.9 blocks of 100 m³, and the can holds 72√2 π ≈ 319.9. The hill&rsquo;s level slices shrink in a straight line, from the whole base to 0.
    </p>
  ),

  definition: (
    <>
      <p>
        Let f be continuous on a bounded region D, edge included, whose edge is made of finitely many smooth curves. Cut the plane into squares of width w. For every square with its center in D, multiply f at the center by the area w², and add up. As w goes to 0, these sums close in on one number, the <em>double integral</em>:
      </p>
      <Formula display tex={(c) => `\\iint_D ${c("output", "f")}\\,dA = \\lim_{w\\to 0} \\sum_i ${c("output", "f(x_i, y_i)")}\\,w^2`} />
      <p>
        <strong>Slices.</strong> For a continuous f on a rectangle a ≤ x ≤ b, c ≤ y ≤ d, you can integrate in one variable first and then in the other. Both orders agree (Fubini&rsquo;s theorem, stated without proof):
      </p>
      <Formula display tex={(c) => `\\begin{aligned} \\iint_D f\\,dA &= \\int_a^b ${c("area", "\\Big(\\int_c^d f\\,dy\\Big)")}\\,dx\\\\ &= \\int_c^d ${c("area", "\\Big(\\int_a^b f\\,dx\\Big)")}\\,dy \\end{aligned}`} />
      <p>
        The inner integral is the area of one slice. If D lies between two continuous curves, p(x) ≤ y ≤ q(x), these are the inner limits. <strong>The average</strong> of f on D is the double integral divided by the area of D.
      </p>
      <p>
        <strong>Polar coordinates.</strong> For round regions, x = r cos θ and y = r sin θ often make the limits simple. Then dA = r dr dθ (also without proof): the same small angle covers a longer arc farther out.
      </p>
    </>
  ),

  why: {
    title: "Why level slices work, and where the half comes from",
    collapsed: true,
    body: (
      <>
        <p>
          Let A(z) be the area of the hill&rsquo;s slice at height z. Cut the hill into layers of thickness d. The slices shrink on the way up, so the layer from z to z + d holds at most A(z) · d and at least A(z + d) · d.
        </p>
        <p>
          Add up all layers. The two estimates use the same areas, except that only the upper one has A(0) and only the lower one A(12) = 0. They differ by A(0) · d, which goes to 0 with d. Both close in on
        </p>
        <Formula display tex={(c) => `V = \\int_0^{12} ${c("area", "A(z)")}\\,dz`} />
        <p>
          So two solids with equal slice areas at every height have the same volume: <em>Cavalieri&rsquo;s principle</em>.
        </p>
        <p>
          Let B be the area of the base. For the hill, B(1 − z/12) gives 6B, half of the can&rsquo;s 12B. For the cone, B(1 − z/12)² gives 4B, a third. For the dome, B(1 − z²/144) gives 8B, two thirds.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "The landscape xy, both ways",
      problem: <p>Find the double integral of xy over 0 ≤ x ≤ 2, 0 ≤ y ≤ 3.</p>,
      solution: (
        <p>
          At a fixed x, the slice is ∫₀³ xy dy = 4.5x. Then ∫₀² 4.5x dx = 2.25 · 4 = 9. At a fixed y, the slice is ∫₀² xy dx = 2y, and ∫₀³ 2y dy = 9 again.
        </p>
      ),
      sandbox: { shape: "land", mode: "upright", axis: "x", cut: 1, yaw: -132, pitch: 50 },
    },
    {
      title: "A triangle, both ways",
      problem: <p>Find the double integral of 2y over the triangle with corners (0, 0), (4, 0) and (4, 2).</p>,
      solution: (
        <p>
          At a fixed x, y runs from 0 to x/2. The slice is (x/2)² = x²/4, and ∫₀⁴ x²/4 dx = 64/12 = 16/3. At a fixed y, x runs from 2y to 4. The slice is 2y(4 − 2y) = 8y − 4y², and from 0 to 2 that gives 16 − 32/3 = 16/3.
        </p>
      ),
    },
    {
      title: "The average temperature of a plate",
      problem: <p>A plate covers 0 ≤ x ≤ 3, 0 ≤ y ≤ 2. At (x, y) its temperature is 20 + 4x + 6y degrees. What is its average?</p>,
      solution: (
        <p>
          At a fixed x, ∫₀² (20 + 4x + 6y) dy = 40 + 8x + 12 = 52 + 8x. Then ∫₀³ (52 + 8x) dx = 156 + 36 = 192. The plate has area 6, so the average is 192/6 = 32 degrees.
        </p>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>Swapping the order without changing the limits.</>,
      fix: <>In the triangle, 0 to x/2 and 0 to 4 became 2y to 4 and 0 to 2. Draw the region before you swap. The outer limits must be numbers.</>,
    },
    {
      mistake: <>Taking the average for the middle between highest and lowest.</>,
      fix: <>For the hill that happens to work: 6 m. But the cone has an average height of 4 m, and the dome of 8 m.</>,
    },
    {
      mistake: <>Counting volume below 0 as positive.</>,
      fix: <>Where f is negative, the volume between surface and ground counts as negative.</>,
    },
  ],

  check: [
    {
      question: <>What is the double integral of 6x²y over 0 ≤ x ≤ 1, 0 ≤ y ≤ 2?</>,
      answer: <>At a fixed y, the slice is ∫₀¹ 6x²y dx = 2y. Then ∫₀² 2y dy = 4.</>,
    },
    {
      question: <>What fraction of the hill lies above 9 m?</>,
      answer: <>1/16. The top is a smaller hill that also fills half of its can, with a quarter of the base and a quarter of the height.</>,
    },
    {
      question: <>Without calculating: what is the double integral of xy over −2 ≤ x ≤ 2, 0 ≤ y ≤ 3?</>,
      answer: <>0. At (−x, y) the height is the opposite of that at (x, y), so west and east cancel.</>,
    },
  ],
};
