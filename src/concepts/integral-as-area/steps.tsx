import { Formula } from "@/components/Formula";
import type { GuidedStep } from "@/lib/concepts/types";
import { fmt, rel } from "@/lib/format";
import { INCREASE_N } from "./Controls";
import { exactIntegral, riemannSum, type IntegralControl, type IntegralState } from "./math";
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
    title: "The area under x²",
    body: (
      <p>
        The shaded region lies under <Formula tex="f(x) = x^2" />, above the x-axis, from x = 0 to x = 2. How big is it?
      </p>
    ),
    instruction: "Look at the shaded region.",
    notice: "Its top edge is curved, so no formula from geometry (rectangle, triangle, circle) gives this area directly.",
    enter: [{ to: { ...BASE } }],
    controls: [],
  },
  {
    id: "left-rectangles",
    title: "Four left rectangles",
    body: (
      <p>
        Cut [0, 2] into n = 4 pieces of width Δx = 0.5. Over each piece, stand a rectangle whose height is f at the piece&rsquo;s left
        end. Their total area is Σ f(xᵢ*)·Δx.
      </p>
    ),
    instruction: "Compare the rectangle tops with the curve.",
    notice: (s) => (
      <span data-testid="notice-live">
        {sumText(s)}, which is too small: f is increasing, so each left end is the lowest point of its piece.
      </span>
    ),
    enter: [{ to: { ...BASE, showRects: true } }],
    controls: [],
  },
  {
    id: "right-rectangles",
    title: "Four right rectangles",
    body: <p>Same pieces, but now each height is f at the right end.</p>,
    instruction: "Compare the rectangle tops with the curve again.",
    notice: (s) => (
      <span data-testid="notice-live">
        {sumText(s)}, which is too big. The true area is between 1.75 and 3.75.
      </span>
    ),
    enter: [{ to: { ...BASE, rule: "right", showRects: true } }],
    controls: [],
  },
  {
    id: "midpoint-rectangles",
    title: "Four midpoint rectangles",
    body: <p>Now each height is f at the middle of its piece. Part of each rectangle sticks out above the curve and part falls short.</p>,
    instruction: "Switch between left, right and midpoint.",
    notice: (s) => (
      <span data-testid="notice-live">
        Midpoint: sum = 2.625, already close. Right now ({s.rule === "mid" ? "midpoint" : s.rule}) {sumText(s)}.
      </span>
    ),
    enter: [{ to: { ...BASE, rule: "mid", showRects: true } }],
    controls: ["rule"],
  },
  {
    id: "more-rectangles",
    title: "More, thinner rectangles",
    body: <p>Double n again and again: 4, 8, 16, 32, 64. Each rectangle gets thinner and hugs the curve more closely.</p>,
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
    id: "the-integral",
    title: "That number is the integral",
    body: (
      <>
        <p>The number the sums approach as n → ∞ is the integral of f from a to b: the exact area.</p>
        <Formula display tex={limitDefinitionTex} />
      </>
    ),
    instruction: "Push n to 200 with any rule and compare the sum with 8/3.",
    notice: (s) => (
      <span data-testid="notice-live">
        For x² on [0, 2], the integral is 8/3 ≈ 2.667. With n = {s.n}, {sumText(s)}.
      </span>
    ),
    enter: [{ to: { ...BASE, rule: "mid", n: 64, showRects: true } }],
    controls: ["n", "rule"],
  },
  {
    id: "signed-area",
    title: "Signed area",
    body: (
      <p>
        Now <Formula tex="f(x) = x^2 - 1" /> on [0, 2]. Between 0 and 1 the curve is below the x-axis, so those rectangles hang down and
        count as negative.
      </p>
    ),
    instruction: "Change n and the rule, and watch the sum.",
    notice: (s) => (
      <span data-testid="notice-live">
        Area below the axis counts as negative: −2/3 on [0, 1] plus 4/3 on [1, 2] gives a total of 2/3 ≈ 0.6667. With n = {s.n},{" "}
        {sumText(s)}.
      </span>
    ),
    enter: [{ to: { ...BASE, fn: "squareMinusOne", rule: "mid", n: 16, showRects: true } }],
    controls: ["n", "rule"],
  },
];
