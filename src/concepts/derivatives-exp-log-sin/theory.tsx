// Theory for the slopes of eˣ, ln x and sin x. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the C2 math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { SlopesState } from "./math";

const link = "underline underline-offset-4";

export const theory: ConceptTheory<SlopesState> = {
  answer: (
    <p>
      For the base <strong>e ≈ 2.71828</strong>. A graph climbs at 45° where its slope is 1. The slope of bˣ at 0 is ln b, and ln b = 1 exactly when b = e. For
      2ˣ, 3ˣ and 10ˣ the angles are about 34.7°, 47.7° and 66.5°.
    </p>
  ),

  definition: (
    <>
      <p>
        e is the base whose graph has slope 1 at 0. That there is exactly one such base is used here without proof.
      </p>
      <Formula display tex="\lim_{h \to 0} \frac{e^h - 1}{h} = 1" />
      <p>With it, for every real x, and for x &gt; 0 where ln x or xʳ appears:</p>
      <Formula
        display
        tex={(c) =>
          `\\begin{aligned} (e^x)' &= ${c("slope", "e^x")} & (b^x)' &= ${c("slope", "\\ln b \\cdot b^x")} \\\\[6pt] (\\ln x)' &= ${c("slope", "\\tfrac{1}{x}")} & (x^r)' &= ${c("slope", "r\\,x^{r-1}")} \\\\[6pt] (\\sin x)' &= ${c("slope", "\\cos x")} & (\\cos x)' &= ${c("slope", "-\\sin x")} \\end{aligned}`
        }
      />
      <p>
        Here b &gt; 0 is any base and r any real number. Angles are in radians. For x &lt; 0 you can use ln|x|: its slope is 1/x too, so{" "}
        <Formula tex="(\ln|x|)' = \tfrac{1}{x}" /> for every x ≠ 0.
      </p>
    </>
  ),

  why: {
    title: "Where the slopes come from",
    collapsed: true,
    body: (
      <>
        <p>
          <strong>eˣ.</strong> Take out the height, and use the slope at 0:
        </p>
        <Formula display tex={(c) => `\\frac{e^{x+h} - e^x}{h} = e^x \\cdot \\frac{e^h - 1}{h} \\;\\longrightarrow\\; ${c("slope", "e^x")}`} />
        <p>
          <strong>bˣ.</strong> Write it as <Formula tex="e^{x \ln b}" />. The inner slope is ln b, and the chain rule multiplies.
        </p>
        <p>
          <strong>ln x.</strong> Its graph is the mirror image of eˣ, whose tangents are never horizontal. So ln has a tangent everywhere that is never vertical. Take the
          slope of both sides of <Formula tex="e^{\ln x} = x" />. The chain rule gives x · (ln x)′ = 1. For x &lt; 0, ln(−x) has the slope 1/(−x) · (−1) = 1/x.
        </p>
        <p>
          <strong>xʳ for x &gt; 0.</strong> Write it as <Formula tex="e^{r \ln x}" />. Its slope is <Formula tex="x^r \cdot \tfrac{r}{x} = r\,x^{r-1}" />. This proves the power rule for every exponent.
        </p>
        <p>
          <strong>sin x.</strong> Let the point on the unit circle turn from x to x + h. The straight line between the two places is 2 sin(h/2) long. It is at right angles to the
          radius at the angle halfway, x + h/2. So it rises by exactly
        </p>
        <Formula display tex="\sin(x+h) - \sin x = 2 \sin\tfrac{h}{2} \cdot \cos\!\big(x + \tfrac{h}{2}\big)." />
        <p>
          Divide by h. The first part becomes sin u/u with u = h/2, which{" "}
          <Link href="/concepts/limits#theory" className={link}>
            tends to 1
          </Link>
          . The second tends to cos x.
        </p>
        <p>
          <strong>cos x.</strong> It is sin(x + π/2), so its slope is cos(x + π/2) = −sin x.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "Three times as fast",
      problem: <p>Find the slope of e³ˣ.</p>,
      solution: (
        <p>
          The inner function 3x has slope 3, so the slope is 3e³ˣ: three times the height. In general the slope of <Formula tex="e^{kx}" /> is <Formula tex="k\,e^{kx}" />.
        </p>
      ),
    },
    {
      title: "How steep is 10ˣ at the start?",
      problem: <p>Find the slope of 10ˣ at x = 0.</p>,
      solution: <p>It is ln 10 · 10⁰ = ln 10 ≈ 2.303.</p>,
      sandbox: { view: "power", look: "free", b: 1000, x: 0 },
    },
    {
      title: "Turning twice as fast",
      problem: <p>Find the slope of sin 2θ.</p>,
      solution: (
        <>
          <Formula display tex={(c) => `(\\sin 2\\theta)' = ${c("slope", "2\\cos 2\\theta")}`} />
          <p>The point turns at double speed, so its height also changes at double speed. At θ = 0 the slope is 2.</p>
        </>
      ),
    },
  ],

  pitfalls: [
    { mistake: <>Using the power rule for 10ˣ: (10ˣ)′ = x · 10ˣ⁻¹.</>, fix: <>That rule is for a fixed exponent. Here x <em>is</em> the exponent. At x = 0 it would give 0, but the graph climbs there with slope ln 10 ≈ 2.303.</> },
    { mistake: <>Measuring in degrees and still writing (sin θ)′ = cos θ.</>, fix: <>One degree is only π/180 of a radian, so per degree every slope of sin is smaller by the factor π/180 ≈ 0.01745. The clean formula needs radians.</> },
    { mistake: <>Giving ln x a slope at x = −2.</>, fix: <>ln x exists only for x &gt; 0. For ln|x| it is fine: the slope at −2 is −1/2.</> },
    { mistake: <>Writing (e²)′ = e² or 2e.</>, fix: <>e² ≈ 7.389 is a fixed number. Nothing moves, so its slope is 0.</> },
  ],

  check: [
    { question: <>What is the slope of 5eˣ at x = 0?</>, answer: <>5. The factor 5 stays, and e⁰ = 1.</> },
    { question: <>Where does ln x have the slope 1/10?</>, answer: <>At x = 10, because its slope is 1/x. The graph gets flatter and flatter, but it never stops climbing.</> },
    { question: <>Where between 0 and 2π does sin x fall fastest?</>, answer: <>At x = π. There the slope is cos π = −1, the smallest value of cos.</> },
  ],

  deeper: {
    methods: [
      {
        title: "Four kinds of powers",
        body: (
          <>
            <p>Before you choose a rule, look at where the variable is.</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Nowhere, like 5³: a fixed number, slope 0.</li>
              <li>In the base, like x³: the power rule, 3x².</li>
              <li>In the exponent, like 3ˣ: ln 3 · 3ˣ.</li>
              <li>In both, like <Formula tex="x^{3x}" /> for x &gt; 0: neither rule fits. Take ln first.</li>
            </ul>
            <p>
              For the last one let <Formula tex="y = x^{3x}" />. Then ln y = 3x · ln x. The slope of the left side is y′/y, by the chain rule. The right side needs the product rule:
            </p>
            <Formula display tex="\frac{y'}{y} = 3 \ln x + 3, \qquad y' = x^{3x}\,(3 \ln x + 3)" />
            <p>At x = 1 the height is 1 and the slope is 3.</p>
          </>
        ),
      },
      {
        title: "Slopes by mirroring",
        body: (
          <>
            <p>
              What worked for ln works for every function that undoes another one. Write down that they cancel, then take the slope of both sides. For arctan, start from tan(arctan x) = x.
              The quotient rule gives the slope of tan u = sin u/cos u:
            </p>
            <Formula display tex="(\tan u)' = \frac{\cos^2 u + \sin^2 u}{\cos^2 u} = 1 + \tan^2 u" />
            <p>With u = arctan x that is 1 + x². So (1 + x²) · (arctan x)′ = 1, and</p>
            <Formula display tex={(c) => `(\\arctan x)' = ${c("slope", "\\frac{1}{1 + x^2}")}.`} />
          </>
        ),
      },
    ],
    practice: [
      {
        question: <>ln(5x) is a different function from ln x. Why does it have the same slope for x &gt; 0?</>,
        answer: <p>ln(5x) = ln 5 + ln x. The graph is only moved up by ln 5, and moving doesn&rsquo;t change slopes. The chain rule agrees: 1/(5x) · 5 = 1/x.</p>,
      },
      {
        question: (
          <>
            Where is the graph of <Formula tex="x^2 e^{-x}" /> flat?
          </>
        ),
        answer: (
          <>
            <Formula display tex="2x\,e^{-x} - x^2 e^{-x} = x(2 - x)\,e^{-x}" />
            <p>The last factor is never 0. So it is flat at x = 0 and at x = 2.</p>
          </>
        ),
      },
      {
        question: (
          <>
            The tea from{" "}
            <Link href="/concepts/slope-fields" className={link}>
              slope fields
            </Link>{" "}
            has the temperature <Formula tex="20 + 70\,e^{-t/10}" /> °C after t minutes. How fast does it cool at t = 0? Does that fit its rule, one tenth of the gap to the room per minute?
          </>
        ),
        answer: (
          <p>
            The slope is <Formula tex="70 \cdot (-\tfrac{1}{10})\,e^{-t/10} = -7\,e^{-t/10}" />. At t = 0 that is −7 °C per minute. The gap is 90 − 20 = 70 °C, and a tenth of it is 7. It fits, and at every
            later time as well.
          </p>
        ),
      },
      {
        question: <>Take the slope of sin x, then the slope of the result, and so on, 50 times. What do you get?</>,
        answer: <p>sin x, cos x, −sin x, −cos x, and then sin x again: after 4 times you are back. 50 is 12 · 4 + 2, so you get −sin x.</p>,
      },
      {
        question: (
          <>
            The{" "}
            <Link href="/concepts/limits#deeper" className={link}>
              limits page
            </Link>{" "}
            says that <Formula tex="\big(1 + \tfrac{1}{n}\big)^n" /> heads to e. Why?
          </>
        ),
        answer: (
          <>
            <p>Take ln, and write h = 1/n:</p>
            <Formula display tex="n \ln\!\big(1 + \tfrac{1}{n}\big) = \frac{\ln(1 + h) - \ln 1}{h}" />
            <p>As n grows, h → 0, and this tends to the slope of ln x at 1, which is 1. So the logarithm of the expression tends to 1, and the expression itself to e¹ = e.</p>
          </>
        ),
      },
    ],
    aside: {
      title: "Which is bigger, e to the π or π to the e?",
      body: (
        <>
          <p>
            You can settle it without a calculator. The tangent to eˣ at 0 is the line 1 + x. The curve stays above it: eˣ &gt; 1 + x for every x except 0. Why? The gap eˣ − 1 − x has the
            slope eˣ − 1. That is negative on the left of 0 and positive on the right, so the gap is smallest at 0, where it is 0.
          </p>
          <p>Now put in x = π/e − 1. It isn&rsquo;t 0, because π is not e.</p>
          <Formula display tex="e^{\pi/e - 1} > \frac{\pi}{e} \quad\Rightarrow\quad e^{\pi/e} > \pi \quad\Rightarrow\quad e^{\pi} > \pi^{e}" />
          <p>
            First multiply by e, then take the power e on both sides. The calculator agrees: about 23.14 against 22.46. Nothing here is special about π: for every positive number c except e,{" "}
            <Formula tex="e^c > c^e" />.
          </p>
        </>
      ),
    },
  },
};
