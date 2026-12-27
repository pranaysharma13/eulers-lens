import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { PAIRS, TAKE_BOXES, equation, filled, show, side, solve, verdict, weigh, type EqControl, type EqState } from "./math";

type Step = GuidedStep<EqState, EqControl, keyof EqState>;

/** The question's scale. Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<EqState>): EqState => ({ view: "scale", a: 3, b: 4, c: 0, d: 19, x: 5, trying: false, solved: false, share: 0, frame: "question", ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;

export const steps: readonly Step[] = [
  {
    id: "balance",
    title: "An equation is a balance",
    body: (
      <>
        <p>
          The boxes all weigh the same, but you don&rsquo;t know how much. Call the weight of one box x. Then the left pan holds 3 times x and 4 kg
          more. The scale is level, so both sides are equal:
        </p>
        <Formula display tex={(c) => `${c("area", "3x + 4")} = ${c("output", "19")}`} />
        <p>That is an <em>equation</em>. To solve it is to find the x that makes it true. You could try weights until the scale is level.</p>
      </>
    ),
    instruction: "Try a few weights for one box.",
    notice: (s) => live(s.trying ? `x = ${show(weigh(s).x)}: ${filled(s.a, s.b, weigh(s).x)}. ${verdict(s)}` : "The scale is level for the real weight of a box, and only for that one."),
    enter: [{ to: base({}) }],
    controls: ["x"],
  },
  {
    id: "take-away",
    title: "Take the same off both sides",
    body: (
      <p>
        Trying works, but you can do better. What spoils the view is the 4 kg weight next to the boxes. Take it off, and the left pan rises. Take 4 kg
        off the right pan as well, at the same moment, and the scale never moves. What is left is simpler and still true: 3 boxes weigh 15 kg, or 3x =
        15.
      </p>
    ),
    instruction: "Put the 4 kg back, then take them off again.",
    notice: (s) => live(`Now the scale says ${equation(s)}. The boxes haven’t changed, so x is still the same.`),
    enter: [{ to: base({}), durationMs: 0, holdMs: 900 }, { to: { b: 0, d: 15 }, durationMs: 1600 }],
    controls: ["take"],
  },
  {
    id: "share",
    title: "Share fairly",
    body: (
      <p>
        Three boxes weigh 15 kg. Split both pans into three equal groups: one box on the left goes with 5 kg on the right. Keep one group of each, and
        the scale is still level. So x = 5. You divided both sides by 3, and that is allowed for the same reason as before: you did the same thing to
        two equal amounts.
      </p>
    ),
    instruction: "Put the boxes back and share them out again.",
    notice: (s) => live(s.a === 1 ? "One box weighs 5 kg. Check it: 3 × 5 + 4 = 19." : `${equation(s)}: three boxes, and three times 5 kg.`),
    enter: [
      { to: base({ b: 0, d: 15 }), durationMs: 0, holdMs: 700 },
      { to: { share: 1 }, durationMs: 1200, holdMs: 900 },
      { to: { a: 1, d: 5, share: 0 }, durationMs: 0 },
    ],
    controls: ["share"],
  },
  {
    id: "predict",
    title: "Guess first: boxes on both sides",
    body: (
      <>
        <p>
          Here is a harder one. Five boxes and 2 kg balance two boxes and 14 kg. You may take weights off both pans. But the boxes? You don&rsquo;t know
          what a box weighs. If you take two boxes off each side, does the scale stay level?
        </p>
        <Predict options={["Yes, always", "Only if a box is light", "You can’t know"]} testId="predict-boxes" />
      </>
    ),
    instruction: "Pick an answer, then go on to see it happen.",
    notice: "The boxes are identical. Whatever one weighs, they all weigh that much.",
    enter: [{ to: base({ a: 5, b: 2, c: 2, d: 14, x: 4 }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "take-boxes",
    title: "The unknown can go too",
    body: (
      <>
        <p>
          Yes, always. Two boxes weigh the same on the left as on the right, however heavy they are. You don&rsquo;t need to know a number to take it off
          both sides. Now the boxes are together, and the rest goes as before:
        </p>
        <Formula display tex="\begin{aligned} 5x + 2 &= 2x + 14 \\ 3x + 2 &= 14 \\ 3x &= 12 \\ x &= 4 \end{aligned}" />
      </>
    ),
    instruction: "Watch it again, and follow the formula line by line.",
    notice: (s) => live(`Now the scale says ${equation(s)}. ${s.a === 1 ? "Check it: 5 × 4 + 2 = 22, and 2 × 4 + 14 = 22." : "It is still level."}`),
    enter: [{ to: base({ a: 5, b: 2, c: 2, d: 14, x: 4 }), durationMs: 0 }, ...TAKE_BOXES],
    controls: ["replay"],
  },
  {
    id: "balloon",
    title: "A minus pulls up",
    body: (
      <p>
        What would 2x − 3 = 9 look like? A weight pushes the pan down. A negative number does the opposite, so draw it as a balloon that pulls up with 3
        kg. How do you get rid of it? Put 3 kg on both pans. On the left they cancel the balloon, and on the right 9 becomes 12. The scale stays level all
        the way. Two boxes weigh 12 kg, so x = 6.
      </p>
    ),
    instruction: "Get rid of the balloon, then share.",
    notice: (s) => live(`Now the scale says ${equation(s)}. ${s.a === 1 ? "Check it: 2 × 6 − 3 = 9." : s.b < 0 ? `The balloon makes the left pan ${-s.b} kg lighter than two boxes.` : "The balloon is gone, and the scale is still level."}`),
    enter: [{ to: base({ a: 2, b: -3, c: 0, d: 9, x: 6 }), durationMs: 0 }],
    controls: ["balloon"],
  },
  {
    id: "two-lines",
    title: "The same thing as two lines",
    body: (
      <p>
        Go back to trying weights. For every x, draw a point at the height of what the left pan weighs. The points make a line, y = 3x + 4. The right pan
        weighs 19 whatever x is, so its line is flat. Below 5 the left side is too light, and above 5 it is too heavy. Where the lines cross, both pans
        weigh the same. That crossing <em>is</em> the solution.
      </p>
    ),
    instruction: "Move x and compare the two heights.",
    notice: (s) => live(`x = ${show(weigh(s).x)}: the left side is ${show(weigh(s).left)}, the right side is ${show(weigh(s).right)}. ${verdict(s)}`),
    enter: [
      { to: base({ view: "lines", x: 0, trying: true }), durationMs: 0, holdMs: 500 },
      { to: { x: 7 }, durationMs: 2600, holdMs: 500 },
      { to: { x: 5 }, durationMs: 1200 },
    ],
    controls: ["x"],
  },
  {
    id: "none-or-all",
    title: "No answer, or every number",
    body: (
      <>
        <p>
          Must there be a crossing? Take 2x + 3 = 2x + 5. Both lines climb by 2 at each step, so the right one stays 2 higher forever. They are
          parallel, and <em>no</em> number solves the equation.
        </p>
        <p>
          Now 2(x + 1) = 2x + 2. Two times &ldquo;a box and 1 kg&rdquo; is two boxes and 2 kg, so the left side is 2x + 2 as well. Both sides are the
          same line, and <em>every</em> number is a solution.
        </p>
      </>
    ),
    instruction: "Switch between the two equations, and move x.",
    notice: (s) => live(`x = ${show(weigh(s).x)}: ${side(s.a, s.b)} is ${show(weigh(s).left)}, and ${side(s.c, s.d)} is ${show(weigh(s).right)}. ${solve(s).kind === "every" ? "They agree for every x." : "The gap is 2 for every x."}`),
    enter: [{ to: base({ view: "lines", ...PAIRS.apart, x: -2, trying: true, frame: "pair" }), durationMs: 0, holdMs: 500 }, { to: { x: 1 }, durationMs: 2400 }],
    controls: ["pair", "x"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        Three boxes and 4 kg balance 19 kg. Take 4 kg off both pans, then share what is left between the three boxes: one box weighs{" "}
        <strong>5 kg</strong>. You never had to guess. Each move kept the scale level, so the last line, x = 5, is true for the same x as the first one.
        And you can always check an answer by putting it back in.
      </p>
    ),
    instruction: "Try 4.5 and 5.5 as well. Only one weight keeps the scale level.",
    notice: (s) => live(`x = ${show(weigh(s).x)}: ${filled(s.a, s.b, weigh(s).x)}. ${verdict(s)}`),
    enter: [{ to: base({ trying: true }), durationMs: 0 }],
    controls: ["x"],
  },
];
