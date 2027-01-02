import Link from "next/link";
import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { f, roots, standardForm, standardText, vertexForm, type QuadControl, type QuadState } from "./math";

type Step = GuidedStep<QuadState, QuadControl, keyof QuadState>;

const n = (x: number) => fmt(x).text;

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<QuadState>): QuadState => ({
  a: 1,
  h: 0,
  k: 0,
  showRoots: false,
  showAxis: false,
  showStandard: false,
  showFormula: false,
  showPair: false,
  d: 2,
  ...over,
});

/** "two roots, x = −1 and x = 3" / "one root, x = 1" / "no real roots". */
function rootsNow(s: QuadState): string {
  const r = roots(s);
  if (r.count === 0) return "no real roots";
  if (r.count === 1) return `one root, x = ${r.pmText}`;
  return `two roots, x = ${r.each[0].text} and x = ${r.each[1].text}`;
}

export const steps: readonly Step[] = [
  {
    id: "symmetric",
    title: "One curve, two matching sides",
    body: (
      <p>
        Start with the simplest parabola, y = x². Its lowest point, the <em>vertex</em>, sits at the origin. Pick any
        distance to the right of the vertex, step the same distance to the left, and the curve is at exactly the same
        height. The dashed line through the vertex is the <em>axis of symmetry</em>: fold the graph along it and the two
        sides match.
      </p>
    ),
    instruction: "Drag the right-hand point along the curve.",
    notice: (s) => {
      const y = f(s, s.h + s.d);
      return (
        <span data-testid="notice-live">
          f(−2) = f(2) = 4. Right now f({n(s.h - s.d)}) = f({n(s.h + s.d)}) = {n(y)}: the same height on both sides.
        </span>
      );
    },
    enter: [{ to: base({ showAxis: true, showPair: true }) }],
    controls: ["dragPair"],
  },
  {
    id: "stretch-flip",
    title: "Stretch, squash and flip",
    body: (
      <>
        <p>
          Multiply by a number a: y = ax². Watch a go to 2, then 0.5, then −1. Every height is multiplied by a, so a bigger
          a pulls the sides up faster and a negative a turns every height upside down. These{" "}
          <Link href="/concepts/graph-transformations" className="underline underline-offset-4">
            moves
          </Link>{" "}
          work the same way for every graph.
        </p>
        <Formula display tex={(c) => `y = ${c("slope", "a")}x^2`} />
      </>
    ),
    instruction: "Watch a change, then move the a slider. It skips 0, where there is no parabola.",
    notice: (s) => (
      <span data-testid="notice-live">
        A larger |a| makes it narrower, a smaller |a| makes it wider, and a negative a flips it so it opens down. Right now
        a = {n(s.a)}, so it opens {s.a > 0 ? "up" : "down"} and f(1) = {n(s.a)}.
      </span>
    ),
    enter: [
      { to: base({ a: 1 }) },
      { to: { a: 2 }, durationMs: 900, holdMs: 500 },
      { to: { a: 0.5 }, durationMs: 900, holdMs: 500 },
      { to: { a: -1 }, durationMs: 1200 },
    ],
    controls: ["a"],
  },
  {
    id: "slide",
    title: "Slide the turning point",
    body: (
      <>
        <p>
          The same shape can sit anywhere. In vertex form, h and k say where the vertex is: (h, k). Watch the vertex of y =
          x² slide to (2, 1). The formula becomes y = (x − 2)² + 1. The minus sign trips people up: x − 2 is zero at x = 2,
          so the vertex moves right.
        </p>
        <Formula display tex={(c) => `y = ${c("slope", "a")}(x - ${c("input", "h")})^2 + ${c("output", "k")}`} />
      </>
    ),
    instruction: "Watch the vertex move, then drag it yourself.",
    notice: (s) => (
      <span data-testid="notice-live">
        The vertex is (h, k), and &ldquo;minus h&rdquo; moves the graph right by h. Right now: {vertexForm(s).text}, vertex
        ({n(s.h)}, {n(s.k)}).
      </span>
    ),
    enter: [
      { to: base({ showAxis: true }) },
      { to: { h: 2 }, durationMs: 1000 },
      { to: { k: 1 }, durationMs: 800 },
    ],
    controls: ["vertex"],
  },
  {
    id: "predict",
    title: "Guess first",
    body: (
      <>
        <p>
          Here is y = (x − 1)² − 4. It opens up and its vertex, (1, −4), is below the x-axis, so it crosses the axis
          twice, at the <em>roots</em>. Now imagine lifting the vertex straight up. What happens to the two roots?
        </p>
        <Predict
          options={["They move apart", "They move together, then vanish", "They stay where they are"]}
          testId="predict-roots"
        />
      </>
    ),
    instruction: "Pick your guess, then go on to the next step.",
    notice: <span data-testid="notice-live">Nothing moves in this step. The roots are x = −1 and x = 3.</span>,
    enter: [{ to: base({ h: 1, k: -4, showRoots: true, showAxis: true }) }],
    controls: [],
  },
  {
    id: "raise",
    title: "Lift the vertex",
    body: (
      <p>
        Watch k rise from −4 to 1. The roots slide toward the axis of symmetry from both sides. At k = 0 they meet at the
        vertex, where the curve just touches the axis. Above that, at k = 1, the whole curve is above the axis and there
        are no real roots at all.
      </p>
    ),
    instruction: "Watch k rise, then try the k slider.",
    notice: (s) => (
      <span data-testid="notice-live">
        Two roots while the vertex is below the axis, one when it is on the axis, none above it. Right now k = {n(s.k)}:{" "}
        {rootsNow(s)}.
      </span>
    ),
    enter: [
      { to: base({ h: 1, k: -4, showRoots: true, showAxis: true }) },
      { to: { k: 0 }, durationMs: 2400, holdMs: 700 },
      { to: { k: 1 }, durationMs: 700 },
    ],
    controls: ["k"],
  },
  {
    id: "discriminant",
    title: "The roots from the formula",
    body: (
      <>
        <p>
          Set a(x − h)² + k = 0 and solve: (x − h)² = −k/a. A square is never negative, so there are roots only when −k/a
          ≥ 0, and then x = h ± √(−k/a). For y = (x − 1)² − 4 that is 1 ± 2: −1 and 3. Multiplied out, it is the standard
          form x² − 2x − 3. Its <em>discriminant</em> D = b² − 4ac works out to −4ak, so its sign gives the count.
        </p>
        <Formula display tex={(c) => `${c("limit", "D")} = b^2 - 4ac = -4${c("slope", "a")}${c("output", "k")}`} />
      </>
    ),
    instruction: "Drag the vertex or change a, and watch D.",
    notice: (s) => {
      const sf = standardForm(s);
      return (
        <span data-testid="notice-live">
          D &gt; 0: two roots; D = 0: one; D &lt; 0: none. For x² − 2x − 3, D = 4 + 12 = 16. Right now {standardText(s).text}, D
          = {sf.D.text}: {rootsNow(s)}.
        </span>
      );
    },
    enter: [{ to: base({ h: 1, k: -4, showRoots: true, showAxis: true, showStandard: true }) }],
    controls: ["vertex", "a"],
  },
  {
    id: "formula",
    title: "The quadratic formula agrees",
    body: (
      <>
        <p>
          Written for the standard form, the same solution is the quadratic formula. For x² − 2x − 3 (a = 1, b = −2, c = −3)
          it gives (2 ± √16)/2 = (2 ± 4)/2, which is 3 or −1: the same two roots. So, back to the question: opening up with
          the vertex below the axis means two crossings, on the axis one, above it none, and the reverse when it opens down.
        </p>
        <Formula display tex={(c) => `x = \\frac{-b \\pm \\sqrt{${c("limit", "D")}}}{2a}`} />
      </>
    ),
    instruction: "Change a and drag the vertex; the formula and the graph keep agreeing.",
    notice: (s) => (
      <span data-testid="notice-live">
        The sign of −ak decides it: a and k on opposite sides of 0 give two roots. Right now {vertexForm(s).text}: {rootsNow(s)}.
      </span>
    ),
    enter: [{ to: base({ h: 1, k: -4, showRoots: true, showAxis: true, showStandard: true, showFormula: true }) }],
    controls: ["vertex", "a"],
  },
];
