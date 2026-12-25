// Theory for the page on Euler's formula. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 5a math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { EulerState } from "./math";

const WALK = { view: "walk", n: 100, walked: 1, chain: false, target: true, legs: true, plusOne: false, pick: true } as const;

export const theory: ConceptTheory<EulerState> = {
  answer: (
    <p>
      Exactly <strong>−1</strong>. Growing by iπ in ever smaller steps is a walk of length π along the unit circle, and half a circle after 1 comes −1. In symbols:{" "}
      <Formula tex="e^{i\pi} = -1" />.
    </p>
  ),

  definition: (
    <>
      <p>For every complex number z, define e to the power z as the end of ever finer compound growth:</p>
      <Formula display tex={(c) => `e^{z} = \\lim_{${c("input", "n")} \\to \\infty} \\left(1 + \\frac{z}{${c("input", "n")}}\\right)^{${c("input", "n")}}`} />
      <p>
        For real z this is the usual exponential. For z = iθ with θ real, in radians, it is <em>Euler&rsquo;s formula</em>:
      </p>
      <Formula display tex={(c) => `${c("point", "e^{i\\theta}")} = ${c("basisI", "\\cos")} ${c("area", "\\theta")} + i\\,${c("basisJ", "\\sin")} ${c("area", "\\theta")}`} />
      <p>The polar form of a complex number gets shorter, and the rule &ldquo;lengths multiply, angles add&rdquo; becomes a rule about powers:</p>
      <Formula display tex={(c) => `z = r\\,e^{i${c("area", "\\theta")}}, \\qquad e^{i\\alpha}\\,e^{i\\beta} = e^{i(\\alpha + \\beta)}`} />
      <p>Compare the two sides of the last one, part by part, and you have the angle-sum formulas:</p>
      <Formula
        display
        tex="\begin{aligned}\cos(\alpha + \beta) &= \cos\alpha\cos\beta - \sin\alpha\sin\beta\\ \sin(\alpha + \beta) &= \sin\alpha\cos\beta + \cos\alpha\sin\beta\end{aligned}"
      />
    </>
  ),

  why: {
    title: "Why the walk ends on the circle",
    collapsed: true,
    body: (
      <>
        <p>
          Multiplying by 1 + iθ/n multiplies the length by √(1 + θ²/n²) and adds the angle arctan(θ/n). After n steps from 1, the walk has
        </p>
        <Formula display tex="\text{length } \left(1 + \frac{\theta^2}{n^2}\right)^{n/2}, \quad \text{angle } n \arctan\frac{\theta}{n}." />
        <p>
          <strong>Length.</strong> For every real x, 1 + x ≤ eˣ. So the length is at least 1 and at most e to the power θ²/(2n), and that goes to 1 as n
          grows.
        </p>
        <p>
          <strong>Angle.</strong> For small x, arctan x is close to x, and their ratio goes to 1. So the angle goes to n · θ/n = θ.
        </p>
        <p>The end of the walk therefore goes to the point with length 1 and angle θ, which is cos θ + i sin θ.</p>
        <p>
          <strong>A second way to see it.</strong> The exponential also has a power series. Put in iθ, use i² = −1, and sort the terms into those without i and
          those with i:
        </p>
        <Formula
          display
          tex="\begin{aligned}e^{i\theta} &= 1 + i\theta + \tfrac{(i\theta)^2}{2!} + \tfrac{(i\theta)^3}{3!} + \cdots\\ &= \left(1 - \tfrac{\theta^2}{2!} + \cdots\right) + i\left(\theta - \tfrac{\theta^3}{3!} + \cdots\right)\end{aligned}"
        />
        <p>The brackets are the series of cos θ and sin θ. Why such series may be used and sorted like this is a topic for a later page.</p>
      </>
    ),
  },

  examples: [
    {
      title: "A sixth of a turn",
      problem: (
        <p>
          Write <Formula tex="e^{i\pi/3}" /> as a + bi.
        </p>
      ),
      solution: <p>π/3 is 60°, with cos 60° = 1/2 and sin 60° = √3/2. So it is 1/2 + (√3/2)i ≈ 0.5 + 0.866i.</p>,
      sandbox: { ...WALK, deg: 60 },
    },
    {
      title: "Solve z³ = 1",
      problem: <p>Find all three solutions.</p>,
      solution: (
        <p>
          The length must be 1, and three times the angle must be a whole number of turns. So the angles are 0°, 120° and 240°: z = 1, z = −1/2 + (√3/2)i and z =
          −1/2 − (√3/2)i. They are the corners of an equilateral triangle, and they add up to 0.
        </p>
      ),
      sandbox: { ...WALK, view: "roots", picked: [0, 4, 8] },
    },
    {
      title: "The exact cosine of 75°",
      problem: <p>75° isn&rsquo;t in the usual table. Find its cosine from 45° + 30°.</p>,
      solution: (
        <p>
          The angle-sum formula gives cos 75° = (√2/2)(√3/2) − (√2/2)(1/2) = (√6 − √2)/4 ≈ 0.2588.
        </p>
      ),
      sandbox: { ...WALK, deg: 75 },
    },
  ],

  pitfalls: [
    {
      mistake: <>Reading an imaginary power as &ldquo;e multiplied by itself iπ times&rdquo;.</>,
      fix: <>That picture works for whole-number powers only. For other powers, think of growth in tiny steps.</>,
    },
    {
      mistake: <>Putting degrees into the formula.</>,
      fix: <>θ is a distance along the unit circle, so it is in radians. Half a turn is π, not 180.</>,
    },
    {
      mistake: <>Thinking that a large θ gives a large number.</>,
      fix: (
        <>
          For real θ, <Formula tex="e^{i\theta}" /> always has length 1. Only a real part in the exponent changes the length.
        </>
      ),
    },
    {
      mistake: <>Concluding that equal powers have equal exponents.</>,
      fix: (
        <>
          <Formula tex="e^{0}" /> and <Formula tex="e^{2\pi i}" /> are both 1. Angles that differ by full turns give the same point.
        </>
      ),
    },
  ],

  check: [
    {
      question: (
        <>
          What is <Formula tex="e^{3\pi i/2}" />?
        </>
      ),
      answer: <>Three quarters of a turn from 1: exactly −i.</>,
    },
    {
      question: <>How many of the 12th roots of 1 are also 4th roots of 1?</>,
      answer: <>All four 4th roots: 1, i, −1 and −i. If z⁴ = 1, then z¹² = 1 · 1 · 1 = 1.</>,
    },
    {
      question: <>What length does the walk for θ = π have after 2 steps?</>,
      answer: <>(1 + π²/4) ≈ 3.467, because each step multiplies the length by √(1 + π²/4). Two steps are far too few.</>,
    },
  ],
};
