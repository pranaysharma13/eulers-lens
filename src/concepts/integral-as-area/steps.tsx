import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { fmt, rel } from "@/lib/format";
import { INCREASE_N } from "./Controls";
import { exactIntegral, gapOf, riemannSum, type IntegralControl, type IntegralState } from "./math";
import { limitDefinitionTex } from "./Readouts";

type Step = GuidedStep<IntegralState, IntegralControl, keyof IntegralState>;

const n = (x: number) => fmt(x).text;

/** Shared by every step: x² on [0, 2], four left rectangles, exact region shown. */
const BASE = {
  fn: "square",
  a: 0,
  b: 2,
  n: 4,
  rule: "left",
  showRects: false,
  showExact: true,
  showBox: true,
  showGap: false,
  slide: 1,
  showLevel: false,
} as const satisfies IntegralState;

/** "sum = 1.75" with the right = / ≈. */
function sumText(s: IntegralState) {
  const v = riemannSum(s.fn, s.a, s.b, s.n, s.rule);
  return (
    <>
      sum {rel(v)} {n(v)}
    </>
  );
}

export const steps: readonly Step[] = [
  {
    id: "curved-area",
    title: "A region with a curved top",
    body: (
      <>
        <p>
          Square every x from 0 to 2 and you get this curve, <Formula tex="f(x) = x^2" />, rising from 0 to 4. It fits in a
          box 2 wide and 4 tall, with area 8. The shaded region under the curve has a curved top, so no rectangle or
          triangle formula gives its area. What fraction of the box does it fill?
        </p>
        <Predict options={["One half", "One third", "One quarter"]} testId="predict-fraction" />
      </>
    ),
    instruction: "Pick your guess, then go on to the next step.",
    notice:
      "The box has area 2 × 4 = 8. The region clearly fills less than all of it, but the curved edge makes it hard to say how much less.",
    enter: [{ to: { ...BASE } }],
    controls: [],
  },
  {
    id: "left-rectangles",
    title: "Rectangles from below",
    body: (
      <p>
        Rectangles are easy to add up, so fill the region with them. Cut [0, 2] into n = 4 pieces of width Δx = 0.5. Over
        each piece, stand a rectangle as tall as the curve at the piece&rsquo;s left end. Their total area is Σ
        f(xᵢ*)·Δx, where xᵢ* is the point each height is measured at.
      </p>
    ),
    instruction: "Compare the rectangle tops with the curve.",
    notice: (s) => (
      <span data-testid="notice-live">
        {sumText(s)}, which is too small: x² rises, so each left end is the lowest point of its piece.
      </span>
    ),
    enter: [{ to: { ...BASE, showRects: true } }],
    controls: [],
  },
  {
    id: "right-rectangles",
    title: "Rectangles from above",
    body: (
      <p>
        Same four pieces, but now each height is the curve at the right end, the highest point of each piece. These
        rectangles cover the whole region and stick out above it, so their total is too big. Together the two sums pin the
        area between them.
      </p>
    ),
    instruction: "Compare the rectangle tops with the curve again.",
    notice: (s) => (
      <span data-testid="notice-live">
        {sumText(s)}, too big. So the area is between 1.75 and 3.75: less than 4, which is half the box. &ldquo;One
        half&rdquo; is already ruled out.
      </span>
    ),
    enter: [{ to: { ...BASE, rule: "right", showRects: true } }],
    controls: [],
  },
  {
    id: "gap",
    title: "The gap is one rectangle",
    body: (
      <p>
        How far apart are the two sums? Each strip has a small block between its low and its high rectangle. All four blocks are equally wide. So slide them
        sideways into the last strip: they stack up to one column, as tall as the curve&rsquo;s whole rise, 4. With more strips the column gets thinner, but
        never taller. Its area heads to 0, and the two sums have to meet.
      </p>
    ),
    instruction: "Slide the blocks together, then use more rectangles.",
    notice: (s) => {
      const g = gapOf(s);
      const size = `${rel(g.width) === "=" ? "" : "≈ "}${n(g.width)} wide`;
      return (
        <span data-testid="notice-live">
          {s.slide === 1 ? `The column is ${size} and 4 tall` : `Every block is ${size}, and together they are 4 tall`}. So right sum − left sum {rel(g.area)}{" "}
          {n(g.area)}.
        </span>
      );
    },
    enter: [
      { to: { ...BASE, showRects: true, showGap: true, slide: 0 }, durationMs: 0, holdMs: 900 },
      { to: { slide: 1 }, durationMs: 2200 },
    ],
    controls: ["slide", "n"],
  },
  {
    id: "midpoint-rectangles",
    title: "Split the difference",
    body: (
      <p>
        Now measure each height at the middle of its piece. Each rectangle sticks out above the curve on one side and falls
        short on the other, and the two mistakes nearly cancel.
      </p>
    ),
    instruction: "Switch between left, right and midpoint.",
    notice: (s) => (
      <span data-testid="notice-live">
        Midpoint: sum = 2.625, between the other two and already close. Right now ({s.rule === "mid" ? "midpoint" : s.rule}){" "}
        {sumText(s)}.
      </span>
    ),
    enter: [{ to: { ...BASE, rule: "mid", showRects: true } }],
    controls: ["rule"],
  },
  {
    id: "more-rectangles",
    title: "More, thinner rectangles",
    body: (
      <p>
        What if we use more pieces? Double n again and again: 4, 8, 16, 32, 64. Each rectangle gets thinner and hugs the
        curve more closely, so there is less overshoot and less gap.
      </p>
    ),
    instruction: "Watch n grow, then try the n slider and the three rules.",
    notice: (s) => {
      const v = riemannSum(s.fn, s.a, s.b, s.n, s.rule);
      const err = v - exactIntegral(s.fn, s.a, s.b);
      return (
        <span data-testid="notice-live">
          All three sums close in on one number, and the error shrinks. Now n = {s.n}, {sumText(s)}, error {rel(err)} {n(err)}.
        </span>
      );
    },
    enter: [
      { to: { ...BASE, rule: "mid", showRects: true }, durationMs: 0, holdMs: 500 },
      ...INCREASE_N.slice(1, 5),
    ],
    controls: ["n", "rule"],
  },
  {
    id: "signed-area",
    title: "Below the axis counts as negative",
    body: (
      <p>
        A quick detour. For <Formula tex="f(x) = x^2 - 1" /> on [0, 2], the curve dips below the x-axis between 0 and 1.
        There the heights f(xᵢ*) are negative, so those rectangles hang down and subtract from the sum.
      </p>
    ),
    instruction: "Change n and the rule, and watch the sum.",
    notice: (s) => (
      <span data-testid="notice-live">
        −2/3 on [0, 1] plus 4/3 on [1, 2] gives a total of 2/3 ≈ 0.6667, the <em>signed</em> area. With n = {s.n}, {sumText(s)}.
      </span>
    ),
    enter: [{ to: { ...BASE, fn: "squareMinusOne", rule: "mid", n: 16, showRects: true, showBox: false } }],
    controls: ["n", "rule"],
  },
  {
    id: "the-integral",
    title: "Exactly one third",
    body: (
      <>
        <p>
          Back to x². The number the sums close in on as n → ∞ is the <em>integral</em> of f from a to b, the exact area:
        </p>
        <Formula display tex={limitDefinitionTex} />
        <p>For x² on [0, 2] it is 8/3, and 8/3 out of the box&rsquo;s 8 is exactly one third.</p>
      </>
    ),
    instruction: "Push n to 200 with any rule and compare the sum with 8/3.",
    notice: (s) => (
      <span data-testid="notice-live">
        The integral is 8/3 ≈ 2.667, one third of the box. The four midpoint rectangles were only 1/24 ≈ 0.04167 short.
        With n = {s.n}, {sumText(s)}.
      </span>
    ),
    enter: [{ to: { ...BASE, rule: "mid", n: 64, showRects: true } }],
    controls: ["n", "rule"],
  },
];
