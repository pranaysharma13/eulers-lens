import type { GuidedStep } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { outputOf, type FnControl, type FnState } from "./math";

type Step = GuidedStep<FnState, FnControl, keyof FnState>;

const n = (x: number) => fmt(x).text;

/** "f(3) = 7", "f(2) = √2 ≈ 1.414", or "f(−1) is not defined". */
function fAt(s: FnState): string {
  const o = outputOf(s.fn, s.x);
  if (o.kind === "none") return `f(${n(s.x)}) is not defined`;
  return `f(${n(s.x)}) = ${o.text}`;
}

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<FnState>): FnState => ({
  fn: "linear",
  x: 3,
  traceLo: 3,
  traceHi: 3,
  showTrace: false,
  showGraph: false,
  showVLine: false,
  ...over,
});

export const steps: readonly Step[] = [
  {
    id: "machine",
    title: "A function is a machine",
    body: (
      <p>
        Think of f(x) = 2x + 1 as a machine: put a number x in, and the rule doubles it and adds 1. What comes out is the output
        f(x), read &ldquo;f of x&rdquo;.
      </p>
    ),
    instruction: "Look at the input 3, then move the x slider or drag x on the axis.",
    notice: (s) => {
      const o = outputOf(s.fn, s.x);
      return (
        <span data-testid="notice-live">
          {s.x === 3 ? "f(3) = 2·3 + 1 = 7." : `Now f(${n(s.x)}) = 2·${s.x < 0 ? `(${n(s.x)})` : n(s.x)} + 1 = ${o.kind === "none" ? "" : o.text}.`}
        </span>
      );
    },
    enter: [{ to: base({}) }],
    controls: ["x"],
  },
  {
    id: "same-input",
    title: "Same input, same output",
    body: <p>A function never changes its mind. Whenever you put in the same input, you get the same output.</p>,
    instruction: "Watch the input leave 3 and come back to 3.",
    notice: (s) => (
      <span data-testid="notice-live">
        The same input always gives the same output: f(3) is 7 every time. Now {fAt(s)}.
      </span>
    ),
    enter: [
      { to: base({}), holdMs: 300 },
      { to: { x: -1 }, durationMs: 900, holdMs: 300 },
      { to: { x: 3 }, durationMs: 900 },
    ],
    controls: ["x"],
  },
  {
    id: "graph",
    title: "The graph is every pair (x, f(x))",
    body: (
      <p>
        Mark each input x with its output f(x) as the point (x, f(x)). Do it for every input, and the points form the graph of the
        function. For 2x + 1 they line up on a straight line.
      </p>
    ),
    instruction: "Watch x move across and leave a dot at each pair. Then move x yourself.",
    notice: (s) => (
      <span data-testid="notice-live">
        Each dot is one input paired with its output. Now (x, f(x)) = ({n(s.x)}, {outputOf(s.fn, s.x).kind === "none" ? "" : n(2 * s.x + 1)}).
      </span>
    ),
    enter: [
      { to: base({ x: -3, traceLo: -3, traceHi: -3, showTrace: true }), holdMs: 300 },
      { to: { x: 3, traceHi: 3 }, durationMs: 3000, holdMs: 300 },
      { to: { showGraph: true }, durationMs: 0 },
    ],
    controls: ["x"],
  },
  {
    id: "square",
    title: "f(x) = x²: two inputs can share an output",
    body: <p>Squaring loses the sign: (−2)² = 4 and 2² = 4. That is allowed. A function only needs one output for each input.</p>,
    instruction: "Watch x go from −2 to 2. Then try other pairs like −1.5 and 1.5.",
    notice: (s) => (
      <span data-testid="notice-live">
        f(−2) = f(2) = 4, and two inputs sharing an output is allowed. Now {fAt(s)}.
      </span>
    ),
    enter: [
      { to: base({ fn: "square", x: -2, traceLo: -2, traceHi: -2, showGraph: true }), holdMs: 500 },
      { to: { x: 2 }, durationMs: 1500 },
    ],
    controls: ["x"],
  },
  {
    id: "domain",
    title: "Domains: some inputs have no output",
    body: (
      <p>
        The domain is the set of inputs a function accepts. √x needs x ≥ 0, because no real number squared is negative. 1/x needs
        x ≠ 0, because you can&rsquo;t divide by zero.
      </p>
    ),
    instruction: "Watch x go below 0 for √x. Then pick 1/x and move x onto 0.",
    notice: (s) => (
      <span data-testid="notice-live">
        Some inputs have no output: x &lt; 0 for √x, and x = 0 for 1/x. Now {fAt(s)}.
      </span>
    ),
    enter: [
      { to: base({ fn: "sqrt", x: 2.25, traceLo: 2.25, traceHi: 2.25, showGraph: true }), holdMs: 500 },
      { to: { x: -1 }, durationMs: 1500 },
    ],
    controls: ["x", "fn"],
  },
  {
    id: "circle",
    title: "Not every curve is a function",
    body: (
      <p>
        The circle x² + y² = 4 pairs x = 1 with two values, y = √3 and y = −√3. A function can&rsquo;t do that. If any vertical
        line meets a graph more than once, the graph is not a function: that is the vertical line test.
      </p>
    ),
    instruction: "Move the vertical line across the circle.",
    notice: (s) => {
      const o = outputOf(s.fn, s.x);
      const now =
        s.x === 1
          ? ""
          : o.kind === "two"
          ? `At x = ${n(s.x)} it gives two outputs, y = ${o.text}.`
          : o.kind === "one"
            ? `At x = ${n(s.x)} it touches the circle once, at y = 0.`
            : `At x = ${n(s.x)} it misses the circle.`;
      return (
        <span data-testid="notice-live">
          At x = 1 the vertical line gives two outputs, y = ±√3 ≈ ±1.732, so the circle is not a function. {now}
        </span>
      );
    },
    enter: [{ to: base({ fn: "circle", x: 1, traceLo: 1, traceHi: 1, showGraph: true, showVLine: true }) }],
    controls: ["x"],
  },
];
