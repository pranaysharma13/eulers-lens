import Link from "next/link";
import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { fmt, rel } from "@/lib/format";
import { FUNCTIONS, secantSlope, type DerivControl, type DerivKey, type DerivState } from "./math";

type Step = GuidedStep<DerivState, DerivControl, DerivKey>;

const n = (x: number) => fmt(x).text;

/** Shared by every step: x² with all overlays off. Each step overrides what it needs. */
const BASE = {
  fn: "square",
  a: 1,
  h: 2,
  showSecant: false,
  showTangent: false,
  showTriangle: false,
  showTrace: false,
} as const satisfies Pick<DerivState, DerivKey>;

export const steps: readonly Step[] = [
  {
    id: "meet-the-curve",
    title: "The ball's trip as a graph",
    body: (
      <p>
        For x ≥ 0, read this graph as the ball from the question. The x-axis is time in seconds, and{" "}
        <Formula tex="f(x) = x^2" /> is how many meters the ball has rolled by then. P marks one moment, x = a, at
        height f(a). Where the curve is steep, the ball covers a lot of ground each second.
      </p>
    ),
    instruction: "Drag P along the curve.",
    notice:
      "Near x = 0 the curve is almost flat; farther from 0 it gets steeper. Steepness depends on the point, so we need a way to measure it at one point.",
    enter: [{ to: { ...BASE } }],
    controls: ["point"],
  },
  {
    id: "two-points",
    title: "Speed needs two moments",
    body: (
      <p>
        Speed is distance divided by time, and that takes two moments. Q is a second point, a time h after P, at x = a +
        h. The secant line joins P and Q. Its slope, rise over run, is the ball&rsquo;s average speed between the two
        moments.
      </p>
    ),
    instruction: "Look at the triangle under the secant line, then drag P.",
    notice: (s) => {
      const { f } = FUNCTIONS[s.fn];
      const m = secantSlope(s.fn, s.a, s.h);
      const fah = f(s.a + s.h);
      const fa = f(s.a);
      return (
        <span data-testid="notice-live">
          slope = Δy / Δx = (f(a + h) − f(a)) / h = ({n(fah)} − {n(fa)}) / {n(s.h)} {rel(fah, fa, s.h, m)} {n(m)}
        </span>
      );
    },
    enter: [{ to: { ...BASE, showSecant: true, showTriangle: true } }],
    controls: ["point"],
  },
  {
    id: "shrink-h",
    title: "Shrink the gap",
    body: (
      <p>
        What happens to the average speed if we measure over a shorter stretch of time? Watch Q slide toward P as h
        shrinks from 2 to 0.5. The secant line pivots around P and gets less steep.
      </p>
    ),
    instruction: "Watch Q slide toward P, then move the h slider yourself.",
    notice: (s) => {
      const m = secantSlope(s.fn, s.a, s.h);
      return (
        <span data-testid="notice-live">
          The slope was 4 at h = 2 and 2.5 at h = 0.5. Right now h {rel(s.h)} {n(s.h)} and the slope {rel(m)} {n(m)}.
        </span>
      );
    },
    enter: [
      { to: { ...BASE, showSecant: true, showTriangle: true } },
      { to: { h: 0.5 }, durationMs: 2500 },
    ],
    controls: ["h"],
  },
  {
    id: "predict",
    title: "Guess first",
    body: (
      <>
        <p>
          We can&rsquo;t simply set h = 0. Q would land on P, and the slope would be 0/0, which has no value. But we can
          make h as small as we like. As h gets closer and closer to 0, what will the secant&rsquo;s slope do?
        </p>
        <Predict
          options={["Keep falling toward 0", "Settle on one number", "Grow without limit"]}
          testId="predict-h"
        />
      </>
    ),
    instruction: "Pick your guess, then go on to the next step.",
    notice: (s) => {
      const m = secantSlope(s.fn, s.a, s.h);
      return (
        <span data-testid="notice-live">
          Nothing moves in this step. So far the slope went from 4 to 2.5 as h went from 2 to 0.5. Right now the slope{" "}
          {rel(m)} {n(m)}.
        </span>
      );
    },
    enter: [{ to: { ...BASE, h: 0.5, showSecant: true, showTriangle: true } }],
    controls: [],
  },
  {
    id: "tiny-h",
    title: "Make h tiny",
    body: (
      <p>
        Watch h shrink all the way to 0.001. The slope does not fall to 0. It settles on 2, and the secant turns into
        the line that just touches the curve at P: the tangent line. So at exactly 1 second, the ball is moving at 2
        meters per second.
      </p>
    ),
    instruction: "Watch h shrink toward 0 (it stops at 0.001), then try the slider.",
    notice: (s) => {
      const m = secantSlope(s.fn, s.a, s.h);
      return (
        <span data-testid="notice-live">
          Each slope was 2 + h: 4, then 2.5, then 2.001. As h heads to 0, the slope heads to 2.
          Right now the slope {rel(m)} {n(m)}.
        </span>
      );
    },
    enter: [
      { to: { ...BASE, h: 0.5, showSecant: true, showTriangle: true } },
      { to: { h: 0.001 }, durationMs: 3000 },
    ],
    controls: ["h"],
  },
  {
    id: "the-derivative",
    title: "That number is the derivative",
    body: (
      <>
        <p>
          The number the secant slope approaches as h → 0 is the derivative of f at a, written f′(a). It is the slope
          of the tangent line at P: how fast f is changing at that one point.
        </p>
        <Formula
          display
          tex={(c) => `${c("slope", "f'(a)")} = \\lim_{h\\to 0}\\frac{${c("output", "f(a+h)-f(a)")}}{${c("input", "h")}}`}
        />
      </>
    ),
    instruction: "Drag P and compare f′(a) with 2a.",
    notice: (s) => {
      const d = FUNCTIONS[s.fn].df(s.a);
      return (
        <span data-testid="notice-live">
          For x², f′(a) = 2a. Here a {rel(s.a)} {n(s.a)}, so 2a {rel(2 * s.a)} {n(2 * s.a)}, and the tangent slope is f′(a) {rel(d)} {n(d)}.
        </span>
      );
    },
    enter: [{ to: { ...BASE, h: 0.001, showSecant: true, showTangent: true } }],
    controls: ["point"],
  },
  {
    id: "flat-points",
    title: "Where the curve is flat",
    body: (
      <p>
        Now only the tangent line is shown. Before you drag, predict: at the bottom of the curve, where it stops falling
        and starts rising, how steep is the tangent?
      </p>
    ),
    instruction: "Drag P to a = 0, where the curve is flat.",
    notice: (s) => {
      const d = FUNCTIONS[s.fn].df(s.a);
      return (
        <span data-testid="notice-live">
          Where the curve is flat, the tangent is horizontal, so f′ = 0: at a = 0, f′(0) = 2 · 0 = 0. Right now a {rel(s.a)} {n(s.a)} and f′(a) {rel(d)}{" "}
          {n(d)}.
        </span>
      );
    },
    enter: [{ to: { ...BASE, a: 1.5, h: 0.001, showTangent: true } }],
    controls: ["point"],
  },
  {
    id: "derivative-is-a-function",
    title: "The derivative is a function",
    body: (
      <p>
        Every position of P gives one slope f′(a). Plot them all and you get a new graph, the derivative f′(x), traced
        in the lower panel. For x² it is the line 2x. Back to the ball: at time x its speed is 2x meters per second, so
        at 1 second it is 2. One function in the list, eˣ, is its own derivative. The page{" "}
        <Link href="/concepts/derivatives-exp-log-sin" className="underline underline-offset-4">
          Slopes of eˣ, ln x and sin x
        </Link>{" "}
        shows why.
      </p>
    ),
    instruction: "Watch f′ get traced, then pick f(x) = eˣ and drag P.",
    notice: (s) => {
      const spec = FUNCTIONS[s.fn];
      return (
        <span data-testid="notice-live">
          The derivative is itself a function. For f(x) = {spec.label}, it is <Formula tex={`f'(x) = ${spec.dtex}`} />
          {s.fn === "exp"
            ? ": eˣ is its own derivative. At every point its slope equals its height."
            : ". Now try eˣ and compare the two panels."}
        </span>
      );
    },
    // First keyframe is complete with the trace off, so nothing from the previous step
    // flashes; the trace then turns on instantly (reset at a = −1.5) before the sweep.
    enter: [
      { to: { ...BASE, a: -1.5, h: 0.001, showTangent: true } },
      { to: { showTrace: true }, durationMs: 0 },
      { to: { a: 1.5 }, durationMs: 4000 },
    ],
    controls: ["point", "function", "trace"],
  },
];
