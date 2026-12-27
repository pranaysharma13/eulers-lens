import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { coordinate, factor, fateOf, heightAfter, heightShown, initialState, lineAfter, lineText, num, pointText, stepsDone, stepsText, walkTo, walkTo1, type DescentControl, type DescentState } from "./math";

type Step = GuidedStep<DescentState, DescentControl, keyof DescentState>;

/** Every first keyframe sets every field; steps override what they need. */
const one = (over: Partial<DescentState>): DescentState => ({ ...initialState, view: "one", start1: 2, wide: 0, n: 0, ...over });
const valley = (over: Partial<DescentState>): DescentState => ({ ...initialState, view: "valley", a: 4, start: [4, 1], n: 0, ...over });

const live = (text: string) => <span data-testid="notice-live">{text}</span>;
const after = (s: DescentState) => `After ${stepsText(stepsDone(s))}`;

const FATE = {
  bottom: "You are already at the bottom.",
  lands: "One step lands exactly on the bottom.",
  arrives: "Every step brings you closer to the bottom.",
  bounces: "You jump back and forth between two places, forever.",
  climbs: "Every step takes you farther away from the bottom.",
} as const;

export const steps: readonly Step[] = [
  {
    id: "feel",
    title: "Feel the slope, take a step",
    body: (
      <>
        <p>
          Start in a valley with only one direction. At the place x, the ground is x² high and its slope is 2x. You can&rsquo;t see the bottom, but the slope tells you which way is down. So walk against it, and make the step longer where the ground is
          steeper: multiply the slope by a fixed number, the <em>step size</em>.
        </p>
        <Formula display tex={(c) => `x_{\\text{new}} = x - ${c("input", "0.1")}\\cdot ${c("vector", "2x")}`} />
        <p>From x = 2 the slope is 4, so you move by 0.4, to 1.6. Then feel the slope again.</p>
      </>
    ),
    instruction: "Press Walk again to watch three steps, then add more with the slider.",
    notice: (s) => live(`${after(s)} you are at x: ${coordinate(walkTo1(s, stepsDone(s)))}. The steps get shorter by themselves, because the ground gets flatter.`),
    enter: [
      { to: one({ eta: 0.1 }), durationMs: 0, holdMs: 900 },
      { to: { n: 3 }, durationMs: 3600 },
    ],
    controls: ["n", "play"],
  },
  {
    id: "size",
    title: "One number decides",
    body: (
      <>
        <p>
          How long should the steps be? In this valley every step only multiplies x by 1 − 2 · (step size). With 0.5 that is 0, and a single step lands on the bottom. With 1 it is −1: you jump to the same height on the other side, and back, forever. With 1.1 it is
          −1.2, and every jump ends higher than the one before.
        </p>
        <p>Each of those steps starts out downhill. It just doesn&rsquo;t stop in time.</p>
      </>
    ),
    instruction: "Change the step size. Try 0.5, 0.9, 1 and 1.1.",
    notice: (s) => live(`Each step multiplies x by ${num(factor(s.eta, 1))}. ${FATE[fateOf(s)]}`),
    enter: [
      { to: one({ eta: 0.5, wide: 1 }), durationMs: 0, holdMs: 600 },
      { to: { n: 1 }, durationMs: 1200, holdMs: 1200 },
      { to: { eta: 1, n: 0 }, durationMs: 0, holdMs: 500 },
      { to: { n: 4 }, durationMs: 2800, holdMs: 1000 },
      { to: { eta: 1.1, n: 0 }, durationMs: 0, holdMs: 500 },
      { to: { n: 3 }, durationMs: 2700 },
    ],
    controls: ["eta", "n", "play"],
  },
  {
    id: "valley",
    title: "A long valley in the fog",
    body: (
      <>
        <p>
          Now a valley with two directions, seen from above. Its height is x² + 4y², so it is long from left to right and narrow the other way. The slope under your feet is now an arrow, the gradient (2x, 8y). It points straight uphill, so step the opposite way:
        </p>
        <Formula display tex={(c) => `(x, y)_{\\text{new}} = (x, y) - ${c("input", "0.1")}\\cdot ${c("vector", "(2x, 8y)")}`} />
        <p>You start at (4, 1), at height 20. The first step takes you to (3.2, 0.2).</p>
      </>
    ),
    instruction: "Watch two steps in the fog. When it lifts, take more steps.",
    notice: (s) => live(`${after(s)} you are at ${pointText(walkTo(s, stepsDone(s)))}. The way across the valley, y, is done almost at once. Along the valley, x, you crawl.`),
    enter: [
      { to: valley({ eta: 0.1, fog: 1 }), durationMs: 0, holdMs: 1200 },
      { to: { n: 2 }, durationMs: 3000, holdMs: 700 },
      { to: { fog: 0 }, durationMs: 1400, holdMs: 500 },
      { to: { n: 10 }, durationMs: 3600 },
    ],
    controls: ["n", "play"],
  },
  {
    id: "longer",
    title: "Longer steps, less waiting",
    body: (
      <p>
        Try twice the step size, 0.2. Now you overshoot the middle of the valley every time and zigzag from one side to the other. That looks clumsy, and still it is much better: after 10 steps you are at a height of ≈ 0.0007312. With 0.1 you were at ≈ 0.1845, about 250 times as
        high. Zigzagging costs little here, and every step gets you farther along the valley.
      </p>
    ),
    instruction: "Watch ten steps with 0.2. Then replay them.",
    notice: (s) => live(`Step size ${num(s.eta)}, ${stepsText(stepsDone(s))}: the height is ${heightShown(s, stepsDone(s))}.`),
    enter: [
      { to: valley({ eta: 0.2 }), durationMs: 0, holdMs: 700 },
      { to: { n: 10 }, durationMs: 6000 },
    ],
    // Not the step size: the next step asks what happens when it grows.
    controls: ["n", "play"],
  },
  {
    id: "predict",
    title: "Guess first: a little longer still",
    body: (
      <>
        <p>Going from 0.1 to 0.2 helped a lot. So take the step size up once more, to 0.25, from the same start at (4, 1). What will happen?</p>
        <Predict options={["It gets to the bottom even faster", "It still gets there, but more slowly", "It never gets there"]} testId="predict-quarter" />
      </>
    ),
    instruction: "Pick an answer, then go on and watch.",
    notice: "This is the walk with 0.2 again. Look at the zigzag: how much of y is left after each step?",
    enter: [{ to: valley({ eta: 0.2, n: 10 }) }],
    controls: [],
  },
  {
    id: "never",
    title: "Downhill every time, and never down",
    body: (
      <>
        <p>
          With 0.25, each step multiplies y by 1 − 8 · 0.25 = −1. So y jumps between 1 and −1 forever. The other direction does fine, x halves every time, but the height always stays above 4.
        </p>
        <p>
          With 0.3 it gets worse. Now y is multiplied by −1.4, and the heights are 20, 10.4, ≈ 15.78, ≈ 30.18. After three steps, all of them starting straight downhill, you stand higher than where you started.
        </p>
      </>
    ),
    instruction: "Move the step size around 0.25. Where does it tip over?",
    notice: (s) => live(`Each step multiplies y by ${num(factor(s.eta, 4))}. ${after(s)} the height is ${heightShown(s, stepsDone(s))}.`),
    enter: [
      { to: valley({ eta: 0.25 }), durationMs: 0, holdMs: 600 },
      { to: { n: 8 }, durationMs: 4800, holdMs: 1400 },
      { to: { eta: 0.3, n: 0 }, durationMs: 0, holdMs: 700 },
      { to: { n: 3 }, durationMs: 3000 },
    ],
    controls: ["eta", "n", "play"],
  },
  {
    id: "best",
    title: "The best step size",
    body: (
      <>
        <p>
          The two directions want different things. The picture shows how much of each one is left after a single step, without the sign. For x that is <Formula tex={(c) => `${c("basisI", "|1 - 2\\eta|")}`} />, for y it is{" "}
          <Formula tex={(c) => `${c("basisJ", "|1 - 8\\eta|")}`} />, with η (&ldquo;eta&rdquo;) for the step size.
        </p>
        <p>
          The larger of the two holds you back. It is smallest where the lines cross, at 0.2, and there both are 0.6. To the left, x is slow. To the right, y is slow, and above 0.25 it grows.
        </p>
      </>
    ),
    instruction: "Slide the step size and watch the higher of the two dots.",
    notice: (s) => {
      const [x, y] = [Math.abs(factor(s.eta, 1)), Math.abs(factor(s.eta, 4))];
      return live(Math.abs(x - y) < 1e-9 ? `At ${num(s.eta)} both directions shrink equally, to ${num(x)} of their size.` : `At ${num(s.eta)} one step leaves ${num(x)} of x and ${num(y)} of y. ${y > 1 ? "y grows" : y === 1 ? "y never shrinks" : x > y ? "x is the slow one" : "y is the slow one"}.`);
    },
    enter: [
      { to: valley({ view: "factors", eta: 0.05 }), durationMs: 0, holdMs: 800 },
      { to: { eta: 0.3 }, durationMs: 4000, holdMs: 500 },
      { to: { eta: 0.2 }, durationMs: 1800 },
    ],
    controls: ["eta"],
  },
  {
    id: "fit",
    title: "Fitting a line is walking downhill",
    body: (
      <>
        <p>
          Which line y = b + mx fits these seven data points best? Measure how far each point is above or below the line, square it, and take the average. That is the line&rsquo;s error.
        </p>
        <p>
          Now every line gets a place on a map, b to the right and m up, and its error is the height there. You get our long valley again! Walking down it turns the flat line y = 0, step by step, into the best one: y = 4 + x.
        </p>
      </>
    ),
    instruction: "Watch the line and its place on the map move together.",
    notice: (s) => live(`${after(s)}: ${lineText(lineAfter(s.eta, stepsDone(s)))}. Every step on the map is a better line on the left.`),
    enter: [
      { to: valley({ view: "fit", eta: 0.2 }), durationMs: 0, holdMs: 1000 },
      { to: { n: 10 }, durationMs: 7000 },
    ],
    controls: ["n", "play"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        Yes, you can end up higher than you started, even though every step heads straight downhill. From (4, 1), at height 20, a step size of 0.3 brings you to ≈ 30.18 after three steps, and it gets worse from there. The slope tells you the direction. It doesn&rsquo;t
        tell you how far that direction keeps going down. With a step size below 0.25, this valley always lets you arrive, and 0.2 is the best choice from here.
      </p>
    ),
    instruction: "Drag the start and change the step size. Then go to Explore.",
    notice: (s) => {
      const [h0, h] = [heightAfter(s, 0), heightAfter(s, stepsDone(s))];
      return live(`Start at height ${heightShown(s, 0)}, ${stepsText(stepsDone(s))} later: ${heightShown(s, stepsDone(s))}.${stepsDone(s) > 0 && h > h0 ? " Higher than at the start!" : ""}`);
    },
    enter: [
      { to: valley({ eta: 0.3 }), durationMs: 0, holdMs: 600 },
      { to: { n: 3 }, durationMs: 2700 },
    ],
    controls: ["start", "eta", "n", "play"],
  },
];
