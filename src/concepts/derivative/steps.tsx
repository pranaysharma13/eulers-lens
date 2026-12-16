import { Formula } from "@/components/Formula";
import type { GuidedStep } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { FUNCTIONS, secantSlope, type DerivControl, type DerivKey, type DerivState } from "./math";

type Step = GuidedStep<DerivState, DerivControl, DerivKey>;

const n = (x: number) => fmt(x).text;
const eq = (x: number) => (fmt(x).approx ? "≈" : "=");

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
    title: "Meet the curve",
    body: (
      <p>
        This is the graph of <Formula tex="f(x) = x^2" />. The point P sits on the curve at x = a, so P = (a, f(a)).
      </p>
    ),
    instruction: "Drag P along the curve.",
    notice: "The curve is flat near x = 0 and gets steeper the farther P moves from it. Steepness changes from point to point.",
    enter: [{ to: { ...BASE } }],
    controls: ["point"],
  },
  {
    id: "two-points",
    title: "Slope needs two points",
    body: (
      <p>
        A slope compares two points. Q sits a horizontal distance h from P, at x = a + h. The secant line goes through
        both, and its slope is rise over run.
      </p>
    ),
    instruction: "Look at the triangle under the secant line, then drag P.",
    notice: (s) => {
      const { f } = FUNCTIONS[s.fn];
      const m = secantSlope(s.fn, s.a, s.h);
      const fah = f(s.a + s.h);
      const fa = f(s.a);
      const rounded = [fah, fa, s.h, m].some((x) => fmt(x).approx);
      return (
        <span data-testid="notice-live">
          slope = Δy / Δx = (f(a + h) − f(a)) / h = ({n(fah)} − {n(fa)}) / {n(s.h)} {rounded ? "≈" : "="} {n(m)}
        </span>
      );
    },
    enter: [{ to: { ...BASE, showSecant: true, showTriangle: true } }],
    controls: ["point"],
  },
  {
    id: "shrink-h",
    title: "Shrink h",
    body: <p>Move Q closer to P by making h smaller. The secant line pivots around P.</p>,
    instruction: "Watch Q slide toward P, then move the h slider yourself.",
    notice: (s) => {
      const m = secantSlope(s.fn, s.a, s.h);
      return (
        <span data-testid="notice-live">
          The secant&rsquo;s slope changes as h changes: 4 at h = 2, and 2.5 at h = 0.5. Right now it is {eq(m)}{" "}
          {n(m)}.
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
    id: "tiny-h",
    title: "Make h tiny",
    body: (
      <p>
        We can&rsquo;t set h = 0: then Q would be P, and the slope would be 0/0, which is undefined. Instead, we ask what
        the slope gets closer to as h gets closer to 0.
      </p>
    ),
    instruction: "Watch h shrink toward 0 (it stops at 0.001).",
    notice: (s) => {
      const m = secantSlope(s.fn, s.a, s.h);
      return (
        <span data-testid="notice-live">
          The secant slope settles near 2 (it is {eq(m)} {n(m)} now). The secant is turning into the line that just
          touches the curve at P: the tangent line.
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
        <p>The number the secant slope approaches as h → 0 is the derivative f′(a): the slope of the tangent line at P.</p>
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
          For x², f′(a) = 2a. Here a {eq(s.a)} {n(s.a)}, so 2a {eq(2 * s.a)} {n(2 * s.a)}, and the tangent slope is f′(a) {eq(d)} {n(d)}.
        </span>
      );
    },
    enter: [{ to: { ...BASE, h: 0.001, showSecant: true, showTangent: true } }],
    controls: ["point"],
  },
  {
    id: "flat-points",
    title: "Where the curve is flat",
    body: <p>Now only the tangent line is shown. Its slope is f′(a), and it changes as P moves.</p>,
    instruction: "Drag P to a = 0, where the curve is flat.",
    notice: (s) => {
      const d = FUNCTIONS[s.fn].df(s.a);
      return (
        <span data-testid="notice-live">
          Where the curve is flat, the tangent is horizontal, so f′ = 0: at a = 0, f′(0) = 2 · 0 = 0. Right now a {eq(s.a)} {n(s.a)} and f′(a) {eq(d)}{" "}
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
        Every position of P gives one slope f′(a). Plot all of them and you get a new graph: the derivative f′(x), traced
        in the lower panel.
      </p>
    ),
    instruction: "Watch f′ get traced, then pick another function and drag P.",
    notice: (s) => {
      const spec = FUNCTIONS[s.fn];
      return (
        <span data-testid="notice-live">
          The derivative is itself a function. For f(x) = {spec.label}, it is <Formula tex={`f'(x) = ${spec.dtex}`} />
          {s.fn === "exp" ? ": eˣ is its own derivative." : "."}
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
