// Theory for the derivative rules page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the C2 math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { RulesState } from "./math";
import { RimPicture } from "./RimPicture";

const link = "underline underline-offset-4";

export const theory: ConceptTheory<RulesState> = {
  answer: (
    <>
      <p>
        Up, by exactly <strong>$8 a day</strong>. The price adds 0.10 · 200 = 20 dollars a day, and the lost cups take 3 · 4 = 12.
      </p>
      <Formula display tex={(c) => `${c("input", "0.10")} \\cdot ${c("output", "200")} + ${c("input", "3")} \\cdot ${c("output", "(-4)")} = ${c("slope", "8")}`} />
      <p>If both rates stay the same, the takings after t days are (3 + 0.1t)(200 − 4t) = 600 + 8t − 0.4t² dollars. Their slope at t = 0 is 8.</p>
    </>
  ),

  definition: (
    <>
      <p>Let f and g have a derivative at x, and let c be a constant number. Then these have one too:</p>
      <Formula
        display
        tex={(c) =>
          `\\begin{aligned} (f + g)' &= ${c("input", "f'")} + ${c("output", "g'")} \\\\[4pt] (c f)' &= c\\,${c("input", "f'")} \\\\[4pt] (${c("input", "f")}${c("output", "g")})' &= ${c("input", "f'")}${c("output", "g")} + ${c("input", "f")}${c("output", "g'")} \\\\[4pt] \\left(\\frac{${c("input", "f")}}{${c("output", "g")}}\\right)' &= \\frac{${c("input", "f'")}${c("output", "g")} - ${c("input", "f")}${c("output", "g'")}}{${c("output", "g")}^2} \\quad (g(x) \\ne 0) \\end{aligned}`
        }
      />
      <p>
        The <em>chain rule</em>: if g has a derivative at x, and f has one at the place u = g(x), then
      </p>
      <Formula display tex={(c) => `\\big(f(g(x))\\big)' = ${c("output", "f'(g(x))")} \\cdot ${c("input", "g'(x)")}`} />
      <p>
        The <em>power rule</em>: for every whole number n ≥ 1, and with <Formula tex="x^0" /> read as 1,
      </p>
      <Formula display tex={(c) => `(x^n)' = ${c("slope", "n\\,x^{n-1}")}`} />
      <p>
        For x &gt; 0 it holds for every exponent, also for fractions and negative ones. So (√x)′ = 1/(2√x). The{" "}
        <Link href="/concepts/derivatives-exp-log-sin#theory" className={link}>
          next page
        </Link>{" "}
        proves that.
      </p>
    </>
  ),

  why: {
    title: "Why the rules hold",
    collapsed: true,
    body: (
      <>
        <p>
          <strong>Products.</strong> Go from the old product to the new one in two moves, first with f and then with g:
        </p>
        <Formula display tex={(c) => `\\begin{aligned} &f(x+h)\\,g(x+h) - f(x)\\,g(x) \\\\ &\\;= ${c("input", "\\big(f(x+h) - f(x)\\big)")}\\,g(x+h) \\\\ &\\;\\hphantom{=} + f(x)\\,${c("output", "\\big(g(x+h) - g(x)\\big)")} \\end{aligned}`} />
        <p>
          Divide by h and let h → 0. The two brackets become f′(x) and g′(x). And g(x + h) → g(x), because a function with a derivative is{" "}
          <Link href="/concepts/continuity" className={link}>
            continuous
          </Link>
          .
        </p>
        <p>
          <strong>Powers.</strong> x has slope 1. If the rule holds for n − 1, write xⁿ = x · xⁿ⁻¹. The product rule gives 1 · xⁿ⁻¹ + x · (n − 1)xⁿ⁻² = n·xⁿ⁻¹. So it
          holds for 2, then for 3, and so on.
        </p>
        <p>
          <strong>Chains.</strong> Let u = g(x), and let k = g(x + h) − g(x) be the change of u. For k ≠ 0 let E(k) be the error of using the slope f′(u) instead
          of the real average slope, and set E(0) = 0. Then for every k, even for k = 0,
        </p>
        <Formula display tex="f(u + k) - f(u) = \big(f'(u) + E(k)\big) \cdot k." />
        <p>
          Divide by h. As h → 0, k/h → g′(x). Also k → 0, so E(k) → 0. What remains is f′(u) · g′(x). Nothing was divided by k = 0, which matters because the
          inner function may stand still for a while.
        </p>
        <p>
          <strong>Quotients.</strong> The step with area 1 gives (1/u)′ = −1/u². The chain rule makes it (1/g)′ = −g′/g². Now use the product rule on f · (1/g).
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "One product, two ways",
      problem: <p>Find the slope of (x² + 1)(2x − 3).</p>,
      solution: (
        <>
          <p>With the product rule:</p>
          <Formula display tex={(c) => `${c("input", "2x")}\\,(2x - 3) + (x^2 + 1) \\cdot ${c("output", "2")} = 6x^2 - 6x + 2`} />
          <p>Or multiply out first: 2x³ − 3x² + 2x − 3 has the slope 6x² − 6x + 2. Both ways agree, as they must.</p>
        </>
      ),
    },
    {
      title: "A power of something",
      problem: <p>Find the slope of (3x + 1)⁵ at x = 0.</p>,
      solution: (
        <>
          <p>The outer function is u⁵ with slope 5u⁴. The inner one is u = 3x + 1 with slope 3.</p>
          <Formula display tex={(c) => `${c("output", "5(3x+1)^4")} \\cdot ${c("input", "3")} = 15(3x+1)^4`} />
          <p>At x = 0 that is 15. Nobody has to multiply out a fifth power.</p>
        </>
      ),
    },
    {
      title: "How strong is the syrup?",
      problem: (
        <p>
          Pour x deciliters of syrup into 4 deciliters of water. The share of syrup in the glass is x/(x + 4). How fast does it grow when x = 1?
        </p>
      ),
      solution: (
        <>
          <Formula display tex={(c) => `\\left(\\frac{x}{x+4}\\right)' = \\frac{${c("input", "1")} \\cdot (x+4) - x \\cdot ${c("output", "1")}}{(x+4)^2} = \\frac{4}{(x+4)^2}`} />
          <p>
            At x = 1 that is 4/25 = 0.16, so the share grows at a rate of 16 percentage points per deciliter. At x = 6 it is only 0.04: when most of the glass is already syrup, more
            of it changes little.
          </p>
        </>
      ),
    },
  ],

  pitfalls: [
    { mistake: <>Multiplying the slopes: (fg)′ = f′g′.</>, fix: <>Try f = g = x. The product x² has the slope 2x, but 1 · 1 = 1. Each slope is multiplied by the <em>other function</em>, and the two are added.</> },
    { mistake: <>Forgetting the inner slope: ((3x + 1)⁵)′ = 5(3x + 1)⁴.</>, fix: <>That is the rate per unit of u. Multiply by how fast u itself moves, here 3.</> },
    { mistake: <>Using the power rule on a number: (5³)′ = 3 · 5².</>, fix: <>5³ = 125 never changes, so its slope is 0. The power rule needs the variable in the base and a fixed exponent.</> },
    { mistake: <>Swapping the terms of the quotient rule.</>, fix: <>The order matters because of the minus sign. Test it on x/1: f′g − fg′ = 1 · 1 − x · 0 = 1 is right, the other order gives −1.</> },
  ],

  check: [
    { question: <>f(2) = 3, f′(2) = −1, g(2) = 5 and g′(2) = 4. What is the slope of f · g at 2?</>, answer: <>(−1) · 5 + 3 · 4 = 7.</> },
    { question: <>After 10 days the café&rsquo;s price is $4 and it sells 160 cups. How fast do the takings change then?</>, answer: <>0.10 · 160 − 4 · 4 = 16 − 16 = 0 dollars a day. Both factors are still changing, but the two strips cancel. That is the day with the highest takings, $640.</> },
    { question: <>What is the slope of 1/(2x + 1) at x = 0?</>, answer: <>By the chain rule it is −1/(2x + 1)² · 2. At x = 0 that is −2.</> },
  ],

  deeper: {
    methods: [
      {
        title: "Which rule comes first?",
        body: (
          <>
            <p>
              Imagine computing the value for one x with a calculator. Look at the <em>last</em> thing you do. That operation picks the first rule.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>x² · (3x + 1)⁵: the last step multiplies, so start with the product rule. The chain rule waits inside.</li>
              <li>(x² · (3x + 1))⁵: the last step is the fifth power, so start with the chain rule. The product rule waits inside.</li>
            </ul>
            <p>Then do the same with each piece, until only pieces with a known slope are left. For the first one:</p>
            <Formula display tex={(c) => `${c("input", "2x")}\\,(3x+1)^5 + x^2 \\cdot ${c("output", "15(3x+1)^4")}`} />
          </>
        ),
      },
      {
        title: "Growth in percent simply adds",
        body: (
          <>
            <p>Divide the product rule by fg. As long as f and g are not 0, the mixed terms disappear:</p>
            <Formula display tex={(c) => `\\frac{(fg)'}{fg} = ${c("input", "\\frac{f'}{f}")} + ${c("output", "\\frac{g'}{g}")}`} />
            <p>
              Each fraction is a <em>relative</em> growth rate. The café&rsquo;s price grows by 0.10/3 ≈ 3.33% a day, and its sales shrink by 4/200 = 2% a day. So the
              takings grow by about 1.33% a day. Check: 8/600 ≈ 1.33%. For a quotient, subtract instead of adding.
            </p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: <>A box measures 2 by 3 by 4 cm, and every side grows by 0.1 cm per second. How fast does its volume grow at that moment?</>,
        answer: <p>Three factors give three slabs: 0.1 · (3 · 4) + 0.1 · (2 · 4) + 0.1 · (2 · 3) = 0.1 · 26 = 2.6 cm³ per second.</p>,
      },
      {
        question: <>Find the slope of √(3x + 4) at x = 4.</>,
        answer: <p>The outer slope is 1/(2√u) with u = 16, so 1/8. The inner slope is 3. Together 3/8.</p>,
      },
      {
        question: (
          <>
            Three layers: find the slope of <Formula tex="\big(1 + (3x-2)^2\big)^4" /> at x = 1.
          </>
        ),
        answer: (
          <p>
            From the inside: 3x − 2 is 1, with slope 3. Its square is 1, with slope 2 · 1 per unit. Adding 1 gives 2. The fourth power has the slope 4 · 2³ = 32. Multiply
            all the rates: 32 · 2 · 3 = 192.
          </p>
        ),
      },
      {
        question: <>Where is the graph of x²(6 − x) flat?</>,
        answer: <p>The product rule gives 2x(6 − x) + x² · (−1) = 12x − 3x² = 3x(4 − x). That is 0 at x = 0 and at x = 4.</p>,
      },
      {
        question: <>Find the slope of 1/(x² + 3).</>,
        answer: (
          <>
            <p>The outer function is 1/u, the inner one x² + 3.</p>
            <Formula display tex="-\frac{1}{(x^2+3)^2} \cdot 2x = -\frac{2x}{(x^2+3)^2}" />
            <p>It is positive for x &lt; 0 and negative for x &gt; 0, so the graph is highest at x = 0.</p>
          </>
        ),
      },
    ],
    aside: {
      title: "Why the slope of a disk is its edge",
      body: (
        <>
          <p>The area of a disk is πr², and its slope is 2πr. That is the length of the circle around it. This is no accident.</p>
          <RimPicture />
          <p>
            Let the radius grow by h. The disk gains a thin rim. Cut it open and unroll it: it is nearly a strip, 2πr long and h wide. The exact gain is 2πrh + πh². Per unit of
            h the second part is πh, and it fades, just like the corner.
          </p>
          <p>
            A ball does the same in 3D. Its volume is <Formula tex="\tfrac{4}{3}\pi r^3" />, with the slope 4πr², which is the area of its surface. It grows by a thin skin.
          </p>
        </>
      ),
    },
  },
};
