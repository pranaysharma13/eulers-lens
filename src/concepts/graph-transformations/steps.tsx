import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { eq, num } from "@/lib/math/terms";
import { addFirst, clock, deg, doubleFirst, formula, hours, initialState, one, spot, today, yesterday, type MoveControl, type MoveState } from "./math";

type Step = GuidedStep<MoveState, MoveControl, keyof MoveState>;

/** Every first keyframe sets every field; steps override what they need. */
const scene = (over: Partial<MoveState>): MoveState => ({ ...initialState, a: 1, b: 1, h: 0, k: 0, t: 9, ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;

export const steps: readonly Step[] = [
  {
    id: "warmer",
    title: "Four degrees warmer",
    body: (
      <>
        <p>
          Call yesterday&rsquo;s temperature at hour t <strong>f(t)</strong>. So f(7) = 11, f(9) = 14 and f(11) = 17. Forget the 2 hours for a moment: say today is only 4 degrees warmer.
        </p>
        <Formula display tex={(c) => `\\text{today at } t = ${c("curve", "f(t)")} + ${c("output", "4")}`} />
        <p>You take yesterday&rsquo;s value and add 4. This happens at every hour, so the whole graph goes up by 4, and its shape stays the same.</p>
      </>
    ),
    instruction: "Change how much warmer today is. Then drag the dot to another time.",
    notice: (s) => live(`At ${clock(s.t)}: ${deg(yesterday(s.t))} yesterday and ${deg(today(s.t, 0, s.k))} today. At every hour the gap is the same: ${deg(s.k)}.`),
    enter: [{ to: scene({ look: "warmer" }), durationMs: 0, holdMs: 600 }, { to: { k: 4 }, durationMs: 1500 }],
    controls: ["k", "t"],
  },
  {
    id: "predict",
    title: "Guess first: where do you look?",
    body: (
      <>
        <p>
          Now the 2 hours. Today does everything yesterday did, but <strong>2 hours later</strong>. You want to know about 9 am today, and all you have is yesterday&rsquo;s list. Which of yesterday&rsquo;s
          times do you look up?
        </p>
        <Predict options={["7 am", "9 am", "11 am"]} testId="predict-time" />
      </>
    ),
    instruction: "Pick an answer, then go on.",
    notice: "Today runs behind yesterday. At 9 am today, what has already happened, and what is still to come?",
    enter: [{ to: scene({ look: "guess" }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "later",
    title: "Later is a minus",
    body: (
      <>
        <p>
          You look up 7 am. What yesterday did at 7, today does at 9. So for any hour t today, go <em>back</em> 2 hours and read yesterday there:
        </p>
        <Formula display tex={(c) => `\\text{today at } t = ${c("curve", "f")}(t - ${c("input", "2")}) + ${c("output", "4")}`} />
        <p>
          The graph moves 2 to the <strong>right</strong>, and the formula says <strong>minus</strong> 2. Both are correct. The minus is where you look. The move to the right is where the value ends up.
        </p>
      </>
    ),
    instruction: "Change how many hours later today comes.",
    notice: (s) => live(`At ${clock(s.t)} today, look back ${hours(s.h)}: yesterday it was ${deg(yesterday(s.t - s.h))} then. With ${one(s.k)} degrees more, that makes ${deg(today(s.t, s.h, s.k))}.`),
    enter: [{ to: scene({ look: "later", k: 4 }), durationMs: 0, holdMs: 700 }, { to: { h: 2 }, durationMs: 1800 }],
    controls: ["h", "t"],
  },
  {
    id: "stretch",
    title: "Taller, or upside down",
    body: (
      <>
        <p>
          Here is a graph with simple corners: (0, 0), (1, 2), (2, 0), (3, −1) and (4, 0). Adding moved a graph up. What does multiplying do? In 2f(x) every height is doubled. The top goes from 2 to 4, and
          the bottom from −1 to −2.
        </p>
        <p>
          Where the height is 0, it stays 0. So the graph is pulled away from the x-axis, and it still crosses the axis in the same places. In −f(x) every height changes its sign: the graph turns upside
          down.
        </p>
      </>
    ),
    instruction: "Change the factor. Try 0.5 and some negative numbers.",
    notice: (s) => live(`Factor ${num(s.a)}: the top (1, 2) goes to ${spot([1, 2 * s.a])}. The zeros at 0, 2 and 4 stay where they are.`),
    enter: [{ to: scene({ look: "stretch" }), durationMs: 0, holdMs: 500 }, { to: { a: 2 }, durationMs: 1200, holdMs: 1100 }, { to: { a: -1 }, durationMs: 1600 }],
    controls: ["a"],
  },
  {
    id: "squeeze",
    title: "Twice as fast is half as wide",
    body: (
      <>
        <p>
          Now put the 2 <em>inside</em>: f(2x). Does the graph get twice as wide? Look at the top. f has its top at 1, so f(2x) has it where 2x is 1. That is at x = 1/2. The whole trip from 0 to 4 is over at
          x = 2.
        </p>
        <p>
          Think of a film at double speed. Everything happens, but in half the time. So a 2 inside <strong>divides</strong> every x by 2, and the heights don&rsquo;t change.
        </p>
      </>
    ),
    instruction: "Change the number in front of x. What does 0.5 do?",
    notice: (s) => live(`In ${formula({ ...s, base: "zigzag" }).replace(/^y (= )?/, "")} the top is at x ${eq(1 / s.b)} and the graph ends at x ${eq(4 / s.b)}. The top is still 2 high.`),
    enter: [{ to: scene({ look: "squeeze" }), durationMs: 0, holdMs: 700 }, { to: { b: 2 }, durationMs: 1700 }],
    controls: ["b"],
  },
  {
    id: "mirror",
    title: "Mirrors and a fold",
    body: (
      <>
        <p>
          A minus outside turned the graph upside down. A minus <em>inside</em>, f(−x), swaps left and right. To get the value at −1 you look up f(1), so the top is now at −1.
        </p>
        <p>
          And |f(x)| takes the size of every height, without its sign. Heights above the axis stay. The dip from 2 to 4 is folded up. The bottom at (3, −1) becomes a second top at (3, 1).
        </p>
      </>
    ),
    instruction: "Switch between the three graphs.",
    notice: "f(−x) changes the x of every point, and |f(x)| changes only the heights below 0. The axis is the mirror both times: first the upright one, then the level one.",
    enter: [{ to: scene({ look: "mirror" }), durationMs: 0, holdMs: 500 }, { to: { turn: 1 }, durationMs: 1300, holdMs: 1300 }, { to: { turn: 0 }, durationMs: 700, holdMs: 400 }, { to: { fold: 1 }, durationMs: 1200 }],
    controls: ["mirror"],
  },
  {
    id: "order",
    title: "Order matters",
    body: (
      <>
        <p>Take two moves: double the heights, and go up by 1. Is it the same whichever you do first? Follow the top, which starts at 2.</p>
        <Formula display tex={(c) => `\\begin{aligned} ${c("output", "2f(x) + 1")}&: \\; 2 \\to 4 \\to 5 \\\\ ${c("secant", "2(f(x) + 1)")}&: \\; 2 \\to 3 \\to 6 \\end{aligned}`} />
        <p>
          The second one doubles the added 1 as well. That is why 2(f(x) + 1) is the same as 2f(x) + 2. The formula tells you the order: outside, the usual rules for calculating hold, so × comes before +.
        </p>
      </>
    ),
    instruction: "Make the moves one at a time.",
    notice: (s) =>
      live(
        s.stage === 0
          ? "No move yet: both graphs are still f, with the top at 2."
          : `Doubling first, the top is now at ${num(doubleFirst(2, s.stage))}. Adding 1 first, it is at ${num(addFirst(2, s.stage))}.`,
      ),
    enter: [{ to: scene({ look: "order" }), durationMs: 0, holdMs: 700 }, { to: { stage: 1 }, durationMs: 1100, holdMs: 1000 }, { to: { stage: 2 }, durationMs: 1100 }],
    controls: ["stage"],
  },
  {
    id: "again",
    title: "You will meet these moves again",
    body: (
      <>
        <p>
          None of this depends on the zigzag. Start with x², the simplest parabola. Move it 2 to the right and 1 down, and you get (x − 2)² − 1, with its lowest point at (2, −1). Every parabola is x²,
          stretched and moved.
        </p>
        <p>
          A wave works the same way. The number in front makes it taller, the one inside makes it faster, and a minus inside makes it come later. Sounds and tides are written like that.
        </p>
      </>
    ),
    instruction: "Drag the dot, change the height, and try the wave.",
    notice: (s) => live(`Now it is ${formula(s)}. The point (0, 0) of the old graph is at ${spot([s.h, s.k])}.`),
    enter: [{ to: scene({ look: "again" }), durationMs: 0, holdMs: 500 }, { to: { h: 2 }, durationMs: 1100, holdMs: 400 }, { to: { k: -1 }, durationMs: 900 }],
    controls: ["base", "a", "h", "k"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <>
        <p>
          At 9 am today it is <strong>15 °C</strong>. Look back 2 hours to 7 am, when it was 11 °C yesterday, and add 4.
        </p>
        <p>
          If you forget the 2 hours, you get 14 + 4 = 18. If you go the wrong way and look up 11 am, you get 17 + 4 = 21. The 4 stands outside and does what you expect. The 2 stands inside, and there
          &ldquo;later&rdquo; means looking back.
        </p>
      </>
    ),
    instruction: "Drag the dot to other times of today.",
    notice: (s) => live(`${clock(s.t)} today: yesterday at ${clock(s.t - s.h)} it was ${deg(yesterday(s.t - s.h))}, so now it is ${deg(today(s.t, s.h, s.k))}.`),
    enter: [{ to: scene({ look: "answer", h: 2, k: 4, t: 9 }), durationMs: 0 }],
    controls: ["t"],
  },
];
