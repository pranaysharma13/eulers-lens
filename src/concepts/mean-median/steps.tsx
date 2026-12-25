import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { LONG_AXIS, SHORT_AXIS, distanceOf, distanceText, dollars, eqMoney, meanOf, medianOf, sum, type MMControl, type MMState } from "./math";

type Step = GuidedStep<MMState, MMControl, keyof MMState>;

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<MMState>): MMState => ({
  values: [10, 20, 60],
  axis: SHORT_AXIS,
  share: 0,
  showMean: false,
  showMedian: false,
  showDistances: false,
  ...over,
});

const NINE = [20, 20, 20, 20, 20, 20, 20, 20, 20];
const inOrder = (v: readonly number[]) => [...v].sort((a, b) => a - b);

export const steps: readonly Step[] = [
  {
    id: "share",
    title: "Share it out",
    body: (
      <p>
        Three friends have $10, $20 and $60. Each dot is one friend, and it sits at the amount they have. Now they put all the
        money on the table and split it evenly. That is $90 between three people, so everyone gets $30. This even share is the{" "}
        <em>mean</em>, the number most people call the average.
      </p>
    ),
    instruction: "Watch the dots slide to the same amount, then give the money back and share it again.",
    notice: (s) => (
      <span data-testid="notice-live">
        The total never changes: ${sum(s.values)} before and after. {s.share === 1 ? "Right now everyone has $30." : s.share === 0 ? "Right now everyone has their own money." : "Right now the money is on the move."}
      </span>
    ),
    enter: [{ to: base({}), holdMs: 700 }, { to: { share: 1, showMean: true }, durationMs: 1600 }],
    controls: ["share"],
  },
  {
    id: "balance",
    title: "The mean is where it balances",
    body: (
      <p>
        Give the money back and think of the line as a plank, with every dot weighing the same. Where would you put the support so
        that it doesn&rsquo;t tip? At the mean. The two dots on the left are 20 and 10 away from it, and the one on the right is 30
        away. One far dot can hold up two near ones.
      </p>
    ),
    instruction: "Drag any dot and watch the triangle move to keep the balance.",
    notice: (s) => (
      <span data-testid="notice-live">
        Count left as minus and right as plus, and the distances always cancel out:{" "}
        {inOrder(s.values).map((v) => distanceText(distanceOf(v, s.values))).join(", ")} add up to exactly 0. Now the mean {eqMoney(meanOf(s.values))}.
      </span>
    ),
    enter: [{ to: base({ showMean: true, showDistances: true }) }],
    controls: ["drag"],
  },
  {
    id: "middle",
    title: "The one in the middle",
    body: (
      <p>
        Here is a different idea of the center. Line the friends up from poorest to richest and ask the one in the middle. With $10,
        $20 and $60 that is $20, the <em>median</em>. Now a fourth friend joins with $30, and there are two in the middle, $20 and
        $30. Then the median is halfway between them: $25. Nobody has exactly $25, and that is fine.
      </p>
    ),
    instruction: "Drag the dots past each other and watch when the dashed line moves and when it doesn’t.",
    notice: (s) => {
      const v = inOrder(s.values);
      return (
        <span data-testid="notice-live">
          In order: {v.map(dollars).join(", ")}. The two in the middle are {dollars(v[1])} and {dollars(v[2])}, so the median {eqMoney(medianOf(s.values))}.
        </span>
      );
    },
    enter: [{ to: base({ values: [10, 20, 60, 30], showMedian: true }) }],
    controls: ["drag"],
  },
  {
    id: "predict",
    title: "Guess first",
    body: (
      <>
        <p>
          Now the question. Nine friends have $20 each, so the mean is $20 and the median is $20. A tenth friend is on the way,
          with $200 in their pocket. What happens to the two numbers when they join?
        </p>
        <Predict options={["Both go up", "Only the mean goes up", "Only the median goes up"]} testId="predict-join" />
      </>
    ),
    instruction: "Pick your guess, then go on to the next step.",
    notice: <span data-testid="notice-live">Nothing moves in this step. All nine dots are at $20, and so are both markers.</span>,
    enter: [{ to: base({ values: NINE, showMean: true, showMedian: true }) }],
    controls: [],
  },
  {
    id: "outlier",
    title: "One dot moves the mean",
    body: (
      <p>
        The mean jumps to $38 and the median doesn&rsquo;t move at all. The even share has to split the new friend&rsquo;s money too:
        $380 between ten people. But in the line from poorest to richest, the two in the middle are still people with $20. Look
        where $38 is: nobody is there.
      </p>
    ),
    instruction: "Drag the tenth friend back and forth and watch which marker follows.",
    notice: (s) => (
      <span data-testid="notice-live">
        Right now the total is ${sum(s.values)}, so the mean {eqMoney(meanOf(s.values))}, and the median {eqMoney(medianOf(s.values))}.
      </span>
    ),
    enter: [{ to: base({ values: [...NINE, 20], showMean: true, showMedian: true }), holdMs: 500 }, { to: { values: [...NINE, 200] }, durationMs: 1800 }],
    controls: ["drag"],
  },
  {
    id: "further",
    title: "How far can it go?",
    body: (
      <p>
        Give the tenth friend $1000. The line has to stretch to fit, and the mean climbs to $118, almost six times what the other
        nine have. The median? Still $20. You could go to a million and it wouldn&rsquo;t notice. One single dot can put the mean
        anywhere it likes, but to move the median here you would have to change several people, not one.
      </p>
    ),
    instruction: "Drag the tenth friend anywhere on the longer line.",
    notice: (s) => (
      <span data-testid="notice-live">
        A dot like this, far from the rest, is called an <em>outlier</em>. Right now the mean {eqMoney(meanOf(s.values))} and the median {eqMoney(medianOf(s.values))}.
      </span>
    ),
    enter: [
      { to: base({ values: [...NINE, 200], showMean: true, showMedian: true }), holdMs: 500 },
      { to: { values: [...NINE, 1000], axis: LONG_AXIS }, durationMs: 2200 },
    ],
    controls: ["drag"],
  },
  {
    id: "which",
    title: "Which one should you use?",
    body: (
      <>
        <p>
          That depends on what you want to know. If the total matters, use the mean, because it still contains the total: ten
          friends with a mean of $38 have $380 together. If you want to know about a person in the middle, use the median. That is
          why house prices and salaries are often given as medians: a few huge ones would pull the mean up.
        </p>
        <Formula display tex={(c) => `${c("output", "\\text{mean}")} \\times n = \\text{total}`} />
      </>
    ),
    instruction: "Share the money out evenly, then give it back.",
    notice: (s) => (
      <span data-testid="notice-live">
        10 × $38 = $380, the total. The median can&rsquo;t tell you that: 10 × $20 is only $200. {s.share === 1 ? "Right now the money is shared out: ten people with $38 each." : "Right now everyone has their own money."}
      </span>
    ),
    enter: [{ to: base({ values: [...NINE, 200], showMean: true, showMedian: true }) }],
    controls: ["share"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        No, $38 isn&rsquo;t a fair picture of a typical friend. The sum is right, but nine out of ten have only $20, and one friend
        nearly doubled the mean. The median, $20, describes them much better. So when someone tells you an average, ask which one it
        is. And ask one more thing: how far are the values spread out around it? That is the next page.
      </p>
    ),
    instruction: "Try to make the mean and the median agree again.",
    notice: (s) => {
      const [m, d] = [meanOf(s.values), medianOf(s.values)];
      const gap = m.value - d.value;
      return (
        <span data-testid="notice-live">
          The mean {eqMoney(m)} and the median {eqMoney(d)}.{" "}
          {gap === 0 ? "They agree." : gap > 0 ? "The mean is higher: dots far to the right pull it that way." : "The mean is lower: dots far to the left pull it that way."}
        </span>
      );
    },
    enter: [{ to: base({ values: [...NINE, 200], showMean: true, showMedian: true }) }],
    controls: ["drag"],
  },
];
