import { Formula } from "@/components/Formula";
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
    title: "The area so far: A(x)",
    body: (
      <p>
        Fix a start a = 0. For each x, let A(x) be the area under <Formula tex="f(t) = t^2" /> from 0 up to x:{" "}
        <Formula tex="A(x) = \int_0^x f(t)\,dt" />. The lower panel plots the point (x, A(x)).
      </p>
    ),
    instruction: "Drag the point on the curve to x = 1.",
    notice: (s) => (
      <span data-testid="notice-live">
        A(1) = 1/3 ≈ 0.3333: the area under x² from 0 to 1. Right now {xAndA(s)}.
      </span>
    ),
    enter: [{ to: { ...BASE } }],
    controls: ["x"],
  },
  {
    id: "trace-a",
    title: "A is a new function",
    body: <p>Move x from 0 to 2 and record every point (x, A(x)) in the lower panel.</p>,
    instruction: "Watch A get traced, then drag x yourself.",
    notice: (s) => (
      <span data-testid="notice-live">
        A is a new function of x. Here <Formula tex="A(x) = \frac{x^3}{3}" />, which is 0 at x = 0 and 8/3 ≈ 2.667 at x = 2. Right
        now {xAndA(s)}.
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
    id: "thin-strip",
    title: "A thin strip",
    body: (
      <p>
        Push x a little further, to x + Δx. The area grows by a thin strip ΔA. The strip is almost a rectangle of height f(x) and width
        Δx.
      </p>
    ),
    instruction: "Compare the dark strip with the dashed rectangle, then drag x.",
    notice: (s) => {
      const dA = deltaA(s.fn, s.a, s.x, s.dx);
      const fx = FTC_FUNCTIONS[s.fn].f(s.x);
      return (
        <span data-testid="notice-live">
          Adding Δx adds about f(x)·Δx of area, so ΔA/Δx ≈ f(x). Now ΔA {rel(dA)} {n(dA)} and f(x)·Δx {rel(fx * s.dx)}{" "}
          {n(fx * s.dx)}.
        </span>
      );
    },
    enter: [{ to: { ...BASE, showStrip: true } }],
    controls: ["x", "dx"],
  },
  {
    id: "shrink-dx",
    title: "Shrink Δx",
    body: (
      <>
        <p>As Δx shrinks, the strip becomes more and more like a rectangle, and ΔA/Δx becomes the slope of A at x.</p>
        <Formula display tex={part1Tex} />
      </>
    ),
    instruction: "Watch Δx shrink toward 0.001, then drag x.",
    notice: (s) => {
      const ratio = deltaA(s.fn, s.a, s.x, s.dx) / s.dx;
      const fx = FTC_FUNCTIONS[s.fn].f(s.x);
      return (
        <span data-testid="notice-live">
          ΔA/Δx → f(x), so A′(x) = f(x): the tangent to A has slope f(x). Now ΔA/Δx {rel(ratio)} {n(ratio)} and f(x) {rel(fx)} {n(fx)}.
        </span>
      );
    },
    enter: [
      { to: { ...BASE, showStrip: true, showTangent: true } },
      { to: { dx: 0.001 }, durationMs: 3000 },
    ],
    controls: ["x", "dx"],
  },
  {
    id: "negative-f",
    title: "When f is negative",
    body: (
      <p>
        Now <Formula tex="f(x) = x^2 - 1" />, which is below the x-axis for 0 &lt; x &lt; 1. Area below the axis counts as negative.
      </p>
    ),
    instruction: "Watch x sweep from 0 to 2 and follow the tangent on A.",
    notice: (s) => {
      const fx = FTC_FUNCTIONS[s.fn].f(s.x);
      return (
        <span data-testid="notice-live">
          Where f &lt; 0, A decreases and its slope is negative; A is lowest at x = 1, where f = 0. Now {xAndA(s)}, slope f(x){" "}
          {rel(fx)} {n(fx)}.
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
    title: "Part 2: areas from antiderivatives",
    body: (
      <>
        <p>
          Any F with F′ = f differs from A by a constant, so the constant cancels in F(b) − F(a). With F(x) = x³/3:{" "}
          <Formula tex="\int_0^2 x^2\,dx = F(2) - F(0) = \frac{8}{3} - 0 = \frac{8}{3}" />.
        </p>
        <Formula display tex={part2Tex} />
      </>
    ),
    instruction: "Drag a and x and compare A(x) with F(x) − F(a).",
    notice: (s) => (
      <span data-testid="notice-live">
        F(x) = x³/3 + C works for any constant C, since C cancels. This is why antiderivatives compute areas. Right now a {rel(s.a)}{" "}
        {n(s.a)}, {xAndA(s)}.
      </span>
    ),
    enter: [{ to: { ...BASE, x: 2 } }],
    controls: ["x", "a"],
  },
];
