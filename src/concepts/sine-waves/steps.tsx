import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { cancels, frequencyText, heightOf, num, sumHeight, timeText, wave1, wave2, type SineControl, type SineState } from "./math";

type Step = GuidedStep<SineState, SineControl, keyof SineState>;

/** The wheel of the question. Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<SineState>): SineState => ({ t: 0, A: 20, c: 25, T: 8, t0: 2, second: "off", A2: 20, T2: 8, t02: 4, wheel: true, future: true, quarter: false, span: 8, ...over });

const height = (s: SineState) => `${heightOf(wave1(s), s.c, s.t).short} m`;
const at = (t: number) => timeText(t).replace("≈ ", "about ");

export const steps: readonly Step[] = [
  {
    id: "ride",
    title: "A ride, drawn over time",
    body: (
      <p>
        You step into the car at the bottom of the wheel, 5 m above the ground, and it starts to turn. Forget left and right for a moment and
        watch only your height. The graph beside the wheel writes it down, minute by minute. One smooth turn of the wheel becomes one smooth
        wave. This shape is called a <em>sine wave</em>.
      </p>
    ),
    instruction: "Watch one full turn. Then drag the orange dot through time.",
    notice: (s) => (
      <span data-testid="notice-live">
        The dot on the graph is always level with the car. After {at(s.t)}: height {height(s)}.
      </span>
    ),
    enter: [{ to: base({}), durationMs: 0 }, { to: { t: 8 }, durationMs: 6000 }],
    controls: ["time"],
  },
  {
    id: "size",
    title: "How tall, and how high up",
    body: (
      <p>
        Two numbers set the heights. The wheel has a radius of 20 m, so the wave goes 20 m above its middle and 20 m below it. That distance
        from the middle to the top is the <em>amplitude</em>. The middle itself is as high as the axle, 25 m. That is the <em>center line</em>.
      </p>
    ),
    instruction: "Change the amplitude, then the center line. What does each one do to the wave?",
    notice: (s) => (
      <span data-testid="notice-live">
        The amplitude stretches the wave, and the center line lifts it. Now the cars go from {num(s.c - s.A)} m to {num(s.c + s.A)} m.
      </span>
    ),
    enter: [{ to: base({ t: 3 }) }, { to: { A: 10 }, durationMs: 1200, holdMs: 700 }, { to: { A: 20 }, durationMs: 1200 }],
    controls: ["amplitude", "center"],
  },
  {
    id: "speed",
    title: "How fast it repeats",
    body: (
      <p>
        One full turn takes 8 minutes, and then everything repeats. That time is the <em>period</em>. You can also ask how many turns fit into one
        minute. Here it is only 1/8 of a turn, and that number is the <em>frequency</em>. A shorter period means a higher frequency: one is 1
        divided by the other.
      </p>
    ),
    instruction: "Change the period and count the waves in 8 minutes.",
    notice: (s) => (
      <span data-testid="notice-live">
        Period {num(s.T)} minutes: the frequency is {frequencyText(s.T).replace("= ", "")} turns per minute. The wave keeps its height.
      </span>
    ),
    enter: [{ to: base({ t: 8 }) }, { to: { T: 4, t0: 1 }, durationMs: 1500, holdMs: 1200 }, { to: { T: 8, t0: 2 }, durationMs: 1500 }],
    controls: ["period"],
  },
  {
    id: "predict",
    title: "Guess first: a quarter of the time",
    body: (
      <>
        <p>
          From the bottom to the top you climb 40 m, and it takes 4 minutes. You have now waited 1 minute, a quarter of that time. How far up
          has the car carried you?
        </p>
        <Predict options={["Less than 10 m", "Exactly 10 m", "More than 10 m"]} testId="predict-climb" />
      </>
    ),
    instruction: "Pick an answer, then go on to see the first minute.",
    notice: "The wheel turns at a steady speed. The question is whether your height does too.",
    enter: [{ to: base({ future: false }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "slow-fast",
    title: "Slow, then fast",
    body: (
      <p>
        Much less: only 20 − 10√2 ≈ 5.858 m, about 14.64% of the climb. Near the bottom the car moves almost sideways, so it hardly gains
        height. In the second minute it climbs ≈ 14.14 m, because halfway up it moves straight up. Near the top it slows down again. That is
        why the wave is flat at the bottom and the top, and steepest at the center line.
      </p>
    ),
    instruction: "Watch the first minute, then the second. The dashed line is a quarter of the way up.",
    notice: (s) => (
      <span data-testid="notice-live">
        After 1 minute you are still well below the 15 m line. Now, after {at(s.t)}: height {height(s)}.
      </span>
    ),
    enter: [
      { to: base({ quarter: true }), durationMs: 0 },
      { to: { t: 1 }, durationMs: 1800, holdMs: 1800 },
      { to: { t: 2 }, durationMs: 1800 },
    ],
    controls: ["time"],
  },
  {
    id: "shift",
    title: "The same wave, two minutes later",
    body: (
      <>
        <p>
          A friend sits in car 2, a quarter turn behind you. They reach every height exactly 2 minutes after you, so their graph is your
          graph, moved 2 minutes to the right. The shift t₀ is the moment a wave passes its center line going up: 2 for you, 4 for your friend.
          Now one formula covers every such wave:
        </p>
        <Formula display tex={(k) => `${k("output", "h(t)")} = ${k("curve", "c")} + ${k("vector", "A")}\\sin\\!\\left(2\\pi\\,\\frac{t - ${k("area", "t_0")}}{${k("input", "T")}}\\right)`} />
      </>
    ),
    instruction: "Drag through time. Then change the second shift.",
    notice: (s) => (
      <span data-testid="notice-live">
        {s.t02 === 4 ? "After 5 minutes both cars are equally high, one going down and one going up. " : ""}
        After {at(s.t)}: car 1 at {height(s)}, car 2 at {heightOf(wave2(s), s.c, s.t).short} m.
      </span>
    ),
    enter: [{ to: base({ second: "compare" }), durationMs: 0 }, { to: { t: 5 }, durationMs: 4000 }],
    controls: ["time", "second-shift"],
  },
  {
    id: "add",
    title: "Add two waves, get one wave",
    body: (
      <p>
        Now add two waves of the same speed. Each one is the height of a turning arrow, so put the arrows tip to tail. Both turn equally fast,
        so together they turn like one stiff triangle, and its long side is a single arrow. Its height is a single wave. Here both amplitudes
        are 10, but the sum has amplitude 10√2 ≈ 14.14, not 20, because the two waves peak at different times.
      </p>
    ),
    instruction: "Watch the triangle turn. Then change the second shift and see the triangle bend.",
    notice: (s) => (
      <span data-testid="notice-live">
        {cancels(s) ? (
          "The arrows point in opposite directions, so the waves cancel at every moment."
        ) : (
          <>Two waves of the same speed always make one wave of that speed, or cancel. Amplitude now: {sumHeight(wave1(s), wave2(s))!.text}.</>
        )}
      </span>
    ),
    enter: [{ to: base({ second: "add", c: 0, A: 10, A2: 10, t0: 2, t02: 0 }), durationMs: 0 }, { to: { t: 8 }, durationMs: 7000 }],
    controls: ["time", "second-shift"],
  },
  {
    id: "beats",
    title: "Almost the same speed",
    body: (
      <p>
        What if one wave is a little slower? Take periods of 4 and 5 minutes. They start together and build each other up. Then the slower one
        falls behind. After 10 minutes it is half a turn late, and the two cancel. After 20 minutes it is a full turn late, and they are back
        in step. The sum swells and fades. You can hear these <em>beats</em> when two guitar strings are almost in tune.
      </p>
    ),
    instruction: "Watch the bottom wave swell and fade. Then change the second period.",
    notice: (s) => (
      <span data-testid="notice-live">
        {s.T2 === s.T
          ? "Equal periods: the sum is one steady wave again."
          : "The violet outline shows how strong the sum is. It falls to 0 only where equally tall waves are exactly out of step."}
      </span>
    ),
    enter: [{ to: base({ second: "add", wheel: false, span: 40, c: 0, A: 10, A2: 10, T: 4, T2: 5, t0: 0, t02: 0 }), durationMs: 0 }, { to: { t: 40 }, durationMs: 7000 }],
    controls: ["time", "second-shape"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        After 1 minute the wheel has made 1/8 of a turn, 45°. The car hangs below the axle by the cosine part of the radius: 20 cos 45° = 10√2.
        So its height is 25 − 10√2 ≈ 10.86 m. Every steady turn hides a wave like this, and every such wave can be read as a turn. The next
        pages use that: complex numbers do the turning with plain arithmetic.
      </p>
    ),
    instruction: "Drag the time to other moments. Which ones give a whole number of meters?",
    notice: (s) => (
      <span data-testid="notice-live">
        After {at(s.t)}: height {heightOf(wave1(s), s.c, s.t).text} m.
      </span>
    ),
    enter: [{ to: base({}), durationMs: 0 }, { to: { t: 1 }, durationMs: 1800 }],
    controls: ["time"],
  },
];
