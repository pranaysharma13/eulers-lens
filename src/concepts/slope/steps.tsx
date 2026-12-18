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
  p1: [1, 1],
  p2: [5, 4],
  m: 0.75,
  b: 0.25,
  fine: false,
  showTriangle: true,
  showEquation: false,
  ...over,
});

export const steps: readonly Step[] = [
  {
    id: "rise-run",
    title: "Rise over run",
    body: (
      <p>
        Walk from P₁ to P₂ along the line. The run is how far you go right (x₂ − x₁), and the rise is how far you go up (y₂ − y₁). The
        slope is the rise for each step of run: m = rise/run.
      </p>
    ),
    instruction: "Look at the triangle from (1, 1) to (5, 4). Then drag P₁ or P₂.",
    notice: (s) => (
      <span data-testid="notice-live">
        From (1, 1) to (5, 4): rise 3, run 4, so m = 3/4 = 0.75. {slopeNow(s, [1, 1], [5, 4])}
      </span>
    ),
    enter: [{ to: base({}) }],
    controls: ["dragP1", "dragP2"],
  },
  {
    id: "same-everywhere",
    title: "Any two points give the same slope",
    body: <p>Take two points farther apart on the same line. The triangle gets bigger, but its shape stays the same.</p>,
    instruction: "Watch P₂ slide along the line to (9, 7).",
    notice: (s) => (
      <span data-testid="notice-live">
        Rise 6, run 8, and 6/8 = 3/4 again: the slope is the same everywhere on a line. {slopeNow(s, [1, 1], [9, 7])}
      </span>
    ),
    enter: [
      { to: base({}), holdMs: 400 },
      { to: { p2: [9, 7] }, durationMs: 1500 },
    ],
    controls: ["dragP1", "dragP2"],
  },
  {
    id: "downhill",
    title: "Negative slope: downhill",
    body: <p>When the line falls as you go right, the rise is negative, so the slope is negative.</p>,
    instruction: "Look at the line from (0, 3) to (3, 0). Then drag the points.",
    notice: (s) => (
      <span data-testid="notice-live">
        From (0, 3) to (3, 0): m = −3/3 = −1, so the line goes downhill. {slopeNow(s, [0, 3], [3, 0])}
      </span>
    ),
    enter: [{ to: base({ p1: [0, 3], p2: [3, 0] }) }],
    controls: ["dragP1", "dragP2"],
  },
  {
    id: "flat-steep",
    title: "Horizontal and vertical lines",
    body: (
      <p>
        A horizontal line has rise 0, so m = 0/run = 0. A vertical line has run 0, and dividing by 0 has no answer, so its slope is
        undefined. It isn&rsquo;t &ldquo;infinitely steep&rdquo; as a number; there is no number at all.
      </p>
    ),
    instruction: "Watch the line go from horizontal to vertical.",
    notice: (s) => (
      <span data-testid="notice-live">
        Horizontal means m = 0; vertical means the run is 0, so the slope is undefined. Now: {slopeText(s)}
      </span>
    ),
    enter: [
      { to: base({ p1: [1, 2], p2: [5, 2] }), holdMs: 1800 },
      { to: { p2: [1, 6] }, durationMs: 1800 },
    ],
    controls: ["dragP1", "dragP2"],
  },
  {
    id: "equation",
    title: "The equation y = mx + b",
    body: (
      <p>
        Every non-vertical line can be written as y = mx + b: m is the slope, and b is where the line crosses the y-axis, at (0, b).
        Since P₁ is on the line, y₁ = m·x₁ + b, so b = y₁ − m·x₁.
      </p>
    ),
    instruction: "Read off m and b for the line through (1, 1) and (5, 4). Then drag the points.",
    notice: (s) => {
      const t = twoPoints(s.p1, s.p2);
      return (
        <span data-testid="notice-live">
          b = 1 − 3/4 = 1/4, so y = 0.75x + 0.25.{" "}
          {s.p1[0] === 1 && s.p1[1] === 1 && s.p2[0] === 5 && s.p2[1] === 4
            ? ""
            : t.kind === "line" ? `Now ${equation(t.m, t.b).text}.` : t.kind === "vertical" ? `Now the line is vertical, x = ${n(t.x)}: it has no y = mx + b form.` : "Now P₁ = P₂: no line."}
        </span>
      );
    },
    enter: [{ to: base({ showEquation: true }) }],
    controls: ["dragP1", "dragP2"],
  },
  {
    id: "m-and-b",
    title: "Steering a line with m and b",
    body: (
      <p>
        Now set m and b directly. The line always passes through (0, b), and from there it rises m for every 1 to the right. For a
        curve, the slope changes from point to point: the slope at a single point is the derivative.
      </p>
    ),
    instruction: "Watch m change, then b. Then move the m and b sliders.",
    notice: (s) => (
      <span data-testid="notice-live">
        m changes the steepness and b slides the line up and down. Now {mbEquation(s)}.
      </span>
    ),
    enter: [
      { to: base({ mode: "mb" }), holdMs: 400 },
      { to: { m: 2 }, durationMs: 1200, holdMs: 300 },
      { to: { m: -0.5 }, durationMs: 1200, holdMs: 300 },
      { to: { b: 2 }, durationMs: 1000 },
    ],
    controls: ["m", "b"],
  },
];
