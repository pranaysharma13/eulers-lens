import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { percentOf } from "@/lib/math/exact";
import {
  EVEN_FACES,
  biggestGap,
  chance,
  chanceText,
  listOf,
  mostCommon,
  outcomes,
  tally,
  totalOf,
  wholeTotals,
  withTotal,
  type ProbControl,
  type ProbState,
} from "./math";

type Step = GuidedStep<ProbState, ProbControl, keyof ProbState>;

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<ProbState>): ProbState => ({ mode: "two", event: [], t: 0, showTotals: false, seed: 1, rolls: 0, ...over });

const selected = (s: ProbState, of = 36) => (s.event.length === 0 ? `Nothing is selected right now: ${chanceText(0, of)}.` : `Right now: ${chanceText(s.event.length, of)}.`);

export const steps: readonly Step[] = [
  {
    id: "one-die",
    title: "One die, six outcomes",
    body: (
      <>
        <p>
          A fair die has six faces, and none of them is favored: they are <em>equally likely</em>. So how likely is an even number? Count.
          Three of the six faces are even, so the probability is 3/6, or 1/2. That is the whole idea of this page:
        </p>
        <Formula display tex={(c) => `\\text{probability} = \\frac{${c("area", "\\text{outcomes you want}")}}{\\text{all outcomes}}`} />
      </>
    ),
    instruction: "Tap faces to choose a different event, such as “more than 4”.",
    notice: (s) => <span data-testid="notice-live">An event is just a set of outcomes. {selected(s, 6)}</span>,
    enter: [{ to: base({ mode: "one", event: EVEN_FACES }) }],
    controls: ["pick"],
  },
  {
    id: "two-dice",
    title: "Two dice, 36 outcomes",
    body: (
      <p>
        Now roll two dice. For each of the 6 faces of the first die, the second can show any of its 6 faces. That makes 6 × 6 = 36
        squares, all equally likely. Is &ldquo;a 1 and a 6&rdquo; one outcome or two? Two: (1, 6) and (6, 1). Think of a red die and a
        blue one. Red 1 with blue 6 is a different roll from red 6 with blue 1.
      </p>
    ),
    instruction: "Tap a few squares and read off both dice.",
    notice: (s) => <span data-testid="notice-live">The two outlined squares are different rolls, so each one counts. {selected(s)}</span>,
    enter: [{ to: base({ event: outcomes((a, b) => (a === 1 && b === 6) || (a === 6 && b === 1)) }) }],
    controls: ["pick"],
  },
  {
    id: "diagonals",
    title: "A total is a diagonal",
    body: (
      <p>
        Write the total in every square and look where the 6s are. They lie on a diagonal: one step down adds 1 to the first die, and one
        step left takes 1 from the second, so the total stays the same. There are five of them, so a total of 6 has probability 5/36.
      </p>
    ),
    instruction: "Use the buttons to light up other totals, one at a time or together.",
    notice: (s) => {
      const totals = wholeTotals(s.event);
      return (
        <span data-testid="notice-live">
          Some diagonals are longer than others. {totals && totals.length > 0 && `${totals.length === 1 ? "Total" : "Totals"} ${listOf(totals)}. `}
          {selected(s)}
        </span>
      );
    },
    enter: [{ to: base({ showTotals: true, event: withTotal(6) }) }],
    controls: ["totals", "pick"],
  },
  {
    id: "predict",
    title: "Guess first",
    body: (
      <>
        <p>
          The total can be anything from 2 to 12: eleven different totals. Before you count any squares, go with your gut. If you had to
          bet on one of them, would it matter which one you picked?
        </p>
        <Predict options={["7 is the best bet", "12 is the best bet", "They are all the same"]} testId="predict-total" />
      </>
    ),
    instruction: "Pick your guess, then go on to the next step.",
    notice: <span data-testid="notice-live">Nothing moves in this step. All 36 squares are equally likely; the question is whether the totals are.</span>,
    enter: [{ to: base({ showTotals: true }) }],
    controls: [],
  },
  {
    id: "stack",
    title: "The grid becomes a bar chart",
    body: (
      <p>
        Slide every square to the column of its total. Nothing is added or lost: these are the same 36 squares. Now you can see it. 7 is
        the best bet, with 6 squares, because it is the longest diagonal. Every first roll leaves exactly one second roll that makes 7.
        For 12 there is only one square, the double six.
      </p>
    ),
    instruction: "Tap columns to combine totals, or send the squares back to the grid.",
    notice: (s) => (
      <span data-testid="notice-live">
        The chart is a mirror image: 6 and 8 are equally likely, and so are 2 and 12. {selected(s)}
      </span>
    ),
    enter: [{ to: base({ showTotals: true, event: withTotal(7) }), holdMs: 500 }, { to: { t: 1 }, durationMs: 2200 }],
    controls: ["pick", "stack"],
  },
  {
    id: "rolls",
    title: "Now roll them 600 times",
    body: (
      <p>
        Counting squares is a prediction. Do real rolls listen? Here the computer rolls two dice for you. The bars show how often each
        total came up, and the dashed outlines show what we predicted. After 30 rolls it looks ragged. After 600 the bars sit much closer
        to the outlines. This is one run, not a proof. Why shares settle down like this is the subject of a later page.
      </p>
    ),
    instruction: "Roll again for a new run, or move the slider to see fewer or more rolls.",
    notice: (s) => {
      if (s.rolls === 0) return <span data-testid="notice-live">No rolls yet: only the predictions are drawn.</span>;
      const counts = tally(s.seed, s.rolls);
      const gap = biggestGap(counts, s.rolls);
      const top = mostCommon(counts);
      return (
        <span data-testid="notice-live">
          Run {s.seed}, {s.rolls} rolls: 7 came up {counts[5]} times. That is {percentOf(chance(counts[5], s.rolls)).full.replace("= ", "")} of the rolls, and the prediction is 6/36 ≈
          16.67%. The most common total{top.length > 1 ? "s were" : " was"} {listOf(top)}. The widest gap is at {gap.total}: {gap.points.rel === "≈" && gap.points.den !== 1 ? "≈ " : ""}
          {gap.points.decimal} percentage points.
        </span>
      );
    },
    enter: [{ to: base({ mode: "rolls" }) }, { to: { rolls: 30 }, durationMs: 1000, holdMs: 1600 }, { to: { rolls: 600 }, durationMs: 3200 }],
    controls: ["rolls", "again"],
  },
  {
    id: "a-six",
    title: "At least one six",
    body: (
      <p>
        One roll gives a six with probability 1/6. So do two rolls give 2/6? Look at the squares. The bottom row has a six on the first
        die, and the last column has one on the second. That is 6 + 6 = 12, but the corner square, the double six, is in both. It is one
        outcome, so count it once: 11 squares, 11/36.
      </p>
    ),
    instruction: "Find the corner square that would be counted twice. Then try “doubles” and “first die even”.",
    notice: (s) => <span data-testid="notice-live">11/36 is a little less than 2/6 = 12/36. {selected(s)}</span>,
    enter: [{ to: base({ event: outcomes((a, b) => a === 6 || b === 6) }) }],
    controls: ["pick", "presets"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        Yes, 7 is more likely than 6: six squares against five. The probabilities are 6/36 and 5/36, so the difference is exactly 1/36,
        a single square. It is easy to see which one. A 6 on the first die can still become 7, with a 1, but it can never become 6. Being
        good at probability is mostly being good at counting, and that is where the next page goes.
      </p>
    ),
    instruction: "Tap the columns for 6 and 7 on and off and compare.",
    notice: (s) => {
      const n = (t: number) => s.event.filter((i) => totalOf(i) === t).length;
      return (
        <span data-testid="notice-live">
          6/36 − 5/36 = 1/36. Selected right now: {n(6)} {n(6) === 1 ? "square" : "squares"} with total 6 and {n(7)} with total 7.
        </span>
      );
    },
    enter: [{ to: base({ showTotals: true, t: 1, event: [...withTotal(6), ...withTotal(7)].sort((a, b) => a - b) }) }],
    controls: ["pick", "stack"],
  },
];
