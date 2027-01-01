// Theory for the mean value theorem. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the C3 math script.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import { LapPicture } from "./LapPicture";
import type { MeanState } from "./math";

const link = "underline underline-offset-4";

export const theory: ConceptTheory<MeanState> = {
  answer: (
    <p>
      <strong>No.</strong> 10 km in 5 minutes is an average of 120 km/h. By the mean value theorem there was a moment between the photos when the car did <strong>exactly 120 km/h</strong>, 20 over the limit.
    </p>
  ),

  definition: (
    <>
      <p>
        <strong>Mean value theorem.</strong> Let f be continuous on the closed stretch a ≤ x ≤ b, and let it have a slope at every x with a &lt; x &lt; b. Then there is at least one c strictly between a and b with
      </p>
      <Formula display tex={(k) => `${k("slope", "f'(c)")} = ${k("secant", "\\frac{f(b) - f(a)}{b - a}")}.`} />
      <p>
        On the left is the slope at one place, on the right the average slope. The special case f(a) = f(b) is called <strong>Rolle&rsquo;s theorem</strong>: then there is a c between them with f′(c) = 0.
      </p>
      <p>What follows for a stretch without holes:</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>If f′ = 0 everywhere, f is constant.</li>
        <li>If f′ = g′ everywhere, then f = g + C with one fixed number C.</li>
        <li>If f′ &gt; 0 everywhere, f climbs: a larger x always gives a larger value.</li>
        <li>If f′ ≤ M everywhere, then f(b) ≤ f(a) + M · (b − a).</li>
      </ul>
    </>
  ),

  why: {
    title: "The proof: subtract the line",
    collapsed: true,
    body: (
      <>
        <p>
          <strong>The flat case first.</strong> Let f(a) = f(b). On a closed stretch the continuous f has a{" "}
          <Link href="/concepts/maxima-minima#theory" className={link}>
            highest and a lowest value
          </Link>
          . If both are at the ends, they are equal, so f is constant and its slope is 0 everywhere. Otherwise one of them is at some c inside. There f has a slope, and at a highest or lowest point inside, the slope is 0.
        </p>
        <p>
          <strong>The general case.</strong> Let m be the average slope, and subtract the straight line through the two end points:
        </p>
        <Formula display tex={(k) => `g(x) = f(x) - f(a) - ${k("secant", "m")}\\,(x - a)`} />
        <p>
          Then g(a) = 0 and g(b) = 0. That is the gap to the steady car. By the flat case there is a c with g′(c) = 0. But g′(c) = f′(c) − m. So f′(c) = m.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "On a parabola: always the middle",
      problem: <p>Find the place between 1 and 4 where the slope of x² equals its average slope.</p>,
      solution: (
        <>
          <Formula display tex={(k) => `${k("secant", "\\frac{16 - 1}{4 - 1}")} = 5, \\qquad ${k("slope", "2c")} = 5, \\qquad c = 2.5`} />
          <p>That is exactly halfway. For x² it always is: the average slope from a to b is (b² − a²)/(b − a) = a + b, so c = (a + b)/2. Other curves don&rsquo;t do that.</p>
        </>
      ),
    },
    {
      title: "Two solutions, one place",
      problem: <p>Do the same for x³ from −2 to 1.</p>,
      solution: (
        <p>
          The average slope is (1 − (−8))/(1 − (−2)) = 3. From 3c² = 3 you get c = 1 and c = −1. But 1 is an end of the stretch, not inside. So the only place is <strong>c = −1</strong>.
        </p>
      ),
    },
    {
      title: "√50 without a calculator",
      problem: <p>√49 is 7. How much larger is √50?</p>,
      solution: (
        <>
          <p>The slope of √x is 1/(2√x). So there is a c between 49 and 50 with</p>
          <Formula display tex={(k) => `\\sqrt{50} - 7 = ${k("slope", "\\frac{1}{2\\sqrt{c}}")}.`} />
          <p>
            Since √c &gt; 7, this is less than 1/14 &lt; 0.0715. Since √c &lt; 7.1, it is more than 1/14.2 &gt; 0.0704. So √50 is between <strong>7.0704 and 7.0715</strong>, guaranteed. (It is ≈ 7.07107.)
          </p>
        </>
      ),
    },
  ],

  pitfalls: [
    { mistake: <>The theorem tells you where c is.</>, fix: <>It only says that there is one. There can be many, and finding them is a separate job. Only for parabolas is it always the middle.</> },
    { mistake: <>Using it across a corner.</>, fix: <>|x| from −1 to 1 has the average slope 0. But its slope is −1 or 1, never 0. At the corner it has none, so the theorem doesn&rsquo;t apply.</> },
    { mistake: <>&ldquo;Slope 0 everywhere, so constant&rdquo;, even with a hole in the middle.</>, fix: <>x/|x| has slope 0 for every x ≠ 0. But it is −1 on the left and 1 on the right. Each piece without holes gets its own constant.</> },
    { mistake: <>The average is below the limit, so the driver kept to it.</>, fix: <>That proves nothing. The car can race and then rest. Only an average <em>above</em> the limit proves something.</> },
  ],

  check: [
    { question: <>The average between two cameras is exactly 100 km/h, and that is the limit. Can the driver have kept to it?</>, answer: <>Yes, but only with exactly 100 the whole way. A moment below 100 would have to be made up for by going faster somewhere else.</> },
    { question: <>f′(x) = 3 for every x, and f(0) = 2. What is f?</>, answer: <>f(x) = 3x + 2. The function 3x has the same slope, so f differs from it by one fixed number, and f(0) = 2 makes that number 2.</> },
    { question: <>f(0) = 5, and the slope of f is never more than 2. How large can f(4) be?</>, answer: <>At most 5 + 2 · 4 = 13.</> },
  ],

  deeper: {
    methods: [
      {
        title: "How many solutions?",
        body: (
          <>
            <p>
              The{" "}
              <Link href="/concepts/continuity" className={link}>
                continuity page
              </Link>{" "}
              can show that an equation has a solution. This page can show that it has no second one. Take
            </p>
            <Formula display tex="f(x) = x^5 + x - 1 = 0." />
            <p>
              f(0) = −1 and f(1) = 1, so somewhere in between f is 0. Suppose there were two solutions. Then f would have the same value, 0, at both. By Rolle&rsquo;s theorem its slope would be 0 somewhere between them. But the slope is 5x⁴ + 1, which is
              at least 1. So there is exactly one solution.
            </p>
          </>
        ),
      },
      {
        title: "Same start, faster climb",
        body: (
          <>
            <p>
              To show that one function stays below another, compare where they start and how fast they climb. Take ln x and 2(√x − 1) for x ≥ 1. Both are 0 at x = 1. Their slopes are
            </p>
            <Formula display tex={(k) => `${k("slope", "\\frac{1}{x}")} \\quad\\text{and}\\quad ${k("slope", "\\frac{1}{\\sqrt{x}}")}, \\qquad \\frac{1}{x} \\le \\frac{1}{\\sqrt{x}} \\;\\text{ for } x \\ge 1.`} />
            <p>So the difference 2(√x − 1) − ln x starts at 0 and never falls. Hence ln x ≤ 2(√x − 1) for every x ≥ 1. At x = 100 that is about 4.605 against 18. The logarithm stays far behind even a square root.</p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: <>A freezer&rsquo;s log says −18 °C, and 40 minutes later −6 °C. Its maker says that it never warms faster than 0.25 °C per minute, even switched off. Can both be true?</>,
        answer: <p>No. 12 °C in 40 minutes is an average of 0.3 °C per minute, so at some moment it warmed exactly that fast. At 0.25 °C per minute or less it takes at least 12/0.25 = 48 minutes.</p>,
      },
      {
        question: <>How often can a straight line meet the graph of eˣ?</>,
        answer: (
          <p>
            At most twice. Look at the gap between eˣ and the line y = mx + b. If it were 0 at three places, its slope eˣ − m would be 0 at two different places. But eˣ always climbs, so it takes the value m at most once.
          </p>
        ),
      },
      {
        question: (
          <>
            Show that arctan x + arctan(1/x) has slope 0 for every x ≠ 0. Is it constant? (You need <Formula tex="(\arctan x)' = \tfrac{1}{1+x^2}" />.)
          </>
        ),
        answer: (
          <>
            <Formula display tex="\begin{gathered} \frac{1}{1+x^2} + \frac{1}{1 + \frac{1}{x^2}} \cdot \Big(-\frac{1}{x^2}\Big) \\[6pt] = \frac{1}{1+x^2} - \frac{1}{x^2+1} = 0 \end{gathered}" />
            <p>It is constant on each side of the hole at 0, but not with the same number. At x = 1 it is π/4 + π/4, so it is π/2 for all x &gt; 0. At x = −1 it is −π/2, and so for all x &lt; 0.</p>
          </>
        ),
      },
      {
        question: <>eˣ is its own slope. Which other functions are, for all x?</>,
        answer: (
          <>
            <p>Only multiples of it. Let f′ = f, and look at f(x) · e⁻ˣ. By the product rule its slope is</p>
            <Formula display tex="f'(x)\,e^{-x} - f(x)\,e^{-x} = 0." />
            <p>So it is a constant C, and f(x) = C · eˣ.</p>
          </>
        ),
      },
      {
        question: (
          <>
            A tram covers the 1.2 km between two stops in 2 minutes. When the share u of the time has passed, it has gone 1.2 · (3u² − 2u³) km. When does it show its average speed?
          </>
        ),
        answer: (
          <p>
            The average is 0.6 km per minute, or 36 km/h. Its speed is 1.2 · (6u − 6u²)/2 = 3.6 · u(1 − u) km per minute. This is 0.6 when u(1 − u) = 1/6. That happens twice, after ≈ 0.423 and ≈ 1.577 minutes. Halfway it is fastest, with 0.9 km per
            minute: 54 km/h.
          </p>
        ),
      },
    ],
    aside: {
      title: "One lap, and no moment to match",
      body: (
        <>
          <p>
            Run one lap of a circular track. You end where you began. So your average <em>velocity</em>, the change of place divided by time, is 0. But you never stood still. Where is the moment that shows the average?
          </p>
          <p>
            There is none. In the plane a velocity has a direction, and the theorem is about single numbers. It does hold for each direction by itself. Your north–south place is the same at the start and at the end, so at some moment you moved neither north nor
            south. And at some moment you moved neither east nor west. But nothing forces these two to be the <em>same</em> moment.
          </p>
          <LapPicture />
        </>
      ),
    },
  },
};
