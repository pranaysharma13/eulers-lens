import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { midpointText, placeText, reflectO, reflectX, reflectY, samePoint, type CoordControl, type CoordState, type Vec } from "./math";

type Step = GuidedStep<CoordState, CoordControl, keyof CoordState>;

const n = (x: number) => fmt(x).text;
const addr = ([x, y]: Vec) => `(${n(x)}, ${n(y)})`;

export const TARGET: Vec = [-3.5, 2];

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<CoordState>): CoordState => ({
  p: [2, 1],
  q: [2, 3],
  target: TARGET,
  fine: false,
  showGuides: true,
  showQuadrants: false,
  showReflections: false,
  showQ: false,
  showMidpoint: false,
  showTarget: false,
  ...over,
});

export const steps: readonly Step[] = [
  {
    id: "origin",
    title: "Two number lines make an address",
    body: (
      <p>
        How would you tell a friend exactly where a dot is on a blank page? Lay two number lines across it: the{" "}
        <em>x-axis</em> going sideways and the <em>y-axis</em> going up. They cross at the <em>origin</em>, (0, 0). Now every
        dot has an address, (x, y). Start at the origin, go x to the right, then y up. A minus sign means left or down
        instead.
      </p>
    ),
    instruction: "Drag P around the plane and read its address.",
    notice: (s) => (
      <span data-testid="notice-live">
        Two numbers pin down one point. Now P = {addr(s.p)}: {n(Math.abs(s.p[0]))} {s.p[0] < 0 ? "left" : "right"}, then{" "}
        {n(Math.abs(s.p[1]))} {s.p[1] < 0 ? "down" : "up"}.
      </span>
    ),
    enter: [{ to: base({}) }],
    controls: ["dragP"],
  },
  {
    id: "order",
    title: "Order matters",
    body: (
      <p>
        Take the numbers 3 and 2. Does it matter which one you say first? Follow P: it goes 3 to the right, then 2 up, and
        stops at (3, 2). Q took the same two numbers the other way round, 2 to the right and 3 up, and ended somewhere else.
        So everyone agrees on one order: x first, then y. An address in a fixed order is called an{" "}
        <em>ordered pair</em>.
      </p>
    ),
    instruction: "Watch P walk to (3, 2), then compare it with Q. Drag P onto Q.",
    notice: (s) => (
      <span data-testid="notice-live">
        (3, 2) and (2, 3) are different points. Now P = {addr(s.p)}
        {samePoint(s.p, s.q) ? ", the same address as Q, so it is the same point." : "."}
      </span>
    ),
    enter: [
      { to: base({ p: [0, 0], q: [2, 3] }), holdMs: 300 },
      { to: { p: [3, 0] }, durationMs: 900 },
      { to: { p: [3, 2] }, durationMs: 700, holdMs: 400 },
      { to: { showQ: true }, durationMs: 0 },
    ],
    controls: ["dragP"],
  },
  {
    id: "signs",
    title: "The signs tell you the region",
    body: (
      <p>
        The two axes cut the plane into four regions called <em>quadrants</em>, numbered I to IV counter-clockwise from the
        top right. You can tell the quadrant from the signs alone, without looking at the picture: (−, −) must be left and
        down, so it is quadrant III. What about a point sitting right on an axis? One of its numbers is 0, which is neither
        positive nor negative, so it is in no quadrant.
      </p>
    ),
    instruction: "Drag P into each quadrant, then onto an axis.",
    notice: (s) => (
      <span data-testid="notice-live">
        The signs of x and y name the quadrant. P = {addr(s.p)} is {placeText(s.p)}.
      </span>
    ),
    enter: [{ to: base({ p: [-3, -2], showQuadrants: true }) }],
    controls: ["dragP"],
  },
  {
    id: "predict",
    title: "Guess first: a mirror",
    body: (
      <>
        <p>
          P sits at (−3, 2). Imagine the y-axis, the one going up, is a mirror. P&rsquo;s reflection is just as far from the
          mirror as P is, but on the other side, and at the same height. Before you look, what is its address?
        </p>
        <Predict options={["(3, 2)", "(−3, −2)", "(3, −2)"]} testId="predict-mirror" />
      </>
    ),
    instruction: "Pick an answer, then go on to see the reflection.",
    notice: "A mirror changes the side a point is on, not its distance from the mirror.",
    enter: [{ to: base({ p: [-3, 2] }) }],
    controls: [],
  },
  {
    id: "reflections",
    title: "The y-axis mirror changes x",
    body: (
      <p>
        The reflection lands on (3, 2). Crossing the <em>y</em>-axis changed the sign of <em>x</em>, because only the
        left-right distance switched sides. The x-axis mirror does the opposite: it keeps x and flips the sign of y, giving
        (−3, −2). Use both mirrors, one after the other, and both signs change. That is a half turn around the origin, and
        it lands on (3, −2).
      </p>
    ),
    instruction: "Drag P and watch its three reflections. Then put P on an axis.",
    notice: (s) => (
      <span data-testid="notice-live">
        Now P = {addr(s.p)}. Across the y-axis: {addr(reflectY(s.p))}. Across the x-axis: {addr(reflectX(s.p))}. Both:{" "}
        {addr(reflectO(s.p))}.
      </span>
    ),
    enter: [{ to: base({ p: [-3, 2], showReflections: true, showGuides: false }) }],
    controls: ["dragP"],
  },
  {
    id: "find",
    title: "From an address to a place",
    body: (
      <p>
        So far you read addresses off the picture. Now go the other way. Something is waiting at (−3.5, 2), and no grid line
        passes through −3.5. Does it still have an exact place? Yes: halfway between −4 and −3. Addresses aren&rsquo;t limited
        to whole numbers, so there are no gaps. Every point of the plane has an address, and every address has a point.
      </p>
    ),
    instruction: `Drag P onto the target address (${n(TARGET[0])}, ${n(TARGET[1])}).`,
    notice: (s) => (
      <span data-testid="notice-live">
        {samePoint(s.p, s.target)
          ? `✓ P is exactly on ${addr(s.target)}: ${n(Math.abs(s.target[0]))} left, then ${n(s.target[1])} up.`
          : `The note turns to ✓ when P is exactly there. Now P = ${addr(s.p)}.`}
      </span>
    ),
    enter: [{ to: base({ p: [0, 0], showTarget: true }) }],
    controls: ["dragP"],
  },
  {
    id: "halfway-line",
    title: "Halfway along one line",
    body: (
      <p>
        Back to the two trees, but with one number at a time. P is at −2 on the x-axis and Q is at 4. What number is halfway?
        They are 6 apart, so start at −2 and go half of that, 3, to the right: you land on 1. There is a shortcut. The
        average of −2 and 4 is (−2 + 4)/2 = 1, the same number. An average is a place: the one in the middle.
      </p>
    ),
    instruction: "Drag P and Q along the x-axis and check that M sits at their average.",
    notice: (s) => {
      const m = midpointText(s.p, s.q);
      return (
        <span data-testid="notice-live">
          The average of −2 and 4 is 1. Right now the x&rsquo;s are {n(s.p[0])} and {n(s.q[0])}, and M&rsquo;s x is {m ? m[0] : "between them"}.
        </span>
      );
    },
    enter: [{ to: base({ p: [-2, 0], q: [4, 0], showQ: true, showMidpoint: true, showGuides: false }) }],
    controls: ["dragP", "dragQ"],
  },
  {
    id: "midpoint",
    title: "Back to the question",
    body: (
      <p>
        One tree is at (−2, 1) and the other at (4, 3). Left-right and up-down don&rsquo;t interfere, so do the average twice.
        Across: (−2 + 4)/2 = 1. Up: (1 + 3)/2 = 2. Dig at (1, 2). You found the spot with two small sums and no map. That is
        the point of coordinates: they turn questions about places into questions about numbers. The spot is called the{" "}
        <em>midpoint</em>.
      </p>
    ),
    instruction: "Drag either tree and predict M before you read it.",
    notice: (s) => {
      const m = midpointText(s.p, s.q);
      return (
        <span data-testid="notice-live">
          For (−2, 1) and (4, 3) the midpoint is exactly (1, 2). Right now it is {m ? `(${m[0]}, ${m[1]})` : "M"}, the average of the
          x&rsquo;s and the average of the y&rsquo;s.
        </span>
      );
    },
    enter: [{ to: base({ p: [-2, 1], q: [4, 3], showQ: true, showMidpoint: true, showGuides: false }) }],
    controls: ["dragP", "dragQ"],
  },
];
