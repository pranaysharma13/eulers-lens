import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { fmt, rel } from "@/lib/format";
import { LIM_FUNCTIONS, staysBeyond, type LimitControl, type LimitState } from "./math";
import { limitTex } from "./Readouts";

type Step = GuidedStep<LimitState, LimitControl, keyof LimitState>;

const n = (x: number) => fmt(x).text;

/** Shared by every step: the hole function, overlays off. Each step overrides what it needs. */
const BASE = {
  fn: "hole",
  x: 0.5,
  eps: 0.5,
  showTable: false,
  showEpsDelta: false,
} as const satisfies LimitState;

/** "x = 0.999 and f(x) = 1.999" with the right = / ≈ for each number. */
function atX(s: LimitState) {
  const fx = LIM_FUNCTIONS[s.fn].f(s.x);
  return (
    <>
      x {rel(s.x)} {n(s.x)} and f(x) {rel(fx)} {n(fx)}
    </>
  );
}

export const steps: readonly Step[] = [
  {
    id: "meet-the-hole",
    title: "Zero over zero",
    body: (
      <p>
        Here is the recipe from the question as a function: <Formula tex="f(x) = \frac{x^2 - 1}{x - 1}" />. Put in x = 1 and
        you get 0/0, which has no value. Every other x works. The top factors as (x − 1)(x + 1), so f(x) = x + 1 whenever
        x ≠ 1. The graph is a straight line with one point missing.
      </p>
    ),
    instruction: "Drag x along the axis and watch the point (x, f(x)).",
    notice:
      "At x = 1 the graph has a hole: an open circle at (1, 2) with no point in it. f(1) does not exist, but the line clearly passes through the spot where it would be.",
    enter: [{ to: { ...BASE } }],
    controls: ["point"],
  },
  {
    id: "from-the-left",
    title: "Sneak up from the left",
    body: (
      <p>
        If f never gets to x = 1, can it still head somewhere? Slide x toward 1 from below: 0.9, then 0.99, then 0.999. x
        never reaches 1, but it gets as close as we like. Watch what f(x) does on the way.
      </p>
    ),
    instruction: "Watch x slide toward 1 from the left.",
    notice: (s) => (
      <span data-testid="notice-live">
        f(x) creeps up toward 2: x = 0.9 gives 1.9, 0.99 gives 1.99, and 0.999 gives 1.999. Right now {atX(s)}.
      </span>
    ),
    enter: [
      { to: { ...BASE, x: 0.5, showTable: true } },
      { to: { x: 0.999 }, durationMs: 3000 },
    ],
    controls: ["point"],
  },
  {
    id: "from-the-right",
    title: "And from the right",
    body: (
      <>
        <p>
          Now come from above: 1.1, 1.01, 1.001. When x closes in on 1 from both sides and f(x) closes in on the same
          number from both sides, that number is the <em>limit</em> of f at 1. We write it like this:
        </p>
        <Formula display tex={(c) => limitTex("hole", c)} />
      </>
    ),
    instruction: "Watch x slide toward 1 from the right.",
    notice: (s) => (
      <span data-testid="notice-live">
        From the right, 1.1 gives 2.1, 1.01 gives 2.01, and 1.001 gives 2.001. Both sides close in on 2, so the limit is 2,
        even though f(1) does not exist. Right now {atX(s)}.
      </span>
    ),
    enter: [
      { to: { ...BASE, x: 1.5, showTable: true } },
      { to: { x: 1.001 }, durationMs: 3000 },
    ],
    controls: ["point"],
  },
  {
    id: "predict-sign",
    title: "Guess first",
    body: (
      <>
        <p>
          Now a function with no hole at all. The sign function sgn x is −1 for every x &lt; 0, 0 at x = 0, and 1 for every
          x &gt; 0. It has a value at 0: sgn(0) = 0. So is its limit at 0 also 0?
        </p>
        <Predict options={["Yes, the limit is 0", "No, there is no limit", "The limit is 1"]} testId="predict-sign" />
      </>
    ),
    instruction: "Pick your guess, then go on to the next step.",
    notice:
      "Nothing moves in this step. The filled dot at (0, 0) is the value sgn(0). The open circles at (0, −1) and (0, 1) are heights the graph never reaches at 0.",
    enter: [{ to: { ...BASE, fn: "sign", x: -1 } }],
    controls: [],
  },
  {
    id: "jump",
    title: "Two sides, two answers",
    body: (
      <>
        <p>
          Approach 0 from each side separately. From the left, sgn x is −1 all the way in. From the right, it is 1. These
          are the <em>one-sided limits</em>. They disagree, so no single number is where the graph is heading: the limit
          does not exist. The value sgn(0) = 0 plays no part.
        </p>
        <Formula display tex={(c) => limitTex("sign", c)} />
      </>
    ),
    instruction: "Watch x approach 0 from the left, then press “From the right”.",
    notice: (s) => {
      const fx = LIM_FUNCTIONS[s.fn].f(s.x);
      return (
        <span data-testid="notice-live">
          Left of 0 every value is −1; right of 0 every value is 1. A limit needs both sides to agree, so there is none, even
          though sgn(0) = 0. Right now x {rel(s.x)} {n(s.x)} and sgn x = {n(fx)}.
        </span>
      );
    },
    enter: [
      { to: { ...BASE, fn: "sign", x: -1, showTable: true } },
      { to: { x: -0.001 }, durationMs: 2500 },
    ],
    controls: ["point", "approach"],
  },
  {
    id: "sin-x-over-x",
    title: "No algebra trick, still a limit",
    body: (
      <p>
        <Formula tex="\frac{\sin x}{x}" /> is 0/0 at x = 0, just like the first function, but nothing cancels this time.
        Does it still head to one number? Watch the graph from both sides. (Here x is measured in radians, as everywhere in
        calculus.)
      </p>
    ),
    instruction: "Watch x approach 0, then try the other side.",
    notice: (s) => (
      <span data-testid="notice-live">
        x = 0.1 gives about 0.9983, and x = 0.001 gives 0.9999998 to 7 decimal places: the limit is exactly 1, proved in
        Theory. Right now {atX(s)}.
      </span>
    ),
    enter: [
      { to: { ...BASE, fn: "sinc", x: 2, showTable: true } },
      { to: { x: 0.001 }, durationMs: 3000 },
    ],
    controls: ["point", "approach"],
  },
  {
    id: "far-out",
    title: "Far out",
    body: (
      <>
        <p>
          x can also run off to the right without end. Take <Formula tex="f(x) = \frac{2x^2 + x}{x^2 + 1}" />. When x is large,
          the squares outweigh everything else, so f(x) is close to 2x²/x² = 2. To say it exactly, pick a tolerance ε and shade
          the band from 2 − ε to 2 + ε. The limit is 2 because, however thin the band, the graph stays inside it for good
          beyond some x.
        </p>
        <Formula display tex={(c) => limitTex("far", c)} />
      </>
    ),
    instruction: "Watch x run out to 20, then drag it back. How soon is “beyond x” good enough?",
    notice: (s) => (
      <span data-testid="notice-live">
        The graph crosses 2 at x = 2, climbs to about 2.118 and sinks back toward 2. Entering the band is not enough: it has to
        stay. Right now x {rel(s.x)} {n(s.x)}, and beyond it the graph{" "}
        {staysBeyond(s.x, s.eps) ? "never leaves the band" : "is still outside the band somewhere"} <span className="whitespace-nowrap">(ε {rel(s.eps)} {n(s.eps)})</span>.
      </span>
    ),
    enter: [
      { to: { ...BASE, fn: "far", x: 0, eps: 0.05, showEpsDelta: true } },
      { to: { x: 20 }, durationMs: 4500 },
    ],
    controls: ["point"],
  },
  {
    id: "epsilon-delta",
    title: "What “closes in” means",
    body: (
      <p>
        Back to the question, with the same kind of band around 2. Think of a game: someone names a tolerance ε, and you
        answer with a window around 1, from 1 − δ to 1 + δ but leaving out 1 itself, that keeps the whole graph inside the
        band. If you have an answer to every ε, however small, the limit is 2. Here δ = ε always works, because |f(x) − 2| =
        |x − 1|.
      </p>
    ),
    instruction: "Make ε smaller with the slider, then drag x inside the window.",
    notice: (s) => (
      <span data-testid="notice-live">
        However small ε is, the window δ = ε keeps the graph inside the band, so the result closes in on exactly 2. Now ε{" "}
        {rel(s.eps)} {n(s.eps)}, so δ {rel(s.eps)} {n(s.eps)}.
      </span>
    ),
    enter: [
      { to: { ...BASE, x: 1.2, eps: 0.5, showEpsDelta: true } },
      { to: { eps: 0.25 }, durationMs: 1500 },
    ],
    controls: ["eps", "point"],
  },
];
