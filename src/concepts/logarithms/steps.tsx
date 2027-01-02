import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { HOPS, DOUBLINGS_PER_TEN, MILLION, SLIDE, doublingsTo, initialState, isSet, productText, says, stepsDone, tenths, type LogControl, type LogState } from "./math";

type Step = GuidedStep<LogState, LogControl, keyof LogState>;

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<LogState>): LogState => ({ ...initialState, morph: 0, ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;
const doublings = (n: number) => `${n} ${n === 1 ? "doubling" : "doublings"}`;

const slideNotice = (s: LogState) => {
  if (isSet(s.shift)) return live(`The 1 of the upper ruler is at ${tenths(s.a)}. Below its ${tenths(s.b)} you read ${productText(s)}.`);
  return live(`${s.shift === 0 ? "The upper ruler starts at the left." : "The upper ruler is on its way."} Its 1 has to go to the ${tenths(s.a)}.`);
};

export const steps: readonly Step[] = [
  {
    id: "count",
    title: "How many doublings?",
    body: (
      <>
        <p>
          Start at 1 and keep doubling: 2, 4, 8. How many doublings did it take to reach 8? Three. That count has a name. It is the{" "}
          <em>logarithm</em> of 8 to the base 2:
        </p>
        <Formula display tex={(c) => `\\log_{${c("vector", "2")}} ${c("output", "8")} = ${c("input", "3")} \\quad\\text{because}\\quad ${c("vector", "2")}^{${c("input", "3")}} = ${c("output", "8")}`} />
        <p>A power asks where you land after 3 doublings. A logarithm asks the question backward: you know where you landed, so how many were there?</p>
      </>
    ),
    instruction: "Change the number of doublings.",
    notice: (s) => {
      const n = stepsDone(s);
      return live(n === 0 ? "No doubling yet, so you are still at 1: log₂ 1 = 0." : `${doublings(n)} from 1 to ${2 ** n}, so log₂ ${2 ** n} = ${n}.`);
    },
    enter: [{ to: base({ view: "chain" }), durationMs: 0, holdMs: 500 }, { to: { n: 3 }, durationMs: 2400 }],
    controls: ["n"],
  },
  {
    id: "between",
    title: "In between",
    body: (
      <p>
        And the logarithm of 10? Three doublings give 8 and four give 16, so it must be between 3 and 4. The smooth doubling curve has a value at every
        point between the steps. So read it backward. Start at the height 10, go across to the curve, then straight down. You land at about 3.322
        doublings: log₂ 10 ≈ 3.322. It isn&rsquo;t a whole number, but it is a count all the same.
      </p>
    ),
    instruction: "Try other heights. Which ones give a whole number?",
    notice: (s) => live(`Height ${tenths(s.h)}: log₂ ${tenths(s.h)} ${says(doublingsTo(s.h))}${doublingsTo(s.h).rel === "=" ? ", a whole number of doublings" : ""}.`),
    enter: [{ to: base({ view: "curve", h: 80 }), durationMs: 0, holdMs: 1100 }, { to: { h: 100 }, durationMs: 1600 }],
    controls: ["h"],
  },
  {
    id: "ruler",
    title: "A ruler made of factors",
    body: (
      <p>
        On an ordinary ruler from 0 to 1000, the marks 1, 10 and 100 are all squeezed into the first tenth. Now build a different ruler. Put every number
        where its logarithm says: the same step to the right always means the same <em>factor</em>. Then 1 to 10, 10 to 100 and 100 to 1000 are equally
        long. On this ruler, from here on, we count factors of 10 and just write log.
      </p>
    ),
    instruction: "Switch between the two rulers.",
    notice: (s) => live(isSet(s.morph) ? "Each step multiplies by 10, and all three are equally long. There is no 0 on this ruler: dividing by 10 never gets you there." : s.morph === 0 ? "On an ordinary ruler the way from 100 to 1000 is ten times as long as the way from 10 to 100." : "The numbers stay in the same order. Only the distances between them change."),
    enter: [{ to: base({ view: "rulers" }), durationMs: 0, holdMs: 1300 }, { to: { morph: 1 }, durationMs: 2400 }],
    controls: ["morph"],
  },
  {
    id: "predict",
    title: "Guess first: where is the 2?",
    body: (
      <>
        <p>
          Take only the part of the log ruler from 1 to 10. On an ordinary ruler, the 2 would be 1/9 of the way from 1 to 10. But here distance means
          factor. How far along is the 2 now?
        </p>
        <Predict options={["Still at 1/9", "At about 1/3", "Halfway"]} testId="predict-two" />
      </>
    ),
    instruction: "Pick an answer, then go on to see it happen.",
    notice: "Think of how many doublings fit between 1 and 10.",
    enter: [{ to: base({ view: "guess", morph: 1 }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "two",
    title: "About 30.1% of the way",
    body: (
      <>
        <p>
          About a third, but a little less. Three doublings reach 8, just short of 10. So three equal steps don&rsquo;t quite fill the way, and one is
          shorter than 1/3. Ten doublings reach 1024, just past 1000, which is three of these ways. So one step is a bit longer than 3/10.
        </p>
        <Formula display tex={(c) => `\\tfrac{3}{10} < \\log ${c("output", "2")} < \\tfrac{1}{3}, \\qquad \\log ${c("output", "2")} \\approx 0.3010`} />
      </>
    ),
    instruction: "Go through the ten doublings one by one.",
    notice: (s) => {
      const n = stepsDone(s);
      return live(n === 10 ? "Ten doublings make 1024, just past 1000. So log 2 is a bit more than 3/10." : n === 3 ? "Three doublings make 8, just short of 10. So log 2 is a bit less than 1/3." : `${doublings(n)}: ${2 ** n}.`);
    },
    enter: [{ to: base({ view: "hops", morph: 1 }), durationMs: 0, holdMs: 500 }, ...HOPS.slice(1)],
    controls: ["n"],
  },
  {
    id: "sum",
    title: "Multiplying becomes adding",
    body: (
      <>
        <p>
          4 is two doublings, and 8 is three. Do one after the other and you have five doublings, 32. So the product 4 · 8 belongs to the sum 2 + 3. That
          works for every pair of positive numbers, because counts of multiplications add up:
        </p>
        <Formula display tex={(c) => `\\log(${c("input", "a")} \\cdot ${c("vector", "b")}) = \\log ${c("input", "a")} + \\log ${c("vector", "b")}`} />
        <p>On the log ruler these counts are lengths. Lay the length of 8 behind the length of 4, and it ends at 32.</p>
      </>
    ),
    instruction: "Choose two other numbers.",
    notice: (s) => live(isSet(s.shift) ? `The two lengths together end at ${tenths(s.a)} · ${tenths(s.b)} = ${productText(s)}.` : "Both lengths are measured from the 1. The second one has to start where the first one ends."),
    enter: [{ to: base({ view: "sum", morph: 1, a: 40, b: 80, shift: 0 }), durationMs: 0, holdMs: 900 }, ...SLIDE.slice(1)],
    controls: ["a", "b"],
  },
  {
    id: "slide",
    title: "The ruler that multiplies",
    body: (
      <p>
        Now take two log rulers. Slide the upper one until its 1 stands at the 3. Look at its 4. It is log 3 + log 4 away from the lower 1, and the number
        at that place is 12. You only slid a ruler, and it multiplied. This tool is a <em>slide rule</em>. With the 1 at 3, you can read off the whole table
        of 3 at once: 6 below the 2, 15 below the 5.
      </p>
    ),
    instruction: "Drag the upper ruler and the reading line, or use the sliders.",
    notice: slideNotice,
    enter: [{ to: base({ view: "slide", morph: 1, a: 30, b: 40, shift: 0 }), durationMs: 0, holdMs: 900 }, ...SLIDE.slice(1)],
    controls: ["a", "b"],
  },
  {
    id: "million",
    title: "The million, without trying",
    body: (
      <p>
        On the last page you doubled 1 cent until it passed $1,000,000. Now you can find the number of days directly. A million dollars is 100,000,000
        cents, which is eight factors of ten. Each of them is worth log₂ 10 ≈ 3.322 doublings. So you need 8 · log₂ 10 ≈ 26.58 doublings. After 26 you
        are still short, and after 27 you are past it.
      </p>
    ),
    instruction: "Add up the factors of ten, one at a time.",
    notice: (s) => {
      const n = stepsDone(s);
      if (n === 0) return live("One cent, and no factor of ten yet.");
      return live(`${n} ${n === 1 ? "factor" : "factors"} of ten: ≈ ${Number((n * DOUBLINGS_PER_TEN).toPrecision(4))} doublings.${n === MILLION ? " The next whole number is 27." : ""}`);
    },
    enter: [{ to: base({ view: "million", morph: 1 }), durationMs: 0, holdMs: 500 }, { to: { n: MILLION }, durationMs: 5200 }],
    controls: ["n"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        How can sliding multiply 3 by 4? The numbers on the rulers don&rsquo;t sit at equal distances. Each one is as far from the 1 as its logarithm says.
        Sliding adds the lengths log 3 and log 4. Adding logarithms means multiplying the numbers, so the sum is the place of <strong>12</strong>. The
        ruler does nothing but add. The marks turn that into multiplication.
      </p>
    ),
    instruction: "Do 3 × 4 once more, then a product of your own.",
    notice: slideNotice,
    enter: [{ to: base({ view: "slide", morph: 1, a: 30, b: 40, shift: 0 }), durationMs: 0, holdMs: 700 }, ...SLIDE.slice(1)],
    controls: ["a", "b"],
  },
];
