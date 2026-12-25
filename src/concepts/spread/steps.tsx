import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { BUS_A, BUS_B, BUS_C, eqFull, shownA, signedText, squaredDistance, statsOf, type SpreadControl, type SpreadState } from "./math";

type Step = GuidedStep<SpreadState, SpreadControl, keyof SpreadState>;

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<SpreadState>): SpreadState => ({
  a: BUS_A,
  b: BUS_B,
  shift: 0,
  stretch: 1,
  upper: "A",
  showB: true,
  showRange: false,
  showDistances: false,
  showSquares: false,
  showSd: false,
  ...over,
});

const inOrder = (v: readonly number[]) => [...v].sort((a, b) => a - b);
const A = (s: SpreadState) => statsOf(shownA(s));

export const steps: readonly Step[] = [
  {
    id: "same-average",
    title: "Same average, different feel",
    body: (
      <p>
        Each dot is one trip. Bus A&rsquo;s five trips are above the line and bus B&rsquo;s are below it. Both sets balance at exactly 20
        minutes, so the mean can&rsquo;t tell the two buses apart. But you can. If your train leaves in 25 minutes, you would take bus
        A without a second thought. What&rsquo;s missing is a number for how scattered the trips are.
      </p>
    ),
    instruction: "Drag a few dots and try to keep both means at 20.",
    notice: (s) => (
      <span data-testid="notice-live">
        The mean says where the middle is, not how far the dots are from it. Now bus A&rsquo;s mean {eqFull(A(s).mean)} and bus B&rsquo;s mean{" "}
        {eqFull(statsOf(s.b).mean)}.
      </span>
    ),
    enter: [{ to: base({}) }],
    controls: ["dragA", "dragB"],
  },
  {
    id: "range",
    title: "The range looks at two dots",
    body: (
      <p>
        The quickest idea is the <em>range</em>: longest minus shortest. For bus B that is 30 − 10 = 20 minutes. Now look at a third
        bus, C, above the line: 10, 20, 20, 20, 30. Its range is 20 as well, though three of its five trips took exactly 20 minutes. The
        range only sees the two dots at the ends. We want a number that listens to every dot.
      </p>
    ),
    instruction: "Drag the middle dots of either bus. The range doesn’t notice until one passes an end.",
    notice: (s) => (
      <span data-testid="notice-live">
        Right now the range is {A(s).range} for bus C and {statsOf(s.b).range} for bus B.
      </span>
    ),
    enter: [{ to: base({ a: BUS_C, upper: "C", showRange: true }) }],
    controls: ["dragA", "dragB"],
  },
  {
    id: "cancel",
    title: "Distances cancel, squares don’t",
    body: (
      <p>
        So measure how far every trip is from the mean. For bus A that is −2, −1, 0, +1 and +2. Could you just average those? No: they
        add up to 0, as distances from a mean always do. The minus signs have to go. So build a square on each distance. A square has
        the same area whether its side runs left or right.
      </p>
    ),
    instruction: "Drag the dots and watch each square grow and shrink with its distance.",
    notice: (s) => {
      const st = A(s);
      return (
        <span data-testid="notice-live">
          Distances: {inOrder(shownA(s)).map((x) => signedText(x, st.mean)).join(", ")}, which add to 0. Areas:{" "}
          {inOrder(shownA(s)).map((x) => squaredDistance(x, st.mean).text).join(", ")}.
        </span>
      );
    },
    enter: [{ to: base({ showB: false, showDistances: true }), holdMs: 1200 }, { to: { showSquares: true, showDistances: false }, durationMs: 0 }],
    controls: ["dragA", "distances"],
  },
  {
    id: "average-square",
    title: "The average square",
    body: (
      <>
        <p>
          Now average the areas: (4 + 1 + 0 + 1 + 4)/5 = 2. That is the <em>variance</em>. But it is in square minutes, and nobody waits
          for a square minute. So draw the square with that average area and measure its side. Its side is √2 ≈ 1.414 minutes: the{" "}
          <em>standard deviation</em>, or SD.
        </p>
        <Formula display tex={(c) => `${c("vector", "\\text{SD}")} = \\sqrt{\\text{average of the }${c("area", "\\text{squares}")}}`} />
      </>
    ),
    instruction: "Drag a dot outward. The outlined square always has the average area.",
    notice: (s) => (
      <span data-testid="notice-live">
        Right now the variance {eqFull(A(s).variance)} square minutes, and the SD {eqFull(A(s).sd)} minutes.
      </span>
    ),
    enter: [{ to: base({ showB: false, showSquares: true, showSd: true }) }],
    controls: ["dragA"],
  },
  {
    id: "predict",
    title: "Guess first",
    body: (
      <>
        <p>
          Bus B&rsquo;s distances are −10, −5, 0, +5 and +10. Each one is exactly 5 times bus A&rsquo;s. The recipe is the same: square them,
          average the squares, take the side. How many times bigger will bus B&rsquo;s SD be?
        </p>
        <Predict options={["√5 times", "5 times", "25 times"]} testId="predict-times" />
      </>
    ),
    instruction: "Pick your guess, then go on to the next step.",
    notice: <span data-testid="notice-live">Nothing moves in this step. Bus A&rsquo;s SD is √2 ≈ 1.414 minutes.</span>,
    enter: [{ to: base({ showDistances: true }) }],
    controls: [],
  },
  {
    id: "five-times",
    title: "Areas grow 25 times, sides 5 times",
    body: (
      <p>
        Bus B&rsquo;s squares have areas 100, 25, 0, 25 and 100. Every one is 25 times as big as bus A&rsquo;s, so the variance is 25 times as
        big too: 50 instead of 2. But a square with 25 times the area has a side only 5 times as long. So the SD is √50 = 5√2 ≈ 7.071
        minutes, exactly 5 times bus A&rsquo;s.
      </p>
    ),
    instruction: "Compare the two outlined squares. Then drag bus B’s dots closer together.",
    notice: (s) => (
      <span data-testid="notice-live">
        Squaring multiplies by 25, and taking the side brings that back to 5. Right now bus B&rsquo;s variance {eqFull(statsOf(s.b).variance)} and its
        SD {eqFull(statsOf(s.b).sd)}.
      </span>
    ),
    enter: [{ to: base({ showSquares: true, showSd: true }) }],
    controls: ["dragB"],
  },
  {
    id: "shift-stretch",
    title: "Shift it, stretch it",
    body: (
      <p>
        Suppose roadworks make every bus A trip 3 minutes longer. The whole picture slides over: a new mean, but the dots are as far
        from it as before, so the SD stays √2. Now undo that and stretch bus A away from 20 instead, 5 times as far. Its SD grows 5
        times, and something else happens. Compare its dots with bus B&rsquo;s.
      </p>
    ),
    instruction: "Watch, then use the two sliders. Set the stretch to 0 to see an SD of 0.",
    notice: (s) => (
      <span data-testid="notice-live">
        Stretched 5 times, bus A <em>is</em> bus B. Right now bus A&rsquo;s mean {eqFull(A(s).mean)} and its SD {eqFull(A(s).sd)}.
      </span>
    ),
    enter: [
      { to: base({ showSd: true, showSquares: true }), holdMs: 500 },
      { to: { shift: 3 }, durationMs: 1200, holdMs: 900 },
      { to: { shift: 0 }, durationMs: 800, holdMs: 300 },
      { to: { stretch: 5 }, durationMs: 1800 },
    ],
    controls: ["shift", "stretch"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        Measured by standard deviation, bus B is exactly 5 times less predictable: 5√2 against √2 minutes. And the number means
        something. Bus A&rsquo;s trips typically land within a minute or two of 20, and bus B&rsquo;s are often 5 or 10 minutes off. For the
        train, the average was never the problem. Next: when you can&rsquo;t know what will happen, how do you say how likely it is?
      </p>
    ),
    instruction: "Make bus B as reliable as bus A by dragging its dots.",
    notice: (s) => {
      const [p, q] = [A(s), statsOf(s.b)];
      return (
        <span data-testid="notice-live">
          Bus A&rsquo;s SD {eqFull(p.sd)}, bus B&rsquo;s SD {eqFull(q.sd)} minutes.{" "}
          {q.variance.value > p.variance.value ? "Bus B is still the less predictable one." : q.variance.value < p.variance.value ? "Now bus B is the more predictable one." : "Now they are equally predictable."}
        </span>
      );
    },
    enter: [{ to: base({ showSquares: true, showSd: true }) }],
    controls: ["dragA", "dragB"],
  },
];
