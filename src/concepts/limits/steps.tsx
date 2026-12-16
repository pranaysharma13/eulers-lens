import { Formula } from "@/components/Formula";
import type { GuidedStep } from "@/lib/concepts/types";
import { fmt, rel } from "@/lib/format";
import { LIM_FUNCTIONS, type LimitControl, type LimitState } from "./math";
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

/** "at x = 0.999, f(x) = 1.999" with the right = / ≈ for each number. */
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
    title: "A function with a hole",
    body: (
      <p>
        This is <Formula tex="f(x) = \frac{x^2 - 1}{x - 1}" />. Plug in x = 1 and you get 0/0, which is undefined. Everywhere else the
        top factors as (x − 1)(x + 1), so f(x) = x + 1.
      </p>
    ),
    instruction: "Drag x along the axis and watch the point (x, f(x)).",
    notice: "f(1) is 0/0, undefined, so the graph has a hole at (1, 2): an open circle with no point in it.",
    enter: [{ to: { ...BASE } }],
    controls: ["point"],
  },
  {
    id: "from-the-left",
    title: "Approach from the left",
    body: <p>Move x toward 1 from below: 0.5, 0.9, 0.99, 0.999… x never reaches 1.</p>,
    instruction: "Watch x slide toward 1 from the left, and read the table.",
    notice: (s) => <span data-testid="notice-live">f(x) gets close to 2. Right now {atX(s)}.</span>,
    enter: [
      { to: { ...BASE, x: 0.5, showTable: true } },
      { to: { x: 0.999 }, durationMs: 3000 },
    ],
    controls: ["point", "table"],
  },
  {
    id: "from-the-right",
    title: "Approach from the right",
    body: (
      <>
        <p>Now come from above: 1.5, 1.1, 1.01, 1.001… When both sides head to the same value, that value is the limit.</p>
        <Formula display tex={(c) => limitTex("hole", c)} />
      </>
    ),
    instruction: "Watch x slide toward 1 from the right.",
    notice: (s) => (
      <span data-testid="notice-live">
        f(x) is also close to 2 ({atX(s)}). Both sides agree, so the limit is 2, even though f(1) doesn&rsquo;t exist.
      </span>
    ),
    enter: [
      { to: { ...BASE, x: 1.5, showTable: true } },
      { to: { x: 1.001 }, durationMs: 3000 },
    ],
    controls: ["point", "table"],
  },
  {
    id: "epsilon-delta",
    title: "What “close” means: ε and δ",
    body: (
      <p>
        Pick a tolerance ε: the band from 2 − ε to 2 + ε. The limit is 2 because some window 1 − δ &lt; x &lt; 1 + δ (x ≠ 1) keeps
        the graph inside the band. Here δ = ε works exactly, since |f(x) − 2| = |x − 1|.
      </p>
    ),
    instruction: "Make ε smaller with the slider, then drag x inside the window.",
    notice: (s) => (
      <span data-testid="notice-live">
        However small ε is, δ = ε keeps the graph inside the band. Now ε {rel(s.eps)} {n(s.eps)}, so δ {rel(s.eps)} {n(s.eps)}.
      </span>
    ),
    enter: [
      { to: { ...BASE, x: 1.2, eps: 0.5, showEpsDelta: true } },
      { to: { eps: 0.25 }, durationMs: 1500 },
    ],
    controls: ["eps", "point"],
  },
  {
    id: "jump",
    title: "A jump: no limit",
    body: (
      <p>
        The sign function sgn x is −1 for x &lt; 0, 0 at x = 0, and 1 for x &gt; 0. Approach 0 from each side separately: these are the
        one-sided limits.
      </p>
    ),
    instruction: "Watch x approach 0 from the left, then press “From the right”.",
    notice: (s) => {
      const fx = LIM_FUNCTIONS[s.fn].f(s.x);
      return (
        <span data-testid="notice-live">
          The left side goes to −1 and the right side to 1, so the limit does not exist, even though sgn(0) = 0. Right now x{" "}
          {rel(s.x)} {n(s.x)} and sgn x = {n(fx)}.
        </span>
      );
    },
    enter: [
      { to: { ...BASE, fn: "sign", x: -1, showTable: true } },
      { to: { x: -0.001 }, durationMs: 2500 },
    ],
    controls: ["point", "approach", "table"],
  },
  {
    id: "sin-x-over-x",
    title: "sin x / x",
    body: (
      <p>
        <Formula tex="\frac{\sin x}{x}" /> is 0/0 at x = 0, just like the first function, but it doesn&rsquo;t simplify. The graph and
        the table still show where it is heading.
      </p>
    ),
    instruction: "Watch x approach 0, then try the other side.",
    notice: (s) => (
      <span data-testid="notice-live">
        The limit is 1, even though sin x / x is 0/0 at x = 0 ({atX(s)}). The derivative is built on 0/0 limits like this one.
      </span>
    ),
    enter: [
      { to: { ...BASE, fn: "sinc", x: 2, showTable: true } },
      { to: { x: 0.001 }, durationMs: 3000 },
    ],
    controls: ["point", "approach", "table"],
  },
];
