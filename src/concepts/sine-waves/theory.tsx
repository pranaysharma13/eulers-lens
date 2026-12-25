// Theory for the sine waves page. Server-rendered only (imported by src/lib/concepts/theories.ts).
// Every number here is exact unless marked ≈, and each one is checked by the 5a math script.

import { Formula } from "@/components/Formula";
import type { ConceptTheory } from "@/lib/concepts/types";
import type { SineState } from "./math";

const RIDE = { A: 20, c: 25, T: 8, t0: 2, second: "off", wheel: true, future: true, quarter: false, span: 8 } as const;

export const theory: ConceptTheory<SineState> = {
  answer: (
    <p>
      Exactly <strong>25 − 10√2 ≈ 10.86 m</strong>. The height after t minutes is 25 − 20 cos(2πt/8), and at t = 1 the cosine is cos 45° = √2/2.
    </p>
  ),

  definition: (
    <>
      <p>
        A <em>sine wave</em> is any function of the form
      </p>
      <Formula display tex={(k) => `${k("output", "h(t)")} = ${k("curve", "c")} + ${k("vector", "A")}\\sin\\!\\left(2\\pi\\,\\frac{t - ${k("area", "t_0")}}{${k("input", "T")}}\\right),`} />
      <p>with A &gt; 0 and T &gt; 0, and the angle in radians.</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>The amplitude A is the distance from the center line to the top. The heights run from c − A to c + A.</li>
        <li>The center line c is the average of the lowest and the highest value.</li>
        <li>The period T is the time for one full turn. The frequency 1/T counts turns per unit of time.</li>
        <li>The shift t₀ is a moment when the wave passes its center line going up. Adding a whole number of periods to t₀ changes nothing.</li>
      </ul>
      <p>A cosine is a sine wave too, a quarter of a period early: cos x = sin(x + π/2).</p>
    </>
  ),

  why: {
    title: "Why two waves of the same speed add up to one",
    collapsed: true,
    body: (
      <>
        <p>
          A sin(ωt + α) is the height of an arrow of length A that points in direction ωt + α. Here ω = 2π/T is the turning speed. Take a second
          arrow, B long, in direction ωt + β, and place it at the tip of the first. The height of the end point is the sum of the two waves.
        </p>
        <p>
          Both directions grow at the same speed ω, so the angle between the arrows never changes. The triangle they form keeps its shape and
          only turns. Its third side is therefore an arrow of fixed length R that also turns at speed ω, and its height is one wave, R sin(ωt + γ).
          If R = 0, the waves cancel.
        </p>
        <p>For sin t + cos t, both arrows have length 1 and meet at a right angle. The Pythagorean theorem gives R = √2, and the third side points halfway between them:</p>
        <Formula display tex="\sin t + \cos t = \sqrt{2}\,\sin\!\left(t + \tfrac{\pi}{4}\right)." />
        <p>
          In general, the length follows from the law of cosines: R² = A² + B² + 2AB cos δ, where δ is the angle between the two directions. With different speeds the triangle
          changes shape all the time, and the sum is no longer a sine wave.
        </p>
      </>
    ),
  },

  examples: [
    {
      title: "When does the car first reach 35 m?",
      problem: <p>Use the wheel of the question.</p>,
      solution: (
        <p>
          25 − 20 cos(2πt/8) = 35 means cos(2πt/8) = −1/2. The first angle with that cosine is 120°, a third of a turn. A third of 8 minutes is
          8/3 minutes, which is 2 min 40 s.
        </p>
      ),
      sandbox: { ...RIDE, t: 8 / 3 },
    },
    {
      title: "Read a wave from its top and bottom",
      problem: <p>A wave has its lowest value, 4, at t = 1 and its next highest value, 10, at t = 7. Find A, c, T and t₀.</p>,
      solution: (
        <p>
          The center line is (4 + 10)/2 = 7, and the amplitude is (10 − 4)/2 = 3. From bottom to top is half a period, so T = 12. Halfway between, at t₀ = 4,
          the wave passes its center line going up. So h(t) = 7 + 3 sin(2π(t − 4)/12).
        </p>
      ),
      sandbox: { ...RIDE, A: 3, c: 7, T: 12, t0: 4, t: 7, span: 16 },
    },
    {
      title: "How often do the beats come?",
      problem: <p>Two equally tall waves have periods of 4 and 5 minutes. How long is it from one swell to the next?</p>,
      solution: (
        <p>
          Their frequencies are 1/4 and 1/5 of a turn per minute. The faster one gains 1/4 − 1/5 = 1/20 of a turn every minute, so it is a full
          turn ahead after 20 minutes. The beats come at the difference of the two frequencies.
        </p>
      ),
      sandbox: { ...RIDE, A: 10, c: 0, T: 4, t0: 0, second: "add", A2: 10, T2: 5, t02: 0, wheel: false, span: 40, t: 20 },
    },
  ],

  pitfalls: [
    {
      mistake: <>Mixing up period and frequency.</>,
      fix: <>The period is a time (8 minutes per turn), and the frequency is a rate (1/8 of a turn per minute). Doubling one halves the other.</>,
    },
    {
      mistake: <>Reading the shift in sin(2πt/8 − π/2) as π/2 minutes.</>,
      fix: <>π/2 is an angle, a quarter of a turn. The shift in time is a quarter of the period: sin(2π(t − 2)/8), so t₀ = 2 minutes.</>,
    },
    {
      mistake: <>Leaving the calculator in degrees.</>,
      fix: <>The 2π in the formula counts radians. In degrees, one turn is 360: use sin(360° · (t − t₀)/T).</>,
    },
    {
      mistake: <>Adding the amplitudes of two waves.</>,
      fix: <>A + B is only the largest possible amplitude, reached when the waves are in step. Two waves of amplitude 10 can add up to anything from 0 to 20.</>,
    },
  ],

  check: [
    {
      question: <>How high is the car of the question after 6 minutes?</>,
      answer: <>6 minutes is 3/4 of a turn, level with the axle: exactly 25 m, going down.</>,
    },
    {
      question: <>A wave repeats 5 times in 2 seconds. What are its period and its frequency?</>,
      answer: <>The period is 2/5 = 0.4 seconds, and the frequency is 5/2 = 2.5 turns per second.</>,
    },
    {
      question: <>What is the amplitude of 3 sin t + 4 cos t?</>,
      answer: <>The arrows are 3 and 4 long and at right angles, so it is √(9 + 16) = 5.</>,
    },
  ],
};
