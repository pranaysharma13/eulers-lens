import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { equation, mbFractions, twoPoints, type SlopeControl, type SlopeState, type Vec } from "./math";

type Step = GuidedStep<SlopeState, SlopeControl, keyof SlopeState>;

const n = (x: number) => fmt(x).text;

/** "Now: rise 3, run 4, so m = 3/4 = 0.75", or why there is no slope; empty while the points are still where the step put them. */
function slopeNow(s: SlopeState, p1: Vec, p2: Vec): string {
  if (s.p1[0] === p1[0] && s.p1[1] === p1[1] && s.p2[0] === p2[0] && s.p2[1] === p2[1]) return "";
  return `Now: ${slopeText(s)}`;
}

function slopeText(s: SlopeState): string {
  const t = twoPoints(s.p1, s.p2);
  if (t.kind === "same") return "P₁ = P₂, so there is no line and no slope.";
  if (t.kind === "vertical") return `The run is 0, so the slope is undefined (the vertical line x = ${n(t.x)}).`;
  const raw = `${n(t.rise)}/${n(t.run)}`;
  const m = t.m;
  const chain = raw === m.text ? m.full : `${raw} = ${m.full}`;
  return `Rise ${n(t.rise)}, run ${n(t.run)}, so m = ${chain}.`;
}

const mbEquation = (s: SlopeState) => {
  const { m, b } = mbFractions(s);
  return equation(m, b).text;
};

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<SlopeState>): SlopeState => ({
  mode: "points",
  p1: [0, 0],
  p2: [4, 3],
  m: 0.75,
  b: 0,
  fine: false,
  showTriangle: true,
  showEquation: false,
  other: null,
  ...over,
});

