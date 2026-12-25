import Link from "next/link";
import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { areaOf, capital, cm, crowdSize, gapText, oneIn, regionText, withCommas, zText, type NormalControl, type NormalState } from "./math";

type Step = GuidedStep<NormalState, NormalControl, keyof NormalState>;

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<NormalState>): NormalState => ({ view: "curve", n: 100, mu: 170, sigma: 10, side: "between", lo: 160, hi: 180, lock: null, shade: true, value: true, zAxis: false, wide: 0, cut: 190, ...over });

/** "Between 170 and 180 cm: ≈ 34.13% of the area, …" */
const areaLine = (s: NormalState) => `${capital(regionText(s))}: ${areaOf(s).text} of the area${oneIn(areaOf(s).value) ? `, ${oneIn(areaOf(s).value)}` : ""}.`;

export const steps: readonly Step[] = [
  {
    id: "hill",
    title: "A hill made of bars",
    body: (
      <p>
        Before the heights, look at coins. These bars show how likely each number of heads is in 10 flips, then in 30, then in 100. The more
        flips, the finer the steps, and the bars settle onto one smooth curve: the normal curve. It often turns up when many small, independent
        chances add up. A later page explains why.
      </p>
    ),
    instruction: "Switch between 10, 30 and 100 flips.",
    notice: (s) => (
      <span data-testid="notice-live">
        {s.n} flips: the biggest gap between a bar and the curve is {gapText(s.n)} of the tallest bar.
      </span>
    ),
    enter: [
      { to: base({ view: "flips", n: 10 }), holdMs: 1500 },
      { to: { n: 30 }, durationMs: 0, holdMs: 1500 },
      { to: { n: 100 }, durationMs: 0 },
    ],
    controls: ["flips"],
  },
  {
    id: "shape",
    title: "Move it, widen it",
    body: (
      <>
        <p>
          Two numbers fix a normal curve. The mean μ says where the top is. The standard deviation σ says how wide it is. Now the curve stands
          for heights in a town:
        </p>
        <Formula display tex={(c) => `${c("curve", "f(x)")} = \\frac{1}{${c("vector", "\\sigma")}\\sqrt{2\\pi}}\\, e^{-(x - ${c("output", "\\mu")})^2 / (2${c("vector", "\\sigma")}^2)}`} />
        <p>Don&rsquo;t memorize it. Notice that only μ and σ can change.</p>
      </>
    ),
    instruction: "Move both sliders and watch the top of the curve.",
    notice: (s) => (
      <span data-testid="notice-live">
        Mean {cm(s.mu)} cm, SD {cm(s.sigma)} cm. A wider curve has to be lower, because the area under it always stays the same.
      </span>
    ),
    enter: [
      { to: base({ shade: false, wide: 1 }) },
      { to: { mu: 178 }, durationMs: 900 },
      { to: { mu: 170 }, durationMs: 900 },
      { to: { sigma: 5 }, durationMs: 1000 },
      { to: { sigma: 15 }, durationMs: 1400 },
      { to: { sigma: 10 }, durationMs: 800 },
    ],
    controls: ["shape"],
  },
  {
    id: "area",
    title: "Area is probability",
    body: (
      <p>
        What does the curve tell you? The area under it between two heights is the share of adults between them. The whole area is 1, which is
        everybody. It is the same idea as on{" "}
        <Link href="/concepts/integral-as-area" className="underline underline-offset-4">
          the integral page
        </Link>
        . A single exact height, such as 175 cm to the last atom, has no width and so no area. Only ranges get a share.
      </p>
    ),
    instruction: "Drag the two bounds, then push them together.",
    notice: (s) => <span data-testid="notice-live">{areaLine(s)}</span>,
    enter: [{ to: base({ lo: 170, hi: 180 }) }],
    controls: ["bounds"],
  },
  {
    id: "predict",
    title: "Guess first",
    body: (
      <>
        <p>
          Most people are not far from the mean. But how many? The shaded part runs from 160 to 180 cm: one standard deviation down and
          one up. What share of the adults is in there?
        </p>
        <Predict options={["About 50%", "About 68%", "About 95%"]} testId="predict-within" />
      </>
    ),
    instruction: "Pick your guess, then go on to the next step.",
    notice: <span data-testid="notice-live">The curve is highest here, so this part holds more than its width suggests.</span>,
    enter: [{ to: base({ value: false }) }],
    controls: [],
  },
  {
    id: "rule",
    title: "68, 95, 99.7",
    body: (
      <p>
        About 68.27%, so roughly two out of three. Go two standard deviations each way and you have about 95.45%. With three it is about 99.73%,
        nearly everyone. People remember this as 68, 95, 99.7. So on a normal curve, a value more than two standard deviations out is unusual, and
        one beyond three is rare.
      </p>
    ),
    instruction: "Compare one, two and three standard deviations.",
    notice: (s) => (
      <span data-testid="notice-live">
        {capital(regionText(s))}: {areaOf(s).text}. {s.lock === 3 ? "Hardly anything is left outside." : "The rest is split evenly between the two sides."}
      </span>
    ),
    enter: [{ to: base({ lock: 1 }), holdMs: 1200 }, { to: { lock: 2 }, durationMs: 1200, holdMs: 1200 }, { to: { lock: 3 }, durationMs: 1200, holdMs: 1200 }, { to: { lock: 1 }, durationMs: 1200 }],
    controls: ["sds"],
  },
  {
    id: "z",
    title: "One curve for all of them",
    body: (
      <>
        <p>
          Another town has another mean and another spread. Do you need new percentages? No. Every normal curve is the same one, moved and
          stretched. So measure in standard deviations from the mean. That number is called z:
        </p>
        <Formula display tex={(c) => `${c("vector", "z")} = \\frac{${c("input", "x")} - ${c("output", "\\mu")}}{${c("vector", "\\sigma")}}`} />
        <p>In every town, about 68.27% lie between z = −1 and z = 1.</p>
      </>
    ),
    instruction: "Change the mean and the standard deviation, and watch the share.",
    notice: (s) => (
      <span data-testid="notice-live">
        Mean {cm(s.mu)} cm, SD {cm(s.sigma)} cm: {areaOf(s).text} {regionText(s)}. The bounds move, the share doesn&rsquo;t.
      </span>
    ),
    enter: [{ to: base({ lock: 1, zAxis: true, wide: 1 }), holdMs: 700 }, { to: { mu: 176, sigma: 6 }, durationMs: 1800 }],
    controls: ["shape"],
  },
  {
    id: "tail",
    title: "The tail",
    body: (
      <p>
        Back to our town. 190 cm is 20 cm above the mean, which is two standard deviations: z = 2. About 95.45% of adults are within two standard
        deviations, so about 4.55% are outside. The curve is symmetric, so half of those are the short ones and half are the tall ones. That
        leaves about 2.275% above 190 cm.
      </p>
    ),
    instruction: "Drag the bound and find out how rare your own height would be here.",
    notice: (s) => (
      <span data-testid="notice-live">
        {cm(s.lo)} cm is {zText(s.lo, s.mu, s.sigma)}. {areaLine(s)}
      </span>
    ),
    enter: [{ to: base({ lock: 2, zAxis: true }), holdMs: 1300 }, { to: { lock: null, side: "above", lo: 190, hi: 200 }, durationMs: 0 }],
    controls: ["bounds"],
  },
  {
    id: "rare",
    title: "Ten centimeters more",
    body: (
      <p>
        About 1 adult in 44 is taller than 190 cm. What about 200 cm? You might guess 1 in 60 or 1 in 100. It is about 1 in 741. And above 210
        cm it is about 1 in 31,574. The first extra 10 cm makes you about 17 times rarer, the next 10 cm about 43 times. The tail of a normal
        curve falls off faster and faster.
      </p>
    ),
    instruction: "Look for the one tall person in each crowd.",
    notice: (s) => (
      <span data-testid="notice-live">
        One dot is one adult. In a crowd of {withCommas(crowdSize(s.cut))} you expect about one who is taller than {s.cut} cm.
      </span>
    ),
    enter: [
      { to: base({ view: "crowd", cut: 190 }), holdMs: 1600 },
      { to: { cut: 200 }, durationMs: 0, holdMs: 1800 },
      { to: { cut: 210 }, durationMs: 0 },
    ],
    controls: ["cut"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        About 2.275% of the adults in this town are taller than 190 cm, about 1 in 44. That is only as good as the word
        &ldquo;suppose&rdquo;. Real heights follow a normal curve only roughly, and the match is least reliable far out in the tails. Use the curve
        for 190 cm with some care, and for 210 cm with a lot more.
      </p>
    ),
    instruction: "Drag the bound, then open Explore to change the town as well.",
    notice: (s) => (
      <span data-testid="notice-live">
        {cm(s.lo)} cm is {zText(s.lo, s.mu, s.sigma)}. {areaLine(s)}
      </span>
    ),
    enter: [{ to: base({ side: "above", lo: 190, hi: 200, zAxis: true }) }],
    controls: ["bounds"],
  },
];
