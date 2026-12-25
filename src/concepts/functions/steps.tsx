import { Predict } from "@/components/story/Predict";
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
  showTwin: false,
  ...over,
});

export const steps: readonly Step[] = [
  {
    id: "machine",
    title: "A function is a machine",
    body: (
      <p>
        Picture a machine with one slot in and one slot out. This one follows the rule &ldquo;double it, then add 1&rdquo;. Put in
        3 and it hands you 2·3 + 1 = 7. A machine like this is called a <em>function</em>. The number you put in is the{" "}
        <em>input</em> x, and what comes out is the <em>output</em> f(x), read &ldquo;f of x&rdquo;. So f(3) = 7.
      </p>
    ),
    instruction: "Move the x slider, or drag x along the axis, and predict the output.",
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
    body: (
      <p>
        Put in 3 today, and 7 comes out. Put in 3 next week. Could it be 8 this time? Not if the machine is a function. A
        function never changes its mind: each input it accepts has <em>exactly one</em> output, always the same one. That
        promise is the whole definition. The rule can be simple or strange, but it can never give two answers to one question.
      </p>
    ),
    instruction: "Watch x leave 3 and come back. Then try to catch the machine out.",
    notice: (s) => (
      <span data-testid="notice-live">
        f(3) is 7 every time. Now {fAt(s)}.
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
    title: "The graph is every pair at once",
    body: (
      <p>
        One input at a time is slow. Can you see everything the machine does in one look? Turn each input and its output into
        an address, (x, f(x)): go across to the input, then up to the output. The pair 3 and 7 becomes the point (3, 7). Do
        that for every input and the points join into the <em>graph</em>. For 2x + 1 they all fall on one straight line.
      </p>
    ),
    instruction: "Watch x cross and leave a dot at each pair. Then move x yourself.",
    notice: (s) => (
      <span data-testid="notice-live">
        Each dot is one input with its output. Now (x, f(x)) = ({n(s.x)}, {outputOf(s.fn, s.x).kind === "none" ? "" : n(2 * s.x + 1)}).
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
    id: "predict",
    title: "Guess first: what went in?",
    body: (
      <>
        <p>
          Here is the squaring machine from the question, f(x) = x². Put in 3 and it hands you 9. Now you look away, someone
          else feeds it a number, and when you look back the output says 4. What did they put in?
        </p>
        <Predict options={["It must be 2", "It must be −2", "You can’t tell"]} testId="predict-input" />
      </>
    ),
    instruction: "Pick an answer, then go on to see which inputs give 4.",
    notice: "This time you know the output and want the input. The machine is being asked to run backwards.",
    enter: [{ to: base({ fn: "square", x: 3 }) }],
    controls: [],
  },
  {
    id: "square",
    title: "Two inputs, one output",
    body: (
      <p>
        You can&rsquo;t tell. (−2)² = 4 and 2² = 4, so either number could have gone in. Squaring throws the sign away, and
        looking at the 4 won&rsquo;t bring it back. Has the machine broken its promise? No. The promise is one output for each
        input, and −2 and 2 each have exactly one. Two inputs are allowed to share. On the graph, both points sit at the same
        height.
      </p>
    ),
    instruction: "Watch x go from −2 to 2. Then find another pair that shares an output.",
    notice: (s) => (
      <span data-testid="notice-live">
        f(−2) = f(2) = 4. Now {fAt(s)}
        {s.x !== 0 ? `, and f(${n(-s.x)}) is the same.` : ", and no other input gives 0."}
      </span>
    ),
    enter: [
      { to: base({ fn: "square", x: -2, traceLo: -2, traceHi: -2, showGraph: true }), holdMs: 500 },
      { to: { x: 2 }, durationMs: 1500 },
      { to: { showTwin: true }, durationMs: 0 },
    ],
    controls: ["x"],
  },
  {
    id: "domain",
    title: "Some inputs are refused",
    body: (
      <p>
        √x asks &ldquo;which number, 0 or more, squares to x?&rdquo; For x = −1 there is no answer, because no real number
        squared is negative. So the machine refuses −1. The inputs a function accepts are its <em>domain</em>. For √x that is
        every x ≥ 0. For 1/x it is every x except 0, because you can&rsquo;t divide by 0. Refusing an input doesn&rsquo;t break
        the promise. Giving two answers would.
      </p>
    ),
    instruction: "Watch x go below 0 for √x. Then pick 1/x and move x onto 0.",
    notice: (s) => (
      <span data-testid="notice-live">
        √x has no output for x &lt; 0, and 1/x has none at x = 0. Now {fAt(s)}.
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
    title: "A curve that isn’t a function",
    body: (
      <p>
        Is every curve the graph of some function? Try the circle x² + y² = 4. At x = 1 it passes through two heights,
        y = √3 and y = −√3. One input, two outputs: the promise is broken. You can see it without any algebra. If some
        vertical line meets a curve more than once, the curve is not the graph of a function of x. That is the{" "}
        <em>vertical line test</em>.
      </p>
    ),
    instruction: "Slide the vertical line across the circle and count the crossings.",
    notice: (s) => {
      const o = outputOf(s.fn, s.x);
      const now =
        s.fn !== "circle" || s.x === 1
          ? ""
          : o.kind === "two"
            ? `At x = ${n(s.x)} it gives two outputs, y = ${o.text}.`
            : o.kind === "one"
              ? `At x = ${n(s.x)} it touches the circle once, at y = 0.`
              : `At x = ${n(s.x)} it misses the circle.`;
      return (
        <span data-testid="notice-live">
          At x = 1 the line crosses twice, at y = ±√3 ≈ ±1.732. {now}
        </span>
      );
    },
    enter: [{ to: base({ fn: "circle", x: 1, traceLo: 1, traceHi: 1, showGraph: true, showVLine: true }) }],
    controls: ["x"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        Can you say what went in? No: it was 2 or −2. &ldquo;One input, one output&rdquo; is a promise about going forwards,
        and nothing guarantees the way back. But suppose you also know the input wasn&rsquo;t negative. Then −2 is ruled out,
        and the way back is a function too: the square root. It takes 4 and returns 2. So √ is squaring run
        backwards, for inputs of 0 or more.
      </p>
    ),
    instruction: "Watch 2 go into x², then 4 go into √x. Then try √x with 1, 2.25 and 0.25.",
    notice: (s) => (
      <span data-testid="notice-live">
        2² = 4 and √4 = 2: the second machine undoes the first. Now {fAt(s)}.
      </span>
    ),
    enter: [
      { to: base({ fn: "square", x: 2, traceLo: 2, traceHi: 2, showGraph: true }), holdMs: 1800 },
      { to: { fn: "sqrt", x: 4, traceLo: 4, traceHi: 4 }, durationMs: 0 },
    ],
    controls: ["x", "fn"],
  },
];
