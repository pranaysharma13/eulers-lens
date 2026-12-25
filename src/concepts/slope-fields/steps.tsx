import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { curveAt, degreesText, eulerAt, initialState, minutesText, missOf, num, plainText, slopeAt, stepText, stepsDone, type SlopeControl, type SlopeState } from "./math";

type Step = GuidedStep<SlopeState, SlopeControl, keyof SlopeState>;

/** The tea of the question. Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<SlopeState>): SlopeState => ({ ...initialState, clock: 0, future: false, pin: false, ...over });

const live = (text: string) => <span data-testid="notice-live">{text}</span>;
const teaNow = (s: SlopeState) => degreesText(curveAt(s.field, s.starts[0], s.clock));

export const steps: readonly Step[] = [
  {
    id: "arrows",
    title: "An arrow for every temperature",
    body: (
      <>
        <p>
          The rule doesn&rsquo;t tell you the temperature. It tells you how fast the temperature changes. At 90 °C the gap to the room is 70, so the tea loses 7 °C per
          minute. At 50 °C the gap is 30, and it loses only 3. Draw each of these slopes as a small arrow, and you get a <em>slope field</em>. In symbols, with T′ for the rate of change:
        </p>
        <Formula display tex={(c) => `${c("slope", "T'")} = -0.1\\,(${c("output", "T")} - 20)`} />
      </>
    ),
    instruction: "Drag the point up and down, then left and right. When does the arrow change?",
    notice: (s) => live(`The slope depends only on the temperature, not on the time. ${s.probe ? `At ${num(s.probe[1])} °C it is ${plainText(slopeAt(s.field, s.probe))} °C per minute, all along the row.` : ""}`),
    enter: [
      { to: base({ probe: [5, 90] }), durationMs: 0, holdMs: 1200 },
      { to: { probe: [5, 50] }, durationMs: 1800, holdMs: 700 },
      { to: { probe: [22, 50] }, durationMs: 1800 },
    ],
    controls: ["probe"],
  },
  {
    id: "follow",
    title: "Follow the arrows",
    body: (
      <p>
        Now put the tea down at 90 °C and let it go where the arrows point. At every moment the curve has the same slope as the arrow under it. It falls steeply at first and
        then more and more gently. A curve that fits the arrows everywhere is called a <em>solution</em> of the rule. The arrows are the same for every cup, and the starting point decides which curve you get.
      </p>
    ),
    instruction: "Watch the curve grow. Then move through time with the slider.",
    notice: (s) => live(`After ${minutesText(s.clock)} the tea is at ${teaNow(s)}, and it changes by ${plainText(slopeAt(s.field, [s.clock, curveAt(s.field, s.starts[0], s.clock).value]))} °C per minute.`),
    enter: [{ to: base({}), durationMs: 0, holdMs: 600 }, { to: { clock: 30 }, durationMs: 5000 }],
    controls: ["clock"],
  },
  {
    id: "predict",
    title: "Guess first: all the way down?",
    body: (
      <>
        <p>
          After half an hour the tea is at ≈ 23.49 °C, less than 4 °C above the room. It still cools, but only by about a third of a degree per minute, and the arrows near the dashed line
          are almost flat. Suppose the rule stays exactly true and you wait as long as you like.
        </p>
        <Predict options={["It reaches 20 °C within an hour or two", "It reaches 20 °C after many hours", "It never quite gets there"]} testId="predict-room" />
      </>
    ),
    instruction: "Pick an answer, then go on to look at the gap.",
    notice: "The arrow at exactly 20 °C is flat. What does that mean for a curve that comes from above?",
    enter: [{ to: base({ clock: 30 }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "halves",
    title: "Never quite",
    body: (
      <p>
        Look at the gap to the room. It starts at 70 and falls to 35 after ≈ 6.931 minutes. The same time later it is 17.5, then 8.75, and so on. Half the gap means half the speed, so every halving takes just as long as the one before. There is always
        half of something left, and the curve never lands on 20. That is a fact about the rule. A real cup is soon so close that no thermometer could tell.
      </p>
    ),
    instruction: "Watch the gap halve, again and again.",
    notice: (s) => live(`After ${minutesText(s.clock)} the tea is at ${teaNow(s)}. The bars show the gap to the room, and each one is half as tall as the one before.`),
    enter: [{ to: base({ halves: true }), durationMs: 0, holdMs: 500 }, { to: { clock: 30 }, durationMs: 6000 }],
    controls: ["clock"],
  },
  {
    id: "euler",
    title: "Walk straight, then look again",
    body: (
      <p>
        How do you find the number after 10 minutes without a formula? Walk in small straight steps. The first arrow says −7 per minute, so after one minute you stand at 83. There the arrow says −6.3, which leads to 76.7, and then to
        71.03. This is <em>Euler&rsquo;s method</em>. Ten steps end at ≈ 44.41 °C. The true curve is a little higher, because the tea slows down during each minute, while your step keeps its old speed.
      </p>
    ),
    instruction: "Watch the ten steps. The dark curve is the true temperature.",
    notice: (s) => {
      const k = stepsDone(s);
      return live(k === 0 ? "The first step starts at 90 °C and goes straight along the first arrow." : `After ${k} ${k === 1 ? "step" : "steps"} Euler's method is at ${degreesText(eulerAt(s, k))}. The true curve lies above every step.`);
    },
    enter: [{ to: base({ clock: 0, future: true, euler: true, zoom: 1, walked: 0 }), durationMs: 0, holdMs: 500 }, { to: { walked: 1 }, durationMs: 6000 }],
    controls: [],
  },
  {
    id: "smaller",
    title: "Half the step, half the error",
    body: (
      <p>
        Here are the last two minutes, close up. Ten steps of one minute miss by ≈ 1.344 °C. Twenty steps of half a minute should be better, and they are: they miss by ≈ 0.6575. But that is only about half. A hundred steps
        still miss by ≈ 0.1293. So ten times the work buys about one more correct digit. Euler&rsquo;s method is simple and honest, but slow.
      </p>
    ),
    instruction: "Change the number of steps and watch the last corner climb toward the true curve.",
    notice: (s) => live(`${s.n} steps of ${stepText(s)} min each: the end misses the true temperature by ${missOf(s).full.replace(/^= /, "")} °C.`),
    enter: [
      { to: base({ future: true, euler: true, zoom: 1 }), durationMs: 0, holdMs: 400 },
      { to: { zoom: 2 }, durationMs: 1800, holdMs: 1800 },
      { to: { n: 20 }, durationMs: 0, holdMs: 2200 },
      { to: { n: 100 }, durationMs: 0 },
    ],
    controls: ["n"],
  },
  {
    id: "never-cross",
    title: "Curves never cross",
    body: (
      <p>
        One field holds the fate of every drink. Tea at 90 °C cools down. Juice from the fridge at 5 °C warms up, because below 20 °C the arrows point up. Water at 20 °C just stays there: a flat curve like this is called an <em>equilibrium</em>. The curves crowd together, but
        they never meet. At a meeting point there would be one arrow, and both curves would have to follow it, forward and backward.
      </p>
    ),
    instruction: "Drag the three starting points. Can you make two different curves cross?",
    notice: (s) =>
      live(`After ${minutesText(s.clock)}: ${s.starts.map((p) => degreesText(curveAt(s.field, p, s.clock))).join(", ")}. All of them head for the room's temperature.`),
    enter: [{ to: base({ starts: [[0, 90], [8, 20], [0, 5]] }), durationMs: 0, holdMs: 500 }, { to: { clock: 30 }, durationMs: 5000 }],
    controls: ["starts", "clock"],
  },
  {
    id: "other",
    title: "Another rule, another field",
    body: (
      <p>
        Any rule that gives a slope at every point makes a field. For y′ = t, the slope depends only on the time. The curves are the parabolas t²/2 + C, all the functions with derivative t: you have met them as antiderivatives. For y′ = y, the
        slope equals the height, so what is tall grows fast. Its curves are C · eᵗ, because e to the t is its own derivative.
      </p>
    ),
    instruction: "Switch between the two rules and drag the starting points.",
    notice: (s) =>
      live(
        s.field === "t"
          ? "In every column the arrows are the same, so each curve is a copy of the others, moved up or down."
          : "In every row the arrows are the same. Above 0 the curves shoot up, below 0 they dive, and y = 0 stays flat.",
      ),
    enter: [
      { to: base({ field: "t", starts: [[0, -2], [0, 0], [0, 1.5]], future: true, clock: 3 }), durationMs: 0, holdMs: 4500 },
      { to: { field: "y", starts: [[0, 1.5], [0, -1.5], [0, 0]] }, durationMs: 0 },
    ],
    controls: ["field", "starts"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <>
        <p>
          The curve through 90 °C has a formula. After t minutes, the gap of 70 has shrunk by the factor e to the power −t/10:
        </p>
        <Formula display tex={(c) => `${c("output", "T(t)")} = 20 + 70\\,e^{-t/10}`} />
        <p>
          After 10 minutes that is 20 + 70/e ≈ 45.75 °C. If the rule were applied only once a minute, you would get Euler&rsquo;s ≈ 44.41 °C. &ldquo;At every moment&rdquo; makes the difference, and it is where e comes from.
        </p>
      </>
    ),
    instruction: "Watch the dot stop at 10 minutes. Then go to Explore and follow other rules.",
    notice: (s) => live(`After ${minutesText(s.clock)} the tea is at ${teaNow(s)}. The arrows alone were enough to draw this curve.`),
    enter: [{ to: base({ future: true, zoom: 0 }), durationMs: 0, holdMs: 500 }, { to: { clock: 10 }, durationMs: 3000 }],
    controls: ["clock"],
  },
];
