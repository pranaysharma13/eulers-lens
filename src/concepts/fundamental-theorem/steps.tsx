import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { fmt, rel } from "@/lib/format";
import { FTC_FUNCTIONS, accum, deltaA, type FtcControl, type FtcKey, type FtcState } from "./math";
import { part1Tex, part2Tex } from "./Readouts";

type Step = GuidedStep<FtcState, FtcControl, FtcKey>;

const n = (x: number) => fmt(x).text;

/** Shared by every step: f = x², a = 0, overlays off. Each step overrides what it needs. */
const BASE = {
  fn: "square",
  a: 0,
  x: 1,
  dx: 0.5,
  showStrip: false,
  showTangent: false,
  showTrace: false,
  showStack: false,
  C: 0,
} as const satisfies Pick<FtcState, FtcKey>;

/** "x = 1 and A(x) ≈ 0.3333" with the right = / ≈ for each number. */
function xAndA(s: FtcState) {
  const A = accum(s.fn, s.a, s.x);
  return (
    <>
      x {rel(s.x)} {n(s.x)} and A(x) {rel(A)} {n(A)}
    </>
  );
}

export const steps: readonly Step[] = [
  {
    id: "area-so-far",
    title: "The area so far",
    body: (
      <p>
        Picture a vertical line that starts at 0 and slides right, sweeping up the area under <Formula tex="f(t) = t^2" />{" "}
        as it goes. When the line is at x, call the area swept so far A(x):{" "}
        <Formula tex="A(x) = \int_0^x f(t)\,dt" />. The lower panel plots the point (x, A(x)).
      </p>
    ),
    instruction: "Drag the point on the curve and watch A(x) change.",
    notice: (s) => (
      <span data-testid="notice-live">
        A(1) = 1/3 ≈ 0.3333: the area under t² from 0 to 1. Right now {xAndA(s)}.
      </span>
    ),
    enter: [{ to: { ...BASE } }],
    controls: ["x"],
  },
  {
    id: "trace-a",
    title: "A is a new function",
    body: (
      <p>
        Every position of the line gives one area, so A is a function of x in its own right. Sweep x from 0 to 2 and record
        every point (x, A(x)) in the lower panel. Notice how A rises slowly at first and faster later.
      </p>
    ),
    instruction: "Watch A get traced, then drag x yourself.",
    notice: (s) => (
      <span data-testid="notice-live">
        Here <Formula tex="A(x) = \frac{x^3}{3}" />, which is 0 at x = 0 and 8/3 ≈ 2.667 at x = 2. Right now {xAndA(s)}.
      </span>
    ),
    // First keyframe is complete with the trace off; the trace turns on at x = 0, then sweeps.
    enter: [
      { to: { ...BASE, x: 0 } },
      { to: { showTrace: true }, durationMs: 0 },
      { to: { x: 2 }, durationMs: 4000 },
    ],
    controls: ["x", "trace"],
  },
  {
    id: "predict-rate",
    title: "Guess first",
    body: (
      <>
        <p>
          Now the question. The line is at x = 1.5, and the area so far is A(1.5) = 1.125. How fast is the area growing at
          this moment, in square units per unit of x?
        </p>
        <Predict
          options={["1.125, the area so far", "2.25, the curve’s height", "3, the curve’s slope"]}
          testId="predict-rate"
        />
      </>
    ),
    instruction: "Pick your guess, then go on to the next step.",
    notice:
      "Nothing moves in this step. At x = 1.5 the curve’s height is 1.5² = 2.25 and its slope is 2 · 1.5 = 3. Only one of the three numbers is the growth rate.",
    enter: [{ to: { ...BASE, x: 1.5 } }],
    controls: [],
  },
  {
    id: "thin-strip",
    title: "A thin strip",
    body: (
      <p>
        Push the line a little further, from x to x + Δx. The area grows by a thin strip ΔA. The strip is almost a
        rectangle of height f(x) and width Δx, so ΔA ≈ f(x)·Δx, and the growth per unit of x, ΔA/Δx, is about f(x).
      </p>
    ),
    instruction: "Compare the dark strip with the dashed rectangle, then drag x.",
    notice: (s) => {
      const dA = deltaA(s.fn, s.a, s.x, s.dx);
      const fx = FTC_FUNCTIONS[s.fn].f(s.x);
      return (
        <span data-testid="notice-live">
          Now ΔA {rel(dA)} {n(dA)} and f(x)·Δx {rel(fx * s.dx)} {n(fx * s.dx)}: close, but the strip&rsquo;s curved top
          makes them differ.
        </span>
      );
    },
    enter: [{ to: { ...BASE, x: 1.5, showStrip: true } }],
    controls: ["x", "dx"],
  },
  {
    id: "shrink-dx",
    title: "The area grows at the curve’s height",
    body: (
      <>
        <p>
          As Δx shrinks, the strip becomes more and more like a rectangle, and ΔA/Δx closes in on f(x). The limit of ΔA/Δx
          is the slope of A at x, its derivative. So the area grows at exactly the curve&rsquo;s height:
        </p>
        <Formula display tex={part1Tex} />
      </>
    ),
    instruction: "Watch Δx shrink toward 0.001, then drag x.",
    notice: (s) => {
      const ratio = deltaA(s.fn, s.a, s.x, s.dx) / s.dx;
      const fx = FTC_FUNCTIONS[s.fn].f(s.x);
      return (
        <span data-testid="notice-live">
          At x = 1.5 the area grows at exactly f(1.5) = 2.25, the height, not the slope 3. Now ΔA/Δx {rel(ratio)} {n(ratio)}{" "}
          and f(x) {rel(fx)} {n(fx)}.
        </span>
      );
    },
    enter: [
      { to: { ...BASE, x: 1.5, showStrip: true, showTangent: true } },
      { to: { dx: 0.001 }, durationMs: 3000 },
    ],
    controls: ["x", "dx"],
  },
  {
    id: "negative-f",
    title: "When f is negative",
    body: (
      <p>
        Now <Formula tex="f(x) = x^2 - 1" />, which is below the x-axis for 0 &lt; x &lt; 1. Area below the axis counts as
        negative, so while f &lt; 0 the swept area shrinks. The rule A′(x) = f(x) still holds, sign and all.
      </p>
    ),
    instruction: "Watch x sweep from 0 to 2 and follow the tangent on A.",
    notice: (s) => {
      const fx = FTC_FUNCTIONS[s.fn].f(s.x);
      return (
        <span data-testid="notice-live">
          Where f &lt; 0, A decreases; A is lowest at x = 1, where f = 0. Now {xAndA(s)}, slope f(x) {rel(fx)} {n(fx)}.
        </span>
      );
    },
    enter: [
      { to: { ...BASE, fn: "squareMinusOne", x: 0, showTangent: true } },
      { to: { showTrace: true }, durationMs: 0 },
      { to: { x: 2 }, durationMs: 4000 },
    ],
    controls: ["x"],
  },
  {
    id: "part-two",
    title: "Areas from a single subtraction",
    body: (
      <>
        <p>
          The payoff. Any F with F′ = f (an <em>antiderivative</em>) differs from A by a constant, and the constant cancels
          in F(b) − F(a). With F(x) = x³/3 the area under x² from 0 to 2 is{" "}
          <Formula tex="F(2) - F(0) = \frac{8}{3}" />: the integral page&rsquo;s answer, with no rectangles at all.
        </p>
        <Formula display tex={part2Tex} />
      </>
    ),
    instruction: "Drag a and x and compare A(x) with F(x) − F(a).",
    notice: (s) => (
      <span data-testid="notice-live">
        F(x) = x³/3 + C works for any constant C, since C cancels. Right now a {rel(s.a)} {n(s.a)}, {xAndA(s)}.
      </span>
    ),
    enter: [{ to: { ...BASE, x: 2 } }],
    controls: ["x", "a"],
  },
];
