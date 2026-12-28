import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { change, num, pair, tidy } from "@/lib/math/terms";
import { STEP_TURN, THREE_D, angleOf, dirText, gradientAt, heightOf, initialState, lapTime, placeOf, rateOf, slopeOf, timeOf, velocityOf, type ChainControl, type ChainState } from "./math";

type Step = GuidedStep<ChainState, ChainControl, keyof ChainState>;

/** The circle of radius 2 on the oval hill, seen as a map, at the start of a lap. Every first keyframe sets every field. */
const base = (over: Partial<ChainState>): ChainState => ({ ...initialState, turn: 0, graph: false, arrows: false, ...over });

const live = (text: string) => <span data-testid="notice-live">{text}</span>;
/** "in the northwest", "at 150°" */
const where = (s: ChainState) => {
  const t = dirText(tidy(angleOf(s)));
  return /[a-z]/.test(t) ? `in the ${t}` : `at ${t}`;
};

export const steps: readonly Step[] = [
  {
    id: "path",
    title: "A path is a moving point",
    body: (
      <>
        <p>
          The oval hill h = 12 − x² − 2y² is 12 m high, and one square of its map is 10 m wide. Your path is a circle of 2 squares, so on the map you always stay 20 m from the summit. You walk 2 squares per minute. After t minutes you are at
        </p>
        <Formula display tex={(c) => `${c("input", "(2\\cos t,\\; 2\\sin t)")}`} />
        <p>That is the unit circle, twice as large. One lap takes 2π ≈ 6.283 minutes.</p>
      </>
    ),
    instruction: "Move along the path with the slider.",
    notice: (s) => live(`After ${num(timeOf(s))} minutes you are ${where(s)}, at ${pair(...placeOf(s))}.`),
    enter: [{ to: base({ turn: 60 }), durationMs: 0 }],
    controls: ["walk"],
  },
  {
    id: "height",
    title: "Your height as you walk",
    body: (
      <>
        <p>
          Time decides where you are, and where you are decides how high you are. So your height is a function of time, one function inside another:
        </p>
        <Formula display tex={(c) => `t \\;\\to\\; ${c("input", "(x, y)")} \\;\\to\\; ${c("output", "h")}`} />
        <p>You start due east of the summit, at (2, 0). There the hill is 12 − 4 = 8 m high. From here you will walk counterclockwise, first toward the north.</p>
      </>
    ),
    instruction: "Turn the hill and follow the path with your eyes.",
    notice: "The path is a perfect circle on the map. On the hillside, look at how it crosses the contour lines.",
    enter: [
      { to: base({}), durationMs: 0, holdMs: 700 },
      { to: { ...THREE_D }, durationMs: 1800 },
    ],
    controls: ["view", "spin"],
  },
  {
    id: "predict",
    title: "Guess first: one lap",
    body: (
      <>
        <p>On the map you keep the same distance from the summit all the way round. You start at 8 m, and after one lap you are back at 8 m. What does your height do in between?</p>
        <Predict options={["It doesn’t change", "Down and up once", "Down and up twice"]} testId="predict-lap" />
      </>
    ),
    instruction: "Pick an answer, then go on and walk.",
    notice: "The hill is oval. Compare how far the 8 m line is from the summit in the east and in the north.",
    enter: [{ to: base({}) }],
    controls: [],
  },
  {
    id: "twice",
    title: "Down and up, twice",
    body: (
      <>
        <p>
          The hill is narrower from north to south. So 20 m north of the summit you are already far down, at 12 − 2 · 4 = 4 m, while 20 m east of it you are at 8 m. One lap takes you through both kinds of ground twice. Put the path into the formula for h, and use cos² t = 1 − sin² t:
        </p>
        <Formula display tex={(c) => `${c("output", "h")} = 12 - 4\\cos^2 t - 8\\sin^2 t = 8 - 4\\sin^2 t`} />
      </>
    ),
    instruction: "Watch the lap and its graph. Then walk it yourself.",
    notice: (s) => live(`${where(s)[0].toUpperCase()}${where(s).slice(1)} you are ${num(heightOf(s))} m up. The low points, 4 m, are in the north and the south, and the high points, 8 m, in the east and the west.`),
    enter: [
      { to: base({ graph: true }), durationMs: 0, holdMs: 700 },
      { to: { turn: 360 }, durationMs: 6000 },
    ],
    controls: ["walk", "view", "spin"],
  },
  {
    id: "step",
    title: "One small step",
    body: (
      <>
        <p>
          How fast do you go up or down? Stop at (1.2, 1.6), and take a step of 0.1 minutes. Walking in a straight line for that long takes you dx = −0.16 to the west and dy = 0.12 to the north. The gradient here is (−2.4, −6.4). The tangent plane adds up the two parts:
        </p>
        <Formula display tex={(c) => `\\begin{aligned} ${c("output", "dh")} &= ${c("basisI", "\\tfrac{\\partial h}{\\partial x}\\,dx")} + ${c("basisJ", "\\tfrac{\\partial h}{\\partial y}\\,dy")}\\\\ &= ${c("basisI", "0.384")} - ${c("basisJ", "0.768")} = -0.384 \\end{aligned}`} />
        <p>On the circle itself you really lose ≈ 0.3703 m in this time. For shorter steps, the two numbers agree better and better.</p>
      </>
    ),
    instruction: "Match the two parts of the formula with the two arrows.",
    notice: () => live("The step to the west takes you up, and the step to the north takes you down twice as much. Together you go down."),
    enter: [{ to: base({ turn: STEP_TURN, step: true }) }],
    controls: [],
  },
  {
    id: "rule",
    title: "The chain rule",
    body: (
      <>
        <p>Divide the small change of height by the small time. The steps dx/dt and dy/dt are your velocity, and the sum is a dot product:</p>
        <Formula display tex={(c) => `\\begin{aligned} \\frac{${c("output", "dh")}}{dt} &= \\frac{\\partial h}{\\partial x}\\frac{dx}{dt} + \\frac{\\partial h}{\\partial y}\\frac{dy}{dt}\\\\ &= ${c("vector", "\\nabla h")}\\cdot ${c("input", "\\text{velocity}")} \\end{aligned}`} />
        <p>
          This is the <em>chain rule</em>. In the northwest it gives 4 m per minute. Only the southeast gives as much, and no other place on the lap gives more. In the picture, ∇h is drawn at a quarter of its length and the velocity at half.
        </p>
      </>
    ),
    instruction: "Walk on. When do the arrows agree, and when do they disagree?",
    notice: (s) => {
      const r = rateOf(s);
      return live(`${where(s)[0].toUpperCase()}${where(s).slice(1)} you climb ${num(r)} m per minute. The arrows meet at ${r > 0 ? "less than a right angle, so you go up" : r < 0 ? "more than a right angle, so you go down" : "a right angle, so for a moment you go neither up nor down"}.`);
    },
    enter: [
      { to: base({ graph: true, arrows: true, turn: 90 }), durationMs: 0, holdMs: 800 },
      { to: { turn: 135 }, durationMs: 2200 },
    ],
    controls: ["walk"],
  },
  {
    id: "contour",
    title: "Along a contour line",
    body: (
      <>
        <p>
          Now take a round hill, h = 12 − x² − y². Here your circle is itself a contour line. You stay 8 m up, so your rate is 0 at every moment. The chain rule turns that into geometry:
        </p>
        <Formula display tex={(c) => `${c("vector", "\\nabla h")}\\cdot ${c("input", "\\text{velocity}")} = 0`} />
        <p>
          Neither arrow is 0, so they meet at a right angle. The argument doesn&rsquo;t need a round hill. Follow a contour line on any smooth hill, and your height doesn&rsquo;t change. That is why the gradient is always at right angles to the contour lines.
        </p>
      </>
    ),
    instruction: "Walk around. Then switch to the oval hill and compare.",
    notice: (s) =>
      live(
        s.hill === "round"
          ? `${where(s)[0].toUpperCase()}${where(s).slice(1)}: height 8 m, climb 0. The gradient points to the summit, and you walk at a right angle to it.`
          : `On the oval hill your circle crosses the contour lines. ${where(s)[0].toUpperCase()}${where(s).slice(1)} you climb ${num(rateOf(s))} m per minute.`,
      ),
    enter: [
      { to: base({ hill: "round", graph: true, arrows: true }), durationMs: 0, holdMs: 600 },
      { to: { turn: 225 }, durationMs: 4000 },
    ],
    controls: ["walk", "hill"],
  },
  {
    id: "speed",
    title: "Twice as fast",
    body: (
      <>
        <p>
          Walk the same circle on the oval hill, but at 4 squares per minute. Your velocity arrow is twice as long, so every dot product doubles. In the northwest you now climb 8 m per minute. The graph is squeezed into half the time, and it is twice as steep.
        </p>
        <p>The ground didn&rsquo;t change. For every square you walk there, you still climb 2 m. Meters per minute depend on you, and meters per square depend only on the hill and your direction.</p>
      </>
    ),
    instruction: "Switch between the two speeds.",
    notice: (s) => live(`At ${s.speed} squares per minute: a lap takes ${num(lapTime(s))} minutes, and ${where(s)} you climb ${num(rateOf(s))} m per minute, which is ${num(slopeOf(s))} m per square.`),
    enter: [
      { to: base({ graph: true, arrows: true }), durationMs: 0, holdMs: 500 },
      { to: { turn: 360 }, durationMs: 4000, holdMs: 700 },
      { to: { speed: 4, turn: 0 }, durationMs: 0, holdMs: 500 },
      { to: { turn: 360 }, durationMs: 2000, holdMs: 700 },
      { to: { turn: 135 }, durationMs: 1000 },
    ],
    controls: ["speed", "walk"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        No. The path is a perfect circle, but the hill is not round. You go from 8 m in the east and west down to 4 m in the north and south, twice in every lap. Walking counterclockwise, you climb fastest in the northwest and in the southeast. And at any moment, two arrows tell you how fast: the gradient of the ground and your own velocity.
      </p>
    ),
    instruction: "Walk the other way round. Where do you climb fastest now? Then go to Explore.",
    notice: (s) => {
      const [g, v] = [gradientAt(s.hill, placeOf(s)), velocityOf(s)];
      return live(`${where(s)[0].toUpperCase()}${where(s).slice(1)}: ∇h = ${pair(...g)}, velocity = ${pair(...v)}. Your height changes by ${change(rateOf(s))} m per minute.`);
    },
    enter: [{ to: base({ graph: true, arrows: true, turn: 150 }) }],
    controls: ["walk", "way"],
  },
];
