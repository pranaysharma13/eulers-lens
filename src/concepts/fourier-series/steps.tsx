import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { about, amount, average, initialState, isWhole, oddSeries, overshootText, peak, sinName, waveNumber, waves, type FourierControl, type FourierState } from "./math";

type Step = GuidedStep<FourierState, FourierControl, keyof FourierState>;

/** The square wave of the question. Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<FourierState>): FourierState => ({ ...initialState, n: 1, ...over });

const live = (text: string) => <span data-testid="notice-live">{text}</span>;
const topOf = (s: FourierState) => (isWhole(s.n) ? `With ${waves(s.n)}, the highest point is ${about(peak(s.target, s.n))}.` : "Another wave is on its way in.");

export const steps: readonly Step[] = [
  {
    id: "one",
    title: "One smooth wave",
    body: (
      <p>
        The dashed line is the signal. It is 1 for a while, jumps to −1, stays there, and jumps back. This shape is called a <em>square wave</em>, and here
        one round takes 2π. Start with one sine wave at the same pace, with height 4/π ≈ 1.273. It is on the right side of zero, but
        it is much too round. The bar below the graph shows how much of this wave is used.
      </p>
    ),
    instruction: "Compare the orange wave with the dashed one. Where is it too high, and where too low?",
    notice: "The sine wave is too low near the jumps and too high in the middle. The next wave has to push down in the middle and up at the sides.",
    enter: [{ to: base({}), durationMs: 0 }],
    controls: [],
  },
  {
    id: "two",
    title: "Add a faster one",
    body: (
      <p>
        Now add sin 3x. It wiggles three times as fast, and it gets a third of the height: 4/(3π) ≈ 0.4244. In the middle of the flat part, sin 3x points down, so it presses the
        hump down. On both sides it points up and fills the shoulders. The sum is still perfectly smooth, but it already looks more like the signal. Then sin 5x, with a fifth
        of the height, repairs what is left.
      </p>
    ),
    instruction: "Watch the second wave grow in. Then add a few more yourself.",
    notice: (s) => live(`Each new wave is faster and smaller, and it flattens the top a little more. ${topOf(s)}`),
    enter: [{ to: base({}), durationMs: 0, holdMs: 600 }, { to: { n: 2 }, durationMs: 2600 }],
    controls: ["n"],
  },
  {
    id: "predict",
    title: "Guess first: the bump beside the jump",
    body: (
      <>
        <p>
          Here are ten waves, up to sin 19x. Most of the top is nearly flat now, and the sides are steep. But right beside each jump the sum shoots past 1, and only then it settles
          down. Ten waves are not many. Suppose you add forty more.
        </p>
        <Predict options={["The bump shrinks away", "It stays about as tall", "It grows taller"]} testId="predict-bump" />
      </>
    ),
    instruction: "Pick an answer, then go on to add the waves.",
    notice: "Look at the first bump after a jump. It is the tallest one, and the bumps after it get smaller and smaller.",
    enter: [{ to: base({ n: 2 }), durationMs: 0 }, { to: { n: 10 }, durationMs: 2600 }],
    controls: [],
  },
  {
    id: "bump",
    title: "It moves, but it stays",
    body: (
      <p>
        Close up at one jump, you can see what forty more waves do. The bump gets narrower and moves toward the jump. Its height hardly changes: it settles at ≈ 1.179, the dotted line. The
        jump from −1 to 1 has height 2, so the sum shoots over by about 9% of the jump, however many waves you add. The error is only
        squeezed into an ever thinner strip beside the jump.
      </p>
    ),
    instruction: "Watch the bump while the number of waves goes from 10 to 50. Then move the slider yourself.",
    notice: (s) => live(`${topOf(s)}${isWhole(s.n) ? ` That is ${overshootText(s.target, s.n)} of the jump too high.` : ""}`),
    enter: [{ to: base({ n: 10 }), durationMs: 0, holdMs: 500 }, { to: { zoom: 1 }, durationMs: 1800, holdMs: 900 }, { to: { n: 50 }, durationMs: 5000 }],
    controls: ["n", "zoom"],
  },
  {
    id: "average",
    title: "How much of each wave?",
    body: (
      <p>
        Where do the heights come from? To find how much of a wave hides in a signal, multiply the two and average. Try it with the signal sin 3x. Tested
        with sin 2x, the product is above and below zero equally much, and the average is exactly 0. Tested with itself, the product is never negative, and the average is 1/2. This is the dot product again: sine waves of different speeds are
        like arrows at right angles.
      </p>
    ),
    instruction: "Change the test wave. For which k is the average not 0?",
    notice: (s) => live(`sin 3x times ${sinName(s.k)}: the average is ${average("sine", s.k).full.replace(/^= /, "exactly ")}. Only the matching wave gives an answer, and since that is 1/2, you double the average to get the amount.`),
    enter: [
      { to: base({ view: "average", target: "sine", k: 2 }), durationMs: 0, holdMs: 3500 },
      { to: { k: 3 }, durationMs: 0 },
    ],
    controls: ["k"],
  },
  {
    id: "odd",
    title: "Only odd waves",
    body: (
      <>
        <p>
          Now test the square wave. With sin x, sin 3x, sin 5x and so on, one bump always stays without a partner, and the doubled average is 4/(kπ). With sin 2x the bumps pair up and cancel, and so they do for every even k. That is why the bars had gaps, and the sum S(x) has only odd waves:
        </p>
        <Formula display tex={(c) => `\\begin{aligned}${c("output", "S(x)")} = ${c("area", "\\frac{4}{\\pi}")}\\Bigl(&\\sin x + \\tfrac13\\sin 3x\\\\ &+ \\tfrac15\\sin 5x + \\cdots\\Bigr)\\end{aligned}`} />
      </>
    ),
    instruction: "Move k from 1 to 12 and watch which products cancel.",
    notice: (s) => live(`${sinName(s.k)}: the average is ${average("square", s.k).short.replace(/^= /, "exactly ")}, so the amount is ${amount("square", s.k).full.replace(/^= /, "")}.`),
    enter: [
      { to: base({ view: "average", k: 1 }), durationMs: 0, holdMs: 2200 },
      { to: { k: 3 }, durationMs: 0, holdMs: 2200 },
      { to: { k: 2 }, durationMs: 0 },
    ],
    controls: ["k"],
  },
  {
    id: "pi",
    title: "A number out of nowhere",
    body: (
      <>
        <p>
          Look at x = π/2, the middle of the flat top. There sin x is 1, sin 3x is −1, sin 5x is 1, and so on. The signal is 1 there, and the bumps are far away. So 4/π times 1 − 1/3 + 1/5 − … has to close in on 1, and that means:
        </p>
        <Formula display tex="1 - \frac13 + \frac15 - \frac17 + \cdots = \frac{\pi}{4}" />
        <p>Odd numbers only, no circle in sight, and out comes π.</p>
      </>
    ),
    instruction: "Add waves and watch the dot at x = π/2 go up and down around 1.",
    notice: (s) =>
      live(
        isWhole(s.n)
          ? `${s.n === 1 ? "One term gives 1" : `${s.n} terms of 1 − 1/3 + 1/5 − … give ${about(oddSeries(s.n))}`}, and π/4 is ≈ 0.7854. The sums take turns: one too large, the next too small.`
          : "Another term is on its way in.",
      ),
    enter: [{ to: base({ middle: true }), durationMs: 0, holdMs: 600 }, { to: { n: 10 }, durationMs: 4000 }],
    controls: ["n"],
  },
  {
    id: "others",
    title: "Other shapes, other bars",
    body: (
      <p>
        The same recipe works for other shapes. A <em>sawtooth</em> slides down and jumps back up. It uses every wave, with amounts 2/(kπ), and it has the bump too. A <em>triangle</em> wave has corners but no jump. Its amounts are 8/(k²π²)
        for odd k, with alternating signs, so they shrink with the square of k. Five waves are almost enough, and there is no bump at all. The smoother the shape, the faster its bars shrink.
      </p>
    ),
    instruction: "Switch between the shapes and compare their bars.",
    notice: (s) => {
      const n = Math.floor(s.n + 1e-9);
      const k = waveNumber(s.target, n);
      return live(`${topOf(s)} The amount of ${sinName(k)} is ${amount(s.target, k).full.replace(/^= /, "")}.`);
    },
    enter: [{ to: base({ target: "triangle" }), durationMs: 0, holdMs: 600 }, { to: { n: 5 }, durationMs: 3000 }],
    controls: ["target", "n"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        Can you build the signal out of sine waves? Almost. Pick any spot away from the jumps, and enough waves bring the sum as close to the signal as you like. But every sum of finitely many
        sine waves is smooth, so it never really jumps. And beside each jump it always shoots over, by about 9% of the jump. Adding waves makes that strip thinner, not flatter.
      </p>
    ),
    instruction: "Watch the signal being built once more, then go to Explore and set the bars yourself.",
    notice: (s) => live(`Smooth pieces can draw a shape that looks anything but smooth. ${topOf(s)}`),
    enter: [{ to: base({}), durationMs: 0, holdMs: 500 }, { to: { n: 50 }, durationMs: 6000 }],
    controls: ["n", "zoom"],
  },
];
