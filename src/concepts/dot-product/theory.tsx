// Theory for the dot product page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 3c math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { DotState } from "./math";

const u = (c: (n: "basisI", t: string) => string) => c("basisI", "u");

export const theory: ConceptTheory<DotState> = {
  answer: (
    <p>
      Yes: the angle is exactly <strong>45°</strong>. The dot product is 3·1 + 1·2 = 5 and the lengths are √10 and √5,
      so cos θ = 5/(√10·√5) = 5/√50 = √2/2, and the only angle from 0° to 180° with that cosine is 45°.
    </p>
  ),

  definition: (
    <>
      <p>For two arrows u = (u₁, u₂) and v = (v₁, v₂) in the plane, the dot product is the number</p>
      <Formula display tex={(c) => `${u(c)}\\cdot${c("basisJ", "v")} = ${c("basisI", "u_1")}${c("basisJ", "v_1")} + ${c("basisI", "u_2")}${c("basisJ", "v_2")}.`} />
      <p>When neither arrow is zero and θ is the angle between them (from 0° to 180°),</p>
      <Formula
        display
        tex={(c) => `${u(c)}\\cdot${c("basisJ", "v")} = |${u(c)}|\\,|${c("basisJ", "v")}|\\,${c("input", "\\cos\\theta")}.`}
      />
      <p>
        So u·v &gt; 0 when θ &lt; 90°, u·v = 0 when θ = 90°, and u·v &lt; 0 when θ &gt; 90°. For v ≠ 0, the shadow
        (projection) of u on the line of v has signed length u·v / |v|, and the shadow arrow is (u·v / |v|²)·v. The dot
        product is symmetric (u·v = v·u), it distributes (u·(v + w) = u·v + u·w), and u·u = |u|².
      </p>
    </>
  ),

  why: {
    title: "Why u·v = |u| |v| cos θ",
    collapsed: true,
    body: (
      <>
        <p>
          Suppose first that u and v are not zero and not on one line, so the arrows u, v and u − v form a triangle, with
          angle θ between u and v. The law of cosines (from the Pythagorean theorem page) gives
        </p>
        <Formula display tex={(c) => `|${u(c)} - ${c("basisJ", "v")}|^2 = |${u(c)}|^2 + |${c("basisJ", "v")}|^2 - 2\\,|${u(c)}|\\,|${c("basisJ", "v")}|\\,${c("input", "\\cos\\theta")}.`} />
        <p>The same length squared can be expanded with coordinates, using u·u = |u|²:</p>
        <Formula
          display
          tex={(c) => `\\begin{aligned} |${u(c)} - ${c("basisJ", "v")}|^2 &= (u_1 - v_1)^2 + (u_2 - v_2)^2 \\\\[4pt] &= |${u(c)}|^2 + |${c("basisJ", "v")}|^2 - 2\\,(${u(c)}\\cdot${c("basisJ", "v")}). \\end{aligned}`}
        />
        <p>
          The two right-hand sides are equal, so u·v = |u| |v| cos θ. If u and v lie on one line, then v = ku for some
          number k ≠ 0, and both sides equal k|u|² (θ is 0° when k &gt; 0 and 180° when k &lt; 0), so the formula holds
          there too. The shadow follows: in the right triangle made by u, its shadow and the drop line, the shadow has
          signed length |u| cos θ = u·v / |v|.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "Are (4, −2) and (1, 2) perpendicular?",
      problem: <p>Decide without drawing whether the arrows (4, −2) and (1, 2) meet at a right angle.</p>,
      solution: <p>(4, −2)·(1, 2) = 4 − 4 = 0, and neither arrow is zero, so yes: they meet at exactly 90°.</p>,
      sandbox: { u: [4, -2], v: [1, 2], same: false, showAngle: true, showProjection: false },
    },
    {
      title: "The angle between (1, 0) and (3, 4)",
      problem: <p>Find the angle between the arrows (1, 0) and (3, 4).</p>,
      solution: (
        <p>
          The dot product is 3, and the lengths are 1 and √(9 + 16) = 5, so cos θ = 3/5. That is not one of the special
          values, so θ ≈ 53.13°. The cosine is exact; the angle in degrees is rounded.
        </p>
      ),
      sandbox: { u: [1, 0], v: [3, 4], same: false, showAngle: true, showProjection: false },
    },
    {
      title: "The shadow of (2, 3) on (4, 2)",
      problem: <p>How long is the shadow of u = (2, 3) on the line of v = (4, 2), and where does it end?</p>,
      solution: (
        <p>
          u·v = 8 + 6 = 14 and |v| = √20 = 2√5, so the shadow length is 14/(2√5) = 7√5/5 ≈ 3.130. The shadow arrow is
          (14/20)·(4, 2) = (2.8, 1.4).
        </p>
      ),
      sandbox: { u: [2, 3], v: [4, 2], same: false, showAngle: false, showProjection: true, snap: false },
    },
  ],

  pitfalls: [
    {
      mistake: <>Treating u·v as an arrow.</>,
      fix: <>The dot product of two arrows is a single number. (3, 1)·(1, 2) is 5, not (3, 2).</>,
    },
    {
      mistake: <>Concluding from u·v = 0 that one of the arrows must be zero.</>,
      fix: <>Two arrows that are not zero have u·v = 0 exactly when they are perpendicular, like (2, 1) and (−1, 2).</>,
    },
    {
      mistake: <>Reading a bigger dot product as a smaller angle.</>,
      fix: (
        <>
          Lengths count too. (4, 0)·(1, 1) = 4 at an angle of 45°, but (1, 0)·(1, 0) = 1 at 0°. Divide by both lengths
          to compare angles.
        </>
      ),
    },
    {
      mistake: <>Expecting the formula to say which way to turn.</>,
      fix: <>θ from cos θ always lies between 0° and 180°. The dot product is the same whether v is to the left or the right of u.</>,
    },
  ],

  check: [
    {
      question: <>Are (5, 2) and (−2, 5) perpendicular?</>,
      answer: <>Yes: 5·(−2) + 2·5 = −10 + 10 = 0.</>,
    },
    {
      question: <>Use the dot product to find the length of u = (3, 4).</>,
      answer: <>u·u = 9 + 16 = 25 = |u|², so |u| = 5.</>,
    },
    {
      question: <>Can two arrows with whole-number coordinates meet at exactly 60°?</>,
      answer: (
        <>
          No. Expanding both sides shows (u·v)² + (u₁v₂ − u₂v₁)² = |u|²|v|², so sin θ = |u₁v₂ − u₂v₁| / (|u||v|).
          Dividing by cos θ = u·v / (|u||v|) gives tan θ = |u₁v₂ − u₂v₁| / (u·v) when u·v ≠ 0. With whole-number
          coordinates that is a fraction of two whole numbers, but tan 60° = √3 is not a fraction, so 60° is impossible.
          (45° is possible because tan 45° = 1.)
        </>
      ),
    },
  ],
};
