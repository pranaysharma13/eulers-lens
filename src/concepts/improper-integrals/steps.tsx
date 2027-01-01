import Link from "next/link";
import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { eq, num, tidy } from "@/lib/math/terms";
import { LEAF, LEAF_HOUR, areaText, bell, big, cover, gone, initialState, powerText, speed, tail, wholeTail, type EndlessControl, type EndlessState } from "./math";

type Step = GuidedStep<EndlessState, EndlessControl, keyof EndlessState>;

/** Every first keyframe sets every field; steps override what they need. */
const scene = (over: Partial<EndlessState>): EndlessState => ({ ...initialState, ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;
const meters = (v: number) => `${big(v)} m`;
const hour = (s: EndlessState) => `hour ${big(s.b)}`;

export const steps: readonly Step[] = [
  {
    id: "two-snails",
    title: "Two snails",
    body: (
      <p>
        The clock starts at hour 1. At that moment both snails crawl at 1 meter an hour. At hour t the first one has the speed 1/t and the second 1/t². At hour 10 that is a tenth and a
        hundredth of a meter per hour. Neither ever stops. The <strong>area</strong> under a speed is the distance, so watch the two areas grow, and the snails on the road below.
      </p>
    ),
    instruction: "Move the clock from hour 1 to hour 10.",
    notice: (s) => live(`At ${hour(s)} the speeds are ${num(speed(1, s.b))} and ${num(speed(2, s.b))} meters an hour. So far: ${gone(1, s.b)} and ${gone(2, s.b)}.`),
    enter: [{ to: scene({ look: "race", b: 1 }), durationMs: 0, holdMs: 600 }, { to: { b: 10 }, durationMs: 3600 }],
    controls: ["b"],
  },
  {
    id: "predict",
    title: "Guess first: the leaf",
    body: (
      <>
        <p>
          A leaf lies 10 meters ahead. After nine hours the first snail has gone about 2.3 meters, the second 0.9. Both get slower and slower, without end. But they also have all the time in
          the world. Who will reach the leaf?
        </p>
        <Predict options={["Both", "Only the first", "Neither"]} testId="predict-leaf" />
      </>
    ),
    instruction: "Pick an answer, then go on.",
    notice: "Both speeds head to 0, and both areas go on to the right forever. That alone doesn’t settle it.",
    enter: [{ to: scene({ look: "guess", b: 10 }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "the-second",
    title: "The second snail runs into a wall",
    body: (
      <>
        <p>
          Start with the second one. An antiderivative of 1/t² is −1/t. So by hour b it has gone
        </p>
        <Formula display tex={(c) => `${c("output", "\\int_1^b \\frac{1}{t^2}\\,dt")} = 1 - \\frac{1}{b}`} />
        <p>
          That is 0.9 meters by hour 10 and 0.99 by hour 100. It always creeps on, but 1/b is always missing to a full meter. It will never get 1 meter far. Its region is endlessly long, and
          yet it has no more area than a 1-by-1 square.
        </p>
      </>
    ),
    instruction: "Move the clock as far as you like.",
    notice: (s) => live(`By ${hour(s)}: ${gone(2, s.b)}. Missing to 1 meter: ${meters(1 / s.b)}.`),
    enter: [{ to: scene({ look: "square", p: 2, b: 1 }), durationMs: 0, holdMs: 500 }, { to: { b: 100 }, durationMs: 3600 }],
    controls: ["b"],
  },
  {
    id: "the-first",
    title: "The first snail never runs dry",
    body: (
      <>
        <p>
          For 1/t the distance is ln b. Now let the clock double. From hour 2 to 4 the region is twice as wide as from 1 to 2, but half as tall. So it has the same
          area, ln 2 ≈ 0.69. Every doubling adds that piece again. So no leaf is too far away.
        </p>
        <p>For 1/t² each doubling adds only half as much as the last one: 1/2, 1/4, 1/8, … That never gets past 1.</p>
      </>
    ),
    instruction: "Switch between the two snails and compare the pieces.",
    notice: (s) =>
      live(
        s.p === 1
          ? `By ${hour(s)}: ${gone(1, s.b)}. Each full piece has the area ln 2.`
          : `By ${hour(s)}: ${gone(2, s.b)}. Each full piece is half of the one before.`,
      ),
    enter: [{ to: scene({ look: "one", p: 1, b: 1 }), durationMs: 0, holdMs: 500 }, { to: { b: 16 }, durationMs: 3600 }],
    controls: ["pair", "b"],
  },
  {
    id: "to-infinity",
    title: "What “to infinity” means",
    body: (
      <>
        <p>
          You can&rsquo;t add up strips forever. So stop at some b, and ask where the area is heading as b grows. It is the same question as{" "}
          <Link href="/concepts/limits" className="underline underline-offset-4">
            a limit far out
          </Link>
          :
        </p>
        <Formula display tex={(c) => `${c("area", "\\int_1^{\\infty} f(t)\\,dt")} = \\lim_{b\\to\\infty} ${c("area", "\\int_1^b f(t)\\,dt")}`} />
        <p>If the limit is a number, that is the area. For 1/t² it is exactly 1. For 1/t the area grows past every number, so there is no finite area.</p>
      </>
    ),
    instruction: "Push b outward for both curves.",
    notice: (s) => live(`Up to b ${eq(s.b)} the area under ${powerText(s.p, "t")} is ${areaText({ side: "tail", p: s.p, b: s.b })}. ${s.p === 2 ? "It closes in on 1." : "It never settles."}`),
    enter: [{ to: scene({ look: "limit", p: 2, b: 2 }), durationMs: 0, holdMs: 500 }, { to: { b: 1000 }, durationMs: 3600 }],
    controls: ["pair", "b"],
  },
  {
    id: "the-border",
    title: "Where is the border?",
    body: (
      <>
        <p>
          Between 1/t and 1/t² there are many more: 1/tᵖ with any power p. Which ones have a finite tail? Exactly those with p &gt; 1:
        </p>
        <Formula display tex={(c) => `${c("area", "\\int_1^{\\infty} \\frac{1}{t^p}\\,dt")} = \\frac{1}{p-1} \\quad (p > 1)`} />
        <p>
          So 1/t sits right on the border, and it is already endless. At p = 1.1 the whole tail is exactly 10. That snail creeps toward our leaf forever, and never arrives.
        </p>
      </>
    ),
    instruction: "Change p and the clock. The dashed curve is 1/t.",
    notice: (s) => {
      const whole = wholeTail(s.p);
      const now = `p ${eq(s.p)}: by ${hour(s)} the snail has gone ${gone(s.p, s.b)}.`;
      return live(`${now} ${whole === null ? "No leaf is too far for it." : `It never gets farther than ${meters(whole)}.`}`);
    },
    enter: [{ to: scene({ look: "border", p: 2, b: 100 }), durationMs: 0, holdMs: 700 }, { to: { p: 1.1 }, durationMs: 3000 }],
    controls: ["p", "b"],
  },
  {
    id: "spikes",
    title: "Endlessly tall",
    body: (
      <>
        <p>
          A region can also be endless upward. 1/√x has no top near 0, yet its area from 0 to 1 is exactly 2. Below height 1 lies a square with the area 1. Above it stands an arm. Flipped over
          the diagonal, it is the tail of 1/x², with the area 1.
        </p>
        <p>
          1/x is its own mirror image. Its tail is endless, so its spike is too. Here the sides are swapped: a spike is finite only for p &lt; 1.
        </p>
      </>
    ),
    instruction: "Cut the spike off closer to 0. Then switch to 1/x.",
    notice: (s) =>
      live(
        s.p === 1
          ? `For 1/x, the area from ${s.b === 1 ? "1" : `1/${big(s.b).replace("≈ ", "")}`} to 1 is ${areaText(s)}. It grows past every number.`
          : `For 1/√x, the area from ${s.b === 1 ? "1" : `1/${big(s.b).replace("≈ ", "")}`} to 1 is ${areaText(s)}. It closes in on 2.`,
      ),
    enter: [{ to: scene({ look: "spike", side: "spike", p: 0.5, b: 1 }), durationMs: 0, holdMs: 600 }, { to: { b: 10000 }, durationMs: 3800 }],
    controls: ["pair", "b"],
  },
  {
    id: "bigger-curve",
    title: "Hide it under a bigger curve",
    body: (
      <>
        <p>
          <Link href="/concepts/normal-distribution" className="underline underline-offset-4">
            The bell curve
          </Link>{" "}
          e^(−x²/2) goes on forever, and no formula with the usual functions gives its area. Is its tail finite? Compare. From 1 on, x² is at least as big as x, so the bell lies under
          e^(−x/2). That one is easy:
        </p>
        <Formula display tex={(c) => `${c("slope", "\\int_1^{\\infty} e^{-x/2}\\,dx")} = 2e^{-1/2} \\approx 1.213`} />
        <p>So the bell&rsquo;s tail is finite too, and smaller than that. (It is ≈ 0.398.) You don&rsquo;t need its exact area to know this.</p>
      </>
    ),
    instruction: "Drag the point. Where is the bell lower?",
    notice: (s) => {
      const [low, high] = [bell(s.x), cover(s.x)];
      const where = `At x ${eq(s.x)}: bell ${num(low)}, other curve ${num(high)}.`;
      const same = s.x === 0 || s.x === 1;
      return live(`${where} ${same ? "They meet here." : s.x < 1 ? "Before 1 the bell is higher, so we start at 1." : "The bell is lower."}`);
    },
    enter: [{ to: scene({ look: "above", x: 0.5 }), durationMs: 0, holdMs: 700 }, { to: { x: 3 }, durationMs: 2800, holdMs: 300 }, { to: { x: 2 }, durationMs: 900 }],
    controls: ["x"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        Only <strong>the first snail</strong> reaches the leaf. It needs ln b = 10, so b = e¹⁰. That is about 22,025 hours after the start, or two and a half years. The second snail never even gets
        1 meter far. On the graph the two curves look almost the same: both head to 0. What counts is how fast.
      </p>
    ),
    instruction: "Let the clock run.",
    notice: (s) => {
      const d = tail(1, s.b);
      const second = `The second has gone ${gone(2, s.b)}.`;
      if (d >= LEAF) return live(`The first snail reached the leaf at hour ${big(tidy(Math.round(LEAF_HOUR)))}, rounded to the hour. ${second}`);
      return live(`By ${hour(s)} the first snail has gone ${gone(1, s.b)}. ${second}`);
    },
    enter: [{ to: scene({ look: "answer", b: 1 }), durationMs: 0, holdMs: 500 }, { to: { b: 25000 }, durationMs: 5000 }],
    controls: ["b"],
  },
];
