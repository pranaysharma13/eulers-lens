import type { GuidedStep } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { midpointText, placeText, reflectX, samePoint, type CoordControl, type CoordState, type Vec } from "./math";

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
    title: "Two number lines make a plane",
    body: (
      <p>
        A horizontal number line (the x-axis) and a vertical one (the y-axis) cross at the origin, (0, 0). A point&rsquo;s address
        (x, y) says how far to go from the origin: first x to the right, then y up.
      </p>
    ),
    instruction: "Drag P around the plane.",
    notice: (s) => (
      <span data-testid="notice-live">
        x is how far right, y is how far up. Now P = {addr(s.p)}: {n(Math.abs(s.p[0]))} {s.p[0] < 0 ? "left" : "right"}, then{" "}
        {n(Math.abs(s.p[1]))} {s.p[1] < 0 ? "down" : "up"}.
      </span>
    ),
    enter: [{ to: base({}) }],
    controls: ["dragP"],
  },
  {
    id: "order",
    title: "Order matters",
    body: <p>To reach (3, 2), go 3 to the right, then 2 up. The x-coordinate always comes first.</p>,
    instruction: "Watch P walk to (3, 2). Then compare it with Q = (2, 3).",
    notice: (
      <span>
        (3, 2) and (2, 3) use the same two numbers but are different points: (3, 2) ≠ (2, 3). Order matters.
      </span>
    ),
    enter: [
      { to: base({ p: [0, 0], q: [2, 3] }), holdMs: 300 },
      { to: { p: [3, 0] }, durationMs: 900 },
      { to: { p: [3, 2] }, durationMs: 700, holdMs: 400 },
      { to: { showQ: true }, durationMs: 0 },
    ],
    controls: [],
  },
  {
    id: "signs",
    title: "Negative coordinates and quadrants",
    body: (
      <p>
        Negative x means left of the origin and negative y means below it. The axes cut the plane into four quadrants, numbered
        I to IV counter-clockwise from the top right.
      </p>
    ),
    instruction: "Drag P into each quadrant, then onto an axis.",
    notice: (s) => (
      <span data-testid="notice-live">
        The signs of x and y tell you the quadrant, and a point on an axis is in none. P = {addr(s.p)} is {placeText(s.p)}.
      </span>
    ),
    enter: [{ to: base({ p: [-3, -2], showQuadrants: true }) }],
    controls: ["dragP"],
  },
  {
    id: "reflections",
    title: "Reflections",
    body: (
      <p>
        Flipping P across the x-axis keeps x and changes the sign of y: (x, −y). Across the y-axis: (−x, y). Through the origin, both
        signs change: (−x, −y).
      </p>
    ),
    instruction: "Drag P and watch its three reflections.",
    notice: (s) => (
      <span data-testid="notice-live">
        Flipping across the x-axis changes the sign of y only: {addr(s.p)} → {addr(reflectX(s.p))}.
      </span>
    ),
    enter: [{ to: base({ p: [3, 2], showReflections: true, showGuides: false }) }],
    controls: ["dragP"],
  },
  {
    id: "find",
    title: "Find the point",
    body: <p>Now go the other way: you&rsquo;re given an address and have to find the point.</p>,
    instruction: `Drag P onto the target address (${n(TARGET[0])}, ${n(TARGET[1])}).`,
    notice: (s) => (
      <span data-testid="notice-live">
        {samePoint(s.p, s.target)
          ? `✓ P is exactly on ${addr(s.target)}: ${n(Math.abs(s.target[0]))} left, then ${n(s.target[1])} up.`
          : `The readout confirms when P is exactly there. Now P = ${addr(s.p)}.`}
      </span>
    ),
    enter: [{ to: base({ p: [0, 0], showTarget: true }) }],
    controls: ["dragP"],
  },
  {
    id: "midpoint",
    title: "The midpoint",
    body: (
      <p>
        The point halfway between P = (x₁, y₁) and Q = (x₂, y₂) is the midpoint M = ((x₁ + x₂)/2, (y₁ + y₂)/2): average the x&rsquo;s
        and average the y&rsquo;s.
      </p>
    ),
    instruction: "Drag P or Q and watch M stay halfway between them.",
    notice: (s) => {
      const m = midpointText(s.p, s.q);
      return (
        <span data-testid="notice-live">
          The midpoint of {addr(s.p)} and {addr(s.q)} is {m ? `(${m[0]}, ${m[1]})` : "M"}, the average of the x&rsquo;s and of the
          y&rsquo;s.
        </span>
      );
    },
    enter: [{ to: base({ p: [-2, 1], q: [4, 3], showQ: true, showMidpoint: true, showGuides: false }) }],
    controls: ["dragP", "dragQ"],
  },
];
