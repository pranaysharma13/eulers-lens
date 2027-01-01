// Theory for the normal curve page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Areas are always rounded (≈ or "about"), and each one is checked by the 4c math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { NormalState } from "./math";

export const theory: ConceptTheory<NormalState> = {
  answer: (
    <p>
      <strong>About 2.275%, or 1 adult in 44.</strong> 190 cm is z = (190 − 170)/10 = 2 standard deviations above the mean, and the area under a
      normal curve beyond z = 2 is ≈ 0.02275.
    </p>
  ),

  definition: (
    <>
      <p>
        A quantity X is <em>normally distributed</em> with mean μ and standard deviation σ &gt; 0 if, for all a ≤ b, the probability that it lies
        between a and b is an area under one curve:
      </p>
      <Formula display tex={(c) => `${c("area", "P(a \\le X \\le b)")} = \\int_a^b ${c("curve", "f(x)")}\\,dx,`} />
      <Formula display tex={(c) => `${c("curve", "f(x)")} = \\frac{1}{${c("vector", "\\sigma")}\\sqrt{2\\pi}}\\, e^{-(x - ${c("output", "\\mu")})^2 / (2${c("vector", "\\sigma")}^2)}.`} />
      <p>
        The factor in front makes the whole area exactly 1. We state that here without a proof. No formula built from the usual functions gives the
        areas, so they are computed numerically. The tails go on forever, and still{" "}
        <Link href="/concepts/improper-integrals" className="underline underline-offset-4">
          their area is finite
        </Link>
        . For every normal curve,
      </p>
      <ul className="list-disc space-y-1 pl-5">
        <li>≈ 68.27% lies within 1 standard deviation of the mean,</li>
        <li>≈ 95.45% within 2,</li>
        <li>≈ 99.73% within 3.</li>
      </ul>
      <p>
        You can also see σ in the shape. The curve bends down in the middle and up further out, and it switches{" "}
        <Link href="/concepts/maxima-minima" className="underline underline-offset-4">
          exactly one standard deviation
        </Link>{" "}
        from the mean on each side.
      </p>
    </>
  ),

  why: {
    title: "Why one curve is enough: standardizing",
    collapsed: true,
    body: (
      <>
        <p>
          Let z = (x − μ)/σ, so x = μ + σz. A strip of width dx then has width dz = dx/σ on the z scale: σ times narrower. Its height changes the
          other way:
        </p>
        <Formula display tex={(c) => `${c("curve", "f(x)")} = \\frac{1}{${c("vector", "\\sigma")}} \\cdot \\frac{1}{\\sqrt{2\\pi}} e^{-z^2/2} = \\frac{${c("curve", "\\varphi(z)")}}{${c("vector", "\\sigma")}}.`} />
        <p>
          On the z scale the strip is σ times taller. Its area is the same, f(x) dx = φ(z) dz, and that holds for every strip. (This is a{" "}
          <Link href="/concepts/substitution-and-parts" className="underline underline-offset-4">
            substitution
          </Link>
          .) Adding them up,
        </p>
        <Formula display tex={(c) => `${c("area", "P(a \\le X \\le b)")} = \\int_{(a-\\mu)/\\sigma}^{(b-\\mu)/\\sigma} ${c("curve", "\\varphi(z)")}\\,dz.`} />
        <p>
          The right side only depends on how many standard deviations a and b are from the mean. The curve φ, with mean 0 and standard deviation 1, is
          the <em>standard normal curve</em>.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "Between two heights",
      problem: <p>In the same town, what share of adults is between 160 and 185 cm tall?</p>,
      solution: (
        <p>
          160 cm is z = −1 and 185 cm is z = 1.5. The area to the left of 1.5 is ≈ 0.9332 and the area to the left of −1 is ≈ 0.1587. The
          difference is ≈ 0.7745, so about 77.45%.
        </p>
      ),
      sandbox: { view: "curve", mu: 170, sigma: 10, side: "between", lo: 160, hi: 185 },
    },
    {
      title: "The tallest tenth",
      problem: <p>From what height on do you belong to the tallest 10%?</p>,
      solution: (
        <p>
          Now the area is given and the height is wanted. The area beyond z ≈ 1.282 is 10%, so the height is about 170 + 1.282 · 10 ≈ 182.8 cm.
        </p>
      ),
      sandbox: { view: "curve", mu: 170, sigma: 10, side: "above", lo: 182.8 },
    },
    {
      title: "Coin flips from the curve",
      problem: <p>Estimate the chance of 40 to 60 heads in 100 fair flips.</p>,
      solution: (
        <p>
          The mean is 50 and the standard deviation 5. The bar for 40 starts at 39.5 and the bar for 60 ends at 60.5, so take the area from z =
          −2.1 to z = 2.1: ≈ 96.43%. The exact sum of the 21 bars is ≈ 96.48%.
        </p>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>Reading the height of the curve as a probability.</>,
      fix: <>Only areas are probabilities. With standard deviation 0.1 the curve is ≈ 3.989 high at the top, and no probability is above 1.</>,
    },
    {
      mistake: <>Calling every hill-shaped set of data normal.</>,
      fix: <>Other curves look like a bell too, but can have far more, or far less, in their tails. Check before you trust the 99.7%.</>,
    },
    {
      mistake: <>Comparing bars with the curve over the wrong range.</>,
      fix: (
        <>
          45 to 55 heads in 100 flips has chance ≈ 72.87%, not 68.27%. The 11 bars reach from 44.5 to 55.5, a little more than one standard deviation
          each way.
        </>
      ),
    },
  ],

  check: [
    {
      question: <>What share of the adults in the town is shorter than 160 cm?</>,
      answer: <>About 15.87%. 160 cm is z = −1. About 31.73% are more than one standard deviation out, and half of them are on the short side.</>,
    },
    {
      question: <>Test scores follow a normal curve with mean 500 and standard deviation 100. What share is between 400 and 600?</>,
      answer: <>About 68.27%, the same as for heights from 160 to 180 cm. Both run from z = −1 to z = 1.</>,
    },
    {
      question: <>In a normal distribution, what is the probability of getting exactly the mean, to infinitely many decimals?</>,
      answer: <>0. A single value has no width, so there is no area above it, even where the curve is highest.</>,
    },
  ],
};
