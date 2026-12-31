// Theory for the derivative page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked "about" or ≈, and is checked by the T1 and C1 math scripts.

import Link from "next/link";
import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { DerivState } from "./math";
import { ZoomAside } from "./ZoomAside";

const TANGENT_ONLY = { showSecant: false, showTangent: true, showTriangle: false, showTrace: false, h: 0.001 } as const;

export const theory: ConceptTheory<DerivState> = {
  answer: (
    <p>
      Exactly <strong>2 meters per second</strong>. From 1 second to 1 + h seconds the ball rolls (1 + h)² − 1² = 2h +
      h² meters, so its average speed is (2h + h²)/h = 2 + h meters per second, which heads to 2 as h → 0. That limit is
      the derivative of x² at x = 1.
    </p>
  ),

  definition: (
    <>
      <p>Let f be defined on an open interval around a. The derivative of f at a is</p>
      <Formula
        display
        tex={(c) => `${c("slope", "f'(a)")} = \\lim_{h\\to 0}\\frac{${c("output", "f(a+h)-f(a)")}}{${c("input", "h")}}`}
      />
      <p>
        when this limit exists as a finite number. Then f is <em>differentiable</em> at a, and the tangent line at (a,
        f(a)) is the line through that point with slope f′(a). The fraction is the secant slope, defined only for h ≠ 0.
        Doing this at every a gives a new function, the derivative f′(x).
      </p>
      <p>
        <strong>Another way to say it.</strong> Keep a fixed and look at the secant slope as a function of h. Its graph has a
        hole at h = 0. f has a derivative at a exactly when one value fills that hole and makes the graph{" "}
        <Link href="/concepts/continuity" className="underline underline-offset-4">
          continuous
        </Link>{" "}
        there, and f′(a) is that value. For the ball at 1 second, the line 2 + h has a hole at height 2.
      </p>
      <p>
        <strong>What the number means.</strong> f′(a) is measured in units of f per unit of x. Say T(t) is the temperature of the
        water in a kettle, in °C, after t minutes. Then T′(3) = 8 says that at 3 minutes the water is warming by 8 °C per minute.
        If it kept that pace, it would be 8 °C warmer a minute later.
      </p>
    </>
  ),

  why: {
    title: "Why the derivative of x² is 2a",
    body: (
      <>
        <p>Take f(x) = x² and any number a. For every h ≠ 0,</p>
        <Formula
          display
          tex={(c) =>
            `\\frac{${c("output", "(a+h)^2 - a^2")}}{${c("input", "h")}} = \\frac{2ah + h^2}{h} = 2a + ${c("input", "h")}`
          }
        />
        <p>
          Dividing by h is fine because the limit never uses h = 0 itself. As h → 0, 2a + h → 2a, so{" "}
          <Formula tex={(c) => `${c("slope", "f'(a)")} = 2a`} /> for every a. At a = 1 that is the story&rsquo;s 2, and its
          secant slopes (4, 2.5 and 2.001) were exactly 2 + h.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "f(x) = x² at a = 1.5",
      problem: <p>How steep is the graph of f(x) = x² at a = 1.5?</p>,
      solution: (
        <p>
          From the proof above, f′(a) = 2a, so f′(1.5) = 2 · 1.5 = 3: the tangent at (1.5, 2.25) rises 3 for each 1 to the
          right.
        </p>
      ),
      sandbox: { fn: "square", a: 1.5, ...TANGENT_ONLY },
    },
    {
      title: "f(x) = x³ − 3x at a = 1.5, from the definition",
      problem: <p>Find f′(1.5) for f(x) = x³ − 3x without a shortcut rule.</p>,
      solution: (
        <>
          <p>Expand (a + h)³ = a³ + 3a²h + 3ah² + h³. Then</p>
          <Formula display tex="f(a+h) - f(a) = 3a^2h + 3ah^2 + h^3 - 3h." />
          <p>
            For h ≠ 0, divide by h to get 3a² + 3ah + h² − 3. As h → 0 this tends to 3a² − 3. At a = 1.5: f′(1.5) = 3 ·
            2.25 − 3 = 6.75 − 3 = 3.75.
          </p>
        </>
      ),
      sandbox: { fn: "cubic", a: 1.5, ...TANGENT_ONLY },
    },
    {
      title: "f(x) = 1/x at a = 2",
      problem: <p>Find f′(2) for f(x) = 1/x.</p>,
      solution: (
        <>
          <p>Put the two fractions over a common denominator:</p>
          <Formula display tex="\frac{1}{2+h} - \frac{1}{2} = \frac{2 - (2+h)}{2(2+h)} = \frac{-h}{2(2+h)}." />
          <p>
            For h ≠ 0 (and h ≠ −2), dividing by h gives −1/(2(2 + h)), which tends to −1/4. So f′(2) = −1/4 = −0.25:
            the graph falls a quarter of a unit for each unit to the right.
          </p>
        </>
      ),
    },
  ],

  pitfalls: [
    {
      mistake: <>Putting h = 0 straight into (f(a + h) − f(a))/h.</>,
      fix: <>That gives 0/0, which has no value. Simplify while h ≠ 0 (as in 2a + h), then let h → 0.</>,
    },
    {
      mistake: <>Mixing up f′(a) and f(a).</>,
      fix: (
        <>
          f(a) is the height of the graph at a; f′(a) is its slope there. For x² at a = 1.5, f(1.5) = 2.25 but f′(1.5) =
          3.
        </>
      ),
    },
    {
      mistake: <>Assuming every graph has a slope at every point.</>,
      fix: (
        <>
          There are three common ways to have none. A <em>corner</em>: for |x| at 0 the secant slopes |h|/h are −1 for every h
          &lt; 0 and 1 for every h &gt; 0. A <em>break</em>: where f is not continuous, it has no derivative. An{" "}
          <em>upright tangent</em>: for the cube root of x at 0 the secant slope is 100 at h = 0.001 and 10,000 at h = 0.000001,
          and it grows without bound.
        </>
      ),
    },
    {
      mistake: <>Treating a secant slope with a small h as the exact derivative.</>,
      fix: (
        <>
          It is an approximation: for x² at a = 1, h = 0.001 gives 2.001, not 2. Going smaller and smaller on a computer
          doesn&rsquo;t save you: with h = 0.000000000000001 (15 decimal places) it answers about 2.22, because 1 + h gets
          rounded. The derivative is the limit.
        </>
      ),
    },
    {
      mistake: <>&ldquo;A tangent is a line that touches the graph only once.&rdquo;</>,
      fix: (
        <>
          It has the graph&rsquo;s slope at one point. Elsewhere it may do anything: y = 9x − 16 is the tangent to x³ − 3x at x =
          2 and meets the graph again at x = −4, because the difference is (x − 2)²(x + 4). The tangent to x³ at 0 even crosses
          the graph right there.
        </>
      ),
    },
  ],

  check: [
    {
      question: <>What is the slope of f(x) = x² at a = −1?</>,
      answer: <>f′(−1) = 2 · (−1) = −2. The graph is falling there.</>,
    },
    {
      question: (
        <>For f(x) = x², what is the slope of the secant from a = 1 with h = 0.1? Is it larger or smaller than f′(1)?</>
      ),
      answer: (
        <>
          ((1.1)² − 1²)/0.1 = 0.21/0.1 = 2.1, which is 2a + h. It is larger than f′(1) = 2, because 2a + h &gt; 2a
          whenever h &gt; 0.
        </>
      ),
    },
    {
      question: <>f(x) = 5 for every x. What is f′(a)?</>,
      answer: (
        <>
          0 for every a: (f(a + h) − f(a))/h = (5 − 5)/h = 0 for every h ≠ 0, so the limit is 0. A flat line has slope 0
          everywhere.
        </>
      ),
    },
  ],

  deeper: {
    methods: [
      {
        title: "A slope from a table",
        body: (
          <>
            <p>
              Measured data has no formula, so there is no limit to take. Use the secants to the two neighbors and average them. Say
              the kettle reads 52 °C at 2 minutes, 61 °C at 3 and 68 °C at 4. Before 3 minutes it gains 9 °C per minute, after it 7
              °C per minute, so T′(3) ≈ (9 + 7)/2 = 8 °C per minute.
            </p>
            <p>
              With equal steps this is the slope of one secant across both sides, (68 − 52)/2 = 8. It usually beats a one-sided
              secant, and for x² it is even exact:
            </p>
            <Formula display tex="\frac{(a + h)^2 - (a - h)^2}{2h} = \frac{4ah}{2h} = 2a." />
          </>
        ),
      },
      {
        title: "Joining two pieces without a corner",
        body: (
          <>
            <p>
              A smooth join needs two things at the join: the same height and the same slope. Take f(x) = x² for x ≤ 2 and f(x) =
              ax + b for x &gt; 2.
            </p>
            <p>
              Slopes: 2 · 2 = 4 on the left and a on the right, so a = 4. Heights: 4 on the left and 2a + b on the right, so b =
              −4. The line 4x − 4 is the tangent to x² at 2: the graph leaves the curve along its tangent. On{" "}
              <Link href="/concepts/continuity#theory" className="underline underline-offset-4">
                the continuity page
              </Link>
              , 2x joined x² at the same point, but with a corner.
            </p>
          </>
        ),
      },
    ],
    practice: [
      {
        question: <>Find the slope of √x at x = 4 from the definition.</>,
        answer: (
          <p>
            1/4. The secant slope is (√(4 + h) − 2)/h, which is the second worked example on{" "}
            <Link href="/concepts/limits#theory" className="underline underline-offset-4">
              the limits page
            </Link>
            . Many limits of the form 0/0 are slopes in disguise.
          </p>
        ),
      },
      {
        question: <>Find the slope of 1/x² at x = 1 from the definition.</>,
        answer: (
          <>
            <p>−2. For h ≠ 0 (and h ≠ −1):</p>
            <Formula display tex="\begin{aligned} \frac{1}{h}\left(\frac{1}{(1 + h)^2} - 1\right) &= \frac{1 - (1 + h)^2}{h(1 + h)^2} \\[6pt] &= -\frac{2 + h}{(1 + h)^2} \;\longrightarrow\; -2. \end{aligned}" />
          </>
        ),
      },
      {
        question: <>A burning candle is h(t) cm tall after t hours. Say in words what h(2) = 11 and h′(2) = −1.5 mean.</>,
        answer: (
          <p>
            After 2 hours the candle is 11 cm tall, and at that moment it is getting shorter by 1.5 cm per hour. If it kept that
            pace, it would be 9.5 cm tall an hour later.
          </p>
        ),
      },
      {
        question: <>At which points does the graph of x³ − 3x have slope 9?</>,
        answer: <p>At x = 2 and x = −2. Its slope is 3x² − 3 (example 2), and 3x² − 3 = 9 means x² = 4.</p>,
      },
      {
        question: <>f(x) = 0 for x ≤ 0 and f(x) = x² for x &gt; 0. Does f have a slope at 0?</>,
        answer: (
          <p>
            Yes, 0. For h &lt; 0 the secant slope from 0 is 0/h = 0, and for h &gt; 0 it is h²/h = h. Both head to 0, so the two
            pieces join without a corner.
          </p>
        ),
      },
    ],
    aside: {
      title: "Two wild curves under a magnifying glass",
      body: (
        <>
          <p>
            A curve with a slope looks straight when you zoom in far enough. Test it on x · sin(π/x) and x² · sin(π/x), both with the
            value 0 at 0. Both swing infinitely often on the way to 0, and both are continuous there. Which one has a slope at 0?
          </p>
          <ZoomAside />
          <p>
            Only the right one, and its slope is 0. The secant slope from 0 is the height divided by h. On the left that is sin(π/h),
            which keeps swinging between −1 and 1 and has no limit. On the right it is h · sin(π/h), which is squeezed between −|h|
            and |h| and heads to 0.
          </p>
        </>
      ),
    },
  },
};
