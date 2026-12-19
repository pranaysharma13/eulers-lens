import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { fmt, rel } from "@/lib/format";
import { halvingKeyframes } from "./Controls";
import { STORY_TEMPS, TEMP_TARGET, bracketsRoot, clockText, penEnd, penStart, tempVisits, type ContControl, type ContState } from "./math";
import { continuityTex } from "./Readouts";

type Step = GuidedStep<ContState, ContControl, keyof ContState>;

const n = (x: number) => fmt(x).text;
const n8 = (x: number) => fmt(x, 8).text;

/** Shared by every step: the pen test on x², fully drawn. Each step overrides what it needs. */
const BASE = {
  mode: "graph",
  fn: "square",
  pen: penEnd("square"),
  patchOn: false,
  patch: 1,
  lo: 1,
  hi: 2,
  temps: STORY_TEMPS,
} as const satisfies ContState;

const draw = (fn: ContState["fn"], ms = 3500) => [{ to: { pen: penEnd(fn) }, durationMs: ms }] as const;

export const steps: readonly Step[] = [
  {
    id: "pen-test",
    title: "Draw it in one stroke",
    body: (
      <p>
        Here is a test you can do with a pencil. Trace the graph of <Formula tex="f(x) = x^2" /> from left to right. Can you
        do it in one stroke, without lifting the pencil from the paper? Watch the pen try. Where a graph passes this test,
        the function is <em>continuous</em>. The rest of the page makes &ldquo;without lifting&rdquo; exact.
      </p>
    ),
    instruction: "Watch the pen, then press “Draw with the pen” to run it again.",
    notice:
      "The pen never leaves the paper: x² has no breaks anywhere. At x = 1, for example, the value f(1) = 1 is exactly where the curve is heading from both sides.",
    enter: [{ to: { ...BASE, pen: penStart("square") } }, ...draw("square")],
    controls: ["pen"],
  },
  {
    id: "predict-hole",
    title: "Guess first",
    body: (
      <>
        <p>
          Now <Formula tex="\frac{x^2 - 1}{x - 1}" /> from the limits page: the line y = x + 1 with the single point at x = 1
          missing, because there the formula gives 0/0. The pen is about to reach x = 1. The gap is only one point wide. Can
          the pen get past it without lifting?
        </p>
        <Predict options={["Yes, one point is too small to matter", "No, it has to lift"]} testId="predict-hole" />
      </>
    ),
    instruction: "Pick your guess, then go on to the next step.",
    notice:
      "The pen has stopped just before x = 1. The open circle at (1, 2) marks where the graph is heading. There is no point in it.",
    enter: [{ to: { ...BASE, fn: "hole", pen: penStart("hole") } }, { to: { pen: 0.9 }, durationMs: 2000 }],
    controls: [],
  },
  {
    id: "hole",
    title: "A hole you can fill",
    body: (
      <p>
        It has to lift. A pen tip can&rsquo;t pass through a point that isn&rsquo;t there, however small. But this break is
        easy to repair: the graph is heading to 2 from both sides, so give f(1) a value and the hole is filled. A break that
        one new value can fix is called <em>removable</em>.
      </p>
    ),
    instruction: "Turn on “Define f(1)” and find the value that lets the pen through.",
    notice: (s) => {
      if (!s.patchOn) {
        return (
          <span data-testid="notice-live">
            f(1) is undefined, so the pen lifts at x = 1, although both sides head to 2. Define f(1) to fill the hole.
          </span>
        );
      }
      return (
        <span data-testid="notice-live">
          {s.patch === 2
            ? "f(1) = 2 is exactly where the graph is heading, so the pen goes straight through: the function is now continuous at 1."
            : `f(1) ${rel(s.patch)} ${n(s.patch)}, but the graph is heading to 2, so the pen still has to lift. Try another value.`}
        </span>
      );
    },
    enter: [{ to: { ...BASE, fn: "hole", pen: 0.9 } }, ...draw("hole", 2000)],
    controls: ["patch", "pen"],
  },
  {
    id: "wrong-value",
    title: "A value in the wrong place",
    body: (
      <>
        <p>
          What if f(1) is defined, but not where the graph is heading? Here f(1) = 3, while both sides still head to 2. The
          pen must jump up to the dot and back down. So having a value is not enough. Continuity at a point c asks for three
          things: f(c) is defined, the limit at c exists, and the two are equal.
        </p>
        <Formula display tex={(c) => continuityTex(c)} />
      </>
    ),
    instruction: "Watch the pen jump to the dot and back.",
    notice:
      "f(1) = 3 is defined and the limit is 2, but 3 ≠ 2. Two of the three conditions hold and the third fails, so the function is not continuous at 1. The break is still removable: change f(1) to 2.",
    enter: [{ to: { ...BASE, fn: "hole", patchOn: true, patch: 3, pen: penStart("hole") } }, ...draw("hole")],
    controls: ["pen"],
  },
  {
    id: "jump",
    title: "A jump no value can fix",
    body: (
      <p>
        sgn x is −1 for x &lt; 0, 1 for x &gt; 0, and sgn(0) = 0. It has a value at 0, but the two sides head to −1 and 1.
        No single limit exists, so no choice of sgn(0) can make the pen&rsquo;s path unbroken. This is a{" "}
        <em>jump</em>. A third kind of break, where the graph shoots off to infinity like 1/x² at 0, is in Explore.
      </p>
    ),
    instruction: "Watch the pen drop off one level and start again on the other.",
    notice:
      "From the left the limit is −1, from the right it is 1. They differ, so the limit at 0 does not exist (condition 2 fails). The pen must lift, whatever sgn(0) is.",
    enter: [{ to: { ...BASE, fn: "sign", pen: penStart("sign") } }, ...draw("sign")],
    controls: ["pen"],
  },
  {
    id: "corner",
    title: "A sharp corner",
    body: (
      <>
        <p>
          <Formula tex="f(x) = |x|" /> comes down at slope −1, turns a sharp corner at 0, and goes up at slope 1. Is it
          continuous at 0? Guess, then press the button to let the pen find out.
        </p>
        <Predict options={["Yes, it is continuous", "No, the corner is a break"]} testId="predict-corner" />
      </>
    ),
    instruction: "Pick your guess, then press “Draw with the pen”.",
    notice: (s) =>
      s.pen <= 0 ? (
        <span data-testid="notice-live">The pen is waiting at the left edge. Press the button once you have guessed.</span>
      ) : (
        <span data-testid="notice-live">
          The pen never lifts: |0| = 0, and both sides head to 0, so |x| is continuous at 0. But the corner has no single
          slope (−1 on the left, 1 on the right), so |x| has no derivative there. Continuous does not mean smooth.
        </span>
      ),
    enter: [{ to: { ...BASE, fn: "abs", pen: penStart("abs") } }],
    controls: ["pen"],
  },
  {
    id: "bisection",
    title: "Continuity traps a root",
    body: (
      <p>
        Continuity gives a guarantee. <Formula tex="x^2 - 2" /> is −1 at x = 1 and 2 at x = 2: below the axis, then above.
        An unbroken graph can&rsquo;t get from below to above without crossing, so a root lies in between. This is the{" "}
        <em>intermediate value theorem</em>. Halve the interval and keep the half whose ends still have opposite signs.
      </p>
    ),
    instruction: "Watch 7 halvings (the view zooms in), then try keeping halves yourself.",
    notice: (s) => {
      const w = s.hi - s.lo;
      return (
        <span data-testid="notice-live">
          {bracketsRoot(s.lo, s.hi) ? (
            <>
              Now a = {n8(s.lo)}, b = {n8(s.hi)} and the width is {n8(w)}. The ends have opposite signs, so the root (√2 ≈
              1.414) is inside. Every halving halves the width: 7 halvings give width 1/128 = 0.0078125.
            </>
          ) : (
            <>Now both ends have the same sign, so this interval has no guarantee: a wrong half was kept. Press &ldquo;Start over&rdquo;.</>
          )}
        </span>
      );
    },
    enter: [{ to: { ...BASE, mode: "bisect", lo: 1, hi: 2 }, holdMs: 600 }, ...halvingKeyframes(1, 2, 7)],
    controls: ["bisect"],
  },
  {
    id: "temperature",
    title: "Back to the question",
    body: (
      <p>
        At 6 a.m. it&rsquo;s 10 °C and at noon it&rsquo;s 24 °C. Drag the readings at 7, 8, 9, 10 and 11 a.m. and try to
        make the morning skip 17 °C. Temperature changes continuously: it can&rsquo;t leap from 16 °C to 18 °C in no time.
        So the day is one unbroken stroke from below 17 to above 17, and it has to cross.
      </p>
    ),
    instruction: "Drag the five readings and try to avoid the 17 °C line.",
    notice: (s) => {
      const visits = tempVisits(s.temps);
      const first = clockText(visits[0][0]);
      return (
        <span data-testid="notice-live">
          Your morning reads {TEMP_TARGET} °C at {visits.length === 1 ? "1 separate time" : `${visits.length} separate times`}{" "}
          (the first {first.approx ? "at about" : "at"} {first.text}). You can make it cross more often, but never zero
          times, unless the pen lifts.
        </span>
      );
    },
    enter: [{ to: { ...BASE, mode: "temp", temps: STORY_TEMPS } }],
    controls: ["temps"],
  },
];