export const steps: readonly Step[] = [
  {
    id: "rise-run",
    title: "Rise over run",
    body: (
      <p>
        Here is road one, seen from the side. It starts at (0, 0) and reaches (4, 3). Going across, the <em>run</em>, takes 4
        metres. Going up, the <em>rise</em>, takes 3. How steep is that? Share the climb out evenly: 3 metres of rise over 4
        metres of run is 3/4 of a metre up for each metre across. That single number, rise divided by run, is the{" "}
        <em>slope</em>, m.
      </p>
    ),
    instruction: "Read the triangle, then drag P₁ or P₂ and watch rise, run and m.",
    notice: (s) => (
      <span data-testid="notice-live">
        From (0, 0) to (4, 3): rise 3, run 4, so m = 3/4 = 0.75. {slopeNow(s, [0, 0], [4, 3])}
      </span>
    ),
    enter: [{ to: base({}) }],
    controls: ["dragP1", "dragP2"],
  },
  {
    id: "predict",
    title: "Guess first: road two",
    body: (
      <>
        <p>
          Road two climbs 5 metres, which is more than road one&rsquo;s 3. But it takes 8 metres across to do it, not 4. Before
          you see it drawn, how does its steepness compare with road one?
        </p>
        <Predict options={["Steeper", "Less steep", "The same"]} testId="predict-road" />
      </>
    ),
    instruction: "Pick an answer, then go on to see both roads together.",
    notice: "Road one climbs 3 over 4 across. Road two climbs 5 over 8 across.",
    enter: [{ to: base({}) }],
    controls: [],
  },
  {
    id: "road-two",
    title: "A bigger climb, a gentler road",
    body: (
      <p>
        Road two is <em>less</em> steep. Its slope is 5/8 = 0.625, smaller than 3/4 = 0.75. It climbs higher only because it
        goes on for longer. Look where road one ends, 4 metres across: road one is already 3 metres up, and road two is below
        it. Neither the rise nor the run tells you the steepness alone. You need one divided by the other.
      </p>
    ),
    instruction: "Compare the solid road with the dashed one. Then drag P₂ to make them match.",
    notice: (s) => (
      <span data-testid="notice-live">
        Road two: 5/8 = 0.625. Road one: 3/4 = 0.75. {slopeNow(s, [0, 0], [8, 5])}
      </span>
    ),
    enter: [
      { to: base({ p2: [4, 3], other: "one" }), holdMs: 500 },
      { to: { p2: [8, 5] }, durationMs: 1400 },
    ],
    controls: ["dragP2"],
  },
  {
    id: "same-everywhere",
    title: "Any two points give the same slope",
    body: (
      <p>
        Would a longer stretch of road one give a different answer? Follow it twice as far, to (8, 6). Now the rise is 6 and
        the run is 8, and 6/8 is 3/4 again. The triangle doubled in size but kept its shape. That is what makes a line a{" "}
        <em>line</em>: it is equally steep everywhere, so any two of its points give the same slope.
      </p>
    ),
    instruction: "Watch P₂ slide to (8, 6). Then drag P₁ to another point of the same road.",
    notice: (s) => (
      <span data-testid="notice-live">
        Rise 6, run 8, and 6/8 = 3/4 again. {slopeNow(s, [0, 0], [8, 6])}
      </span>
    ),
    enter: [
      { to: base({}), holdMs: 400 },
      { to: { p2: [8, 6] }, durationMs: 1500 },
    ],
    controls: ["dragP1", "dragP2"],
  },
  {
    id: "downhill",
    title: "Downhill is negative",
    body: (
      <p>
        What if the road goes down? From (0, 3) to (3, 0) you go 3 across and end up 3 lower, so the rise is −3 and the slope is
        −3/3 = −1. The sign gives the direction, always reading from left to right: plus is uphill, minus is downhill. The
        size, ignoring the sign, says how steep. A slope of −1 is as steep as a slope of 1, but going down.
      </p>
    ),
    instruction: "Drag P₂ up until the slope changes sign.",
    notice: (s) => (
      <span data-testid="notice-live">
        From (0, 3) to (3, 0): m = −3/3 = −1. {slopeNow(s, [0, 3], [3, 0])}
      </span>
    ),
    enter: [{ to: base({ p1: [0, 3], p2: [3, 0] }) }],
    controls: ["dragP1", "dragP2"],
  },
  {
    id: "flat-steep",
    title: "Flat, and straight up",
    body: (
      <p>
        A flat road has rise 0, so its slope is 0 divided by the run, which is 0. Now tip the road until it stands straight up.
        The run is 0, and dividing by 0 has no answer. So a vertical line has <em>no slope at all</em>: we say it is
        undefined. Don&rsquo;t mix the two up. Slope 0 is a perfectly good number, and it means flat.
      </p>
    ),
    instruction: "Watch the line go from flat to vertical. Then nudge P₂ slightly off vertical.",
    notice: (s) => (
      <span data-testid="notice-live">
        Flat means m = 0. Vertical means the run is 0, so the slope is undefined. Now: {slopeText(s)}
      </span>
    ),
    enter: [
      { to: base({ p1: [1, 2], p2: [5, 2] }), holdMs: 1800 },
      { to: { p2: [1, 6] }, durationMs: 1800 },
    ],
    controls: ["dragP1", "dragP2"],
  },
  {
    id: "m-and-b",
    title: "Two numbers steer any road",
    body: (
      <p>
        Road one starts at height 0 and gains 3/4 for each step across, so its height at x is y = (3/4)x. What if it started 2
        metres up? Add 2 everywhere: y = (3/4)x + 2. Every line that isn&rsquo;t vertical can be written this way, as{" "}
        <em>y = mx + b</em>. The slope m tilts it. The number b lifts it: b is the height where the line crosses the y-axis, at
        (0, b).
      </p>
    ),
    instruction: "Watch b lift the line, then m tilt it. Then steer with the sliders.",
    notice: (s) => (
      <span data-testid="notice-live">
        Changing b slides the line up or down and keeps its slope. Changing m tilts it around (0, b). Now {mbEquation(s)}.
      </span>
    ),
    enter: [
      { to: base({ mode: "mb" }), holdMs: 600 },
      { to: { b: 2 }, durationMs: 1200, holdMs: 600 },
      { to: { m: -0.5 }, durationMs: 1600 },
    ],
    controls: ["m", "b"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        Put both roads on the same run. After 8 metres across, road one is 6 metres up and road two is 5. So road one is
        steeper by exactly 1/8 of a metre for every metre across: 3/4 − 5/8 = 1/8. Slope turns
        &ldquo;looks steeper&rdquo; into a number you can compare. On a curve that number changes from point to point, and
        finding it at a single point is what the derivative does.
      </p>
    ),
    instruction: "Drag P₂ onto the end of road two, then back to (8, 6).",
    notice: (s) => (
      <span data-testid="notice-live">
        Same run, 8: road one rises 6, road two rises 5. The slopes are 6/8 and 5/8. {slopeNow(s, [0, 0], [8, 6])}
      </span>
    ),
    enter: [{ to: base({ p2: [8, 6], other: "two" }) }],
    controls: ["dragP2"],
  },
];
