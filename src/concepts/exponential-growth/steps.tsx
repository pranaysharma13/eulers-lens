import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { FIND_HALF, amount, compareBig, firstDouble, firstShown, halfText, initialState, lineAt, lineText, pace, powerOfTwo, squareOfHalf, stepsDone, sup, valueAt, valueText, type GrowthControl, type GrowthState } from "./math";

type Step = GuidedStep<GrowthState, GrowthControl, keyof GrowthState>;

/** One cent, doubled every day. Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<GrowthState>): GrowthState => ({ ...initialState, start: 0.01, factor: 2, n: 0, to: 10, curve: false, unit: "days", money: true, ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;
const doublings = (n: number) => `${n} ${n === 1 ? "doubling" : "doublings"}`;

const race = (s: GrowthState) => {
  const n = stepsDone(s);
  const ahead = compareBig(valueAt(s, n), lineAt(s, n)) > 0;
  return `Day ${n}: ${valueText(s, n).text} from the cent, ${lineText(s, n)} from the daily payment. ${ahead ? "The cent is ahead." : "The payment is ahead."}`;
};

const rate = (s: GrowthState) => {
  const p = pace(s.factor)!;
  const n = stepsDone(s);
  const first = firstDouble(s.factor);
  const now = amount(valueAt(s, n));
  if (n < first) return `After ${n} years: ${now.rel === "≈" ? "≈ " : ""}${now.text} times the start. Not double yet.`;
  return `The curve reaches double after ≈ ${p.steps.toPrecision(4)} years. If the interest is added once a year, year ${first} is the first with at least double.`;
};

export const steps: readonly Step[] = [
  {
    id: "doubling",
    title: "Doubling, drawn",
    body: (
      <p>
        Day 0: you have 1 cent. Every day after that, the amount doubles: 2 cents, 4, 8, 16. In the picture the first bars are so low that you can hardly
        see them. After ten days you have $10.24. That doesn&rsquo;t look like the road to a million. But compare any bar with the one before it. It is
        always twice as high, so the climb itself gets steeper all the time.
      </p>
    ),
    instruction: "Move the day, and watch what one more doubling adds.",
    notice: (s) => {
      const n = stepsDone(s);
      return live(n === 0 ? "Day 0: 1 cent, and no doubling yet." : `The last doubling added ${valueText(s, n - 1).text}, as much as you had the day before.`);
    },
    enter: [{ to: base({ top: 12 }), durationMs: 0, holdMs: 500 }, { to: { n: 10 }, durationMs: 4200 }],
    controls: ["n"],
  },
  {
    id: "count",
    title: "An exponent counts",
    body: (
      <>
        <p>
          Writing 2 · 2 · 2 · 2 · 2 is tiring, so we write 2⁵. The small 5 is the <em>exponent</em>. It counts how many times you multiply by 2: 2⁵ = 32.
        </p>
        <p>Now double three times, then four times more. That is seven doublings in all. So multiplying powers of the same number adds the counts:</p>
        <Formula display tex={(c) => `2^{${c("output", "3")}} \\cdot 2^{${c("area", "4")}} = 2^{${c("output", "3")} + ${c("area", "4")}} = 2^7`} />
      </>
    ),
    instruction: "Choose the size of both groups.",
    notice: (s) => {
      const n = stepsDone(s);
      const all = s.split + s.rest;
      return live(n >= all ? `${s.split} + ${s.rest} = ${all}: 2${sup(s.split)} · 2${sup(s.rest)} = ${2 ** s.split} · ${2 ** s.rest} = ${2 ** all}, which is 2${sup(all)}.` : `So far: ${doublings(n)}, 2${sup(n)} = ${2 ** n}.`);
    },
    enter: [{ to: base({ view: "chain", start: 1, money: false, unit: "steps", split: 3, rest: 4 }), durationMs: 0, holdMs: 400 }, { to: { n: 7 }, durationMs: 4200 }],
    controls: ["groups"],
  },
  {
    id: "predict",
    title: "Guess first: which would you take?",
    body: (
      <>
        <p>
          Two offers. The first pays you $1000 every day, starting on day 1. The second gives you 1 cent on day 0 and doubles it every day. By day 10 the
          first offer has paid $10,000, and the cent has become $10.24. From when on does the doubled cent stay ahead?
        </p>
        <Predict options={["Within two weeks", "In the fourth week", "Only after two months"]} testId="predict-race" />
      </>
    ),
    instruction: "Pick an answer, then go on to see it happen.",
    notice: "Day 10: $10,000 against $10.24. The daily payment is almost a thousand times as much.",
    enter: [{ to: base({ line: 1000, n: 10, top: 12000 }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "race",
    title: "Day 22, and only just",
    body: (
      <p>
        In the fourth week. On day 21 the cent has become $20,971.52, and the payments add up to $21,000. The cent is $28.48 short. One day later it has
        doubled to $41,943.04, and the payments have only reached $22,000. From then on the line never catches up: it adds $1000 a day, while the cent
        adds as much as it already has.
      </p>
    ),
    instruction: "Go back to day 14 and walk forward day by day.",
    notice: (s) => live(race(s)),
    enter: [{ to: base({ line: 1000, from: 14, to: 22, n: 14, top: 45000 }), durationMs: 0, holdMs: 600 }, { to: { n: 21 }, durationMs: 4200, holdMs: 1200 }, { to: { n: 22 }, durationMs: 1000 }],
    controls: ["n"],
  },
  {
    id: "backward",
    title: "Going backward",
    body: (
      <>
        <p>
          One step forward doubles. So one step back must halve. Start at 2³ = 8 and walk back: 4, 2, 1. That last one is 2⁰, because you have doubled zero
          times. It is 1, not 0. Keep walking. The next step gives 1/2, and its exponent is −1. After three steps below zero you are at 1/8:
        </p>
        <Formula display tex={(c) => `2^{${c("input", "-3")}} = ${c("output", "\\frac{1}{2^3} = \\frac{1}{8}")}`} />
      </>
    ),
    instruction: "Walk back from 3 to −3.",
    notice: (s) => {
      const n = firstShown(s);
      return live(n === 3 ? "2³ = 8. Each step to the left halves the bar." : `2${sup(n)} = ${powerOfTwo(n)}, half of ${powerOfTwo(n + 1)}. ${n < 0 ? "A negative exponent makes a fraction, not a negative number." : "Each step to the left halves."}`);
    },
    enter: [{ to: base({ start: 1, money: false, unit: "steps", from: -3, to: 3, n: 3, lo: 3, top: 8 }), durationMs: 0, holdMs: 700 }, { to: { lo: -3 }, durationMs: 4200 }],
    controls: ["lo"],
  },
  {
    id: "half",
    title: "Half a step",
    body: (
      <p>
        One step takes you from 1 to 2. What should half a step do? 1.5 is halfway, so try &ldquo;times 1.5&rdquo;. But two half steps must make one whole
        step, and 1.5 · 1.5 = 2.25. That is too much. You need a number that gives exactly 2 when multiplied by itself: √2 ≈ 1.414. So half a step is 2
        to the power 1/2, which is √2. Filling in more and more steps like this gives a smooth curve.
      </p>
    ),
    instruction: "Look for the factor yourself, then use √2.",
    notice: (s) => {
      if (s.root) return live("√2 · √2 = 2 exactly. Two half steps make one whole step.");
      const q = squareOfHalf(s);
      return live(`${halfText(s)} · ${halfText(s)} ${q.rel} ${q.decimal}: ${q.num > 2 * q.den ? "too much" : "not enough"} for one whole step.`);
    },
    enter: [{ to: base({ view: "half", start: 1, money: false, unit: "steps" }), durationMs: 0 }, ...FIND_HALF],
    controls: ["half"],
  },
  {
    id: "rate",
    title: "Any rate",
    body: (
      <>
        <p>
          Growth doesn&rsquo;t have to double. Say your savings earn 5% a year. After one year you have what you had, plus 5% of it: 1.05 times as much. The
          next year multiplies again, so the factor after n years is
        </p>
        <Formula display tex={(c) => `${c("vector", "1.05")}^{\\,${c("input", "n")}}`} />
        <p>
          If you got 5% of the starting amount each year, doubling would take 20 years. Multiplying is faster, because the interest earns interest too: the smooth curve
          doubles after ≈ 14.21 years.
        </p>
      </>
    ),
    instruction: "Change the rate and see when the curve reaches double.",
    notice: (s) => live(rate(s)),
    enter: [{ to: base({ start: 1, factor: 1.05, money: false, unit: "years", to: 20, top: 5, goal: 2, curve: true }), durationMs: 0, holdMs: 500 }, { to: { n: 20 }, durationMs: 4500 }],
    controls: ["rate"],
  },
  {
    id: "shrink",
    title: "Shrinking works the same way",
    body: (
      <p>
        A factor below 1 makes things smaller. Suppose half of a medicine leaves your body in every step of time. You start with 100 mg, then have 50, 25,
        12.5. The time for one such step is called the <em>half-life</em>. The losses get smaller along with what is left, and half of something is never
        nothing. So in this model the amount gets as close to 0 as you like but never reaches it.
      </p>
    ),
    instruction: "Go on to step 10.",
    notice: (s) => {
      const n = stepsDone(s);
      const v = amount(valueAt(s, n));
      return live(`After ${n} ${n === 1 ? "half-life" : "half-lives"}: ${v.rel === "≈" ? "≈ " : ""}${v.text} mg are left${n >= 7 ? ", less than 1% of the start" : ""}.`);
    },
    enter: [{ to: base({ start: 100, factor: 0.5, money: false, unit: "steps", top: 100 }), durationMs: 0, holdMs: 500 }, { to: { n: 7 }, durationMs: 3800 }],
    controls: ["n"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        After 26 doublings the cent has become $671,088.64. That is still short of a million. One more doubling makes $1,342,177.28. So the answer is{" "}
        <strong>27 doublings</strong>, less than a month. Half of that money arrives on the very last day. But could you have found the 27 without trying every day? Counting multiplications is what logarithms do, and they are the next page.
      </p>
    ),
    instruction: "Step from day 20 to day 27.",
    notice: (s) => {
      const n = stepsDone(s);
      return live(`After ${n} doublings: ${valueText(s, n).text}. ${n >= 27 ? "More than a million, for the first time." : "Not a million yet."}`);
    },
    enter: [{ to: base({ from: 20, to: 27, n: 20, top: 1400000, goal: 1000000 }), durationMs: 0, holdMs: 500 }, { to: { n: 27 }, durationMs: 4200 }],
    controls: ["n"],
  },
];
