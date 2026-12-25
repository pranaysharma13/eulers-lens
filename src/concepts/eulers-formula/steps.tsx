import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { eqComplex } from "@/lib/math/complex";
import { distanceText, eqUnit, growth, initialState, thetaText, walkEnd, type EulerControl, type EulerState } from "./math";

type Step = GuidedStep<EulerState, EulerControl, keyof EulerState>;

/** Growing by iπ in ten steps. Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<EulerState>): EulerState => ({ ...initialState, target: false, pick: false, ...over });

const live = (text: string) => <span data-testid="notice-live">{text}</span>;
const times = (n: number) => `${n} ${n === 1 ? "step" : "steps"}`;

export const steps: readonly Step[] = [
  {
    id: "compound",
    title: "Growing in small steps",
    body: (
      <>
        <p>
          Start with 1 and grow by 100% in one jump: you get 2. Now split it into two jumps of 50% each. The second jump also grows what the first one
          added, so you get 1.5 · 1.5 = 2.25. Ten jumps of 10% give ≈ 2.594. More jumps help less and less, and the end closes in on one number, called
          e:
        </p>
        <Formula display tex={(c) => `\\left(1 + \\frac{1}{${c("input", "n")}}\\right)^{${c("input", "n")}} \\to\\; e \\approx 2.718`} />
      </>
    ),
    instruction: "Move the number of steps n. Can you get past the dashed line?",
    notice: (s) => {
      const f = fmt(growth(s.n)[s.n]);
      return live(`${times(s.n)}: the end is ${f.approx ? "≈" : "="} ${f.text}. It gets as close to e as you like, but never reaches it.`);
    },
    enter: [
      { to: base({ view: "grow", n: 1 }), durationMs: 0, holdMs: 1000 },
      { to: { n: 2 }, durationMs: 300, holdMs: 1000 },
      { to: { n: 10 }, durationMs: 1200, holdMs: 1000 },
      { to: { n: 1000 }, durationMs: 2500 },
    ],
    controls: ["n"],
  },
  {
    id: "sideways",
    title: "Now grow sideways",
    body: (
      <p>
        Growing by 10% adds an arrow a tenth as long, in the direction you already point. Growing by i · 10% adds an arrow just as short, but at a right
        angle, because i is a quarter turn. So each step turns you a little and stretches you only a tiny bit. Here iπ is split into ten steps: ten times,
        multiply by 1 + iπ/10.
      </p>
    ),
    instruction: "Watch the ten steps. Each new side stands at a right angle to the arrow before it.",
    notice: "Every step starts a new thin triangle on top of the last one. The walk goes around instead of away.",
    enter: [{ to: base({ walked: 0 }), durationMs: 0 }, { to: { walked: 0.1 }, durationMs: 1200, holdMs: 900 }, { to: { walked: 1 }, durationMs: 4500 }],
    controls: ["play"],
  },
  {
    id: "predict",
    title: "Guess first: many more steps",
    body: (
      <>
        <p>
          Ten steps ended outside the unit circle. Now think of 100 steps, or 1000. Every step is shorter and stretches you less, but there are more of
          them. What happens to the end of the walk?
        </p>
        <Predict options={["It spirals farther and farther out", "It shrinks to 0", "It settles on one point"]} testId="predict-walk" />
      </>
    ),
    instruction: "Pick an answer, then go on to see 100 steps.",
    notice: () => live(`With 10 steps, the walk ends at ${eqComplex(walkEnd(10, 180)).replace("≈ ", "about ")}.`),
    enter: [{ to: base({}), durationMs: 0 }],
    controls: [],
  },
  {
    id: "settles",
    title: "It settles on the circle",
    body: (
      <p>
        The stretching fades away. One step makes you longer by the factor √(1 + (π/n)²), and even n of those together come closer and closer to 1. The
        turning stays: n steps still add up to almost half a turn. So the walk hugs the unit circle, and its end closes in on −1. With 100 steps it stops at ≈
        −1.051 + 0.001085i.
      </p>
    ),
    instruction: "Move n and watch the end of the walk close in on −1.",
    notice: (s) => live(`${times(s.n)}: the walk ends ${eqComplex(walkEnd(s.n, 180))}. Its distance to −1 is ${distanceText(s.n, 180)}.`),
    enter: [{ to: base({ target: true }), durationMs: 0, holdMs: 600 }, { to: { n: 100 }, durationMs: 4000 }],
    controls: ["n"],
  },
  {
    id: "formula",
    title: "Any angle",
    body: (
      <>
        <p>
          Nothing about π was special. Grow by iθ, in ever smaller steps, and you walk a distance θ along the unit circle. The name for the point where you
          end is e to the power iθ. You know its coordinates from the unit circle page. That is <em>Euler&rsquo;s formula</em>:
        </p>
        <Formula display tex={(c) => `${c("point", "e^{i\\theta}")} = ${c("basisI", "\\cos")} ${c("area", "\\theta")} + i\\,${c("basisJ", "\\sin")} ${c("area", "\\theta")}`} />
      </>
    ),
    instruction: "Move the angle θ. It counts in radians, so it is the length of the violet arc.",
    notice: (s) => live(`θ = ${thetaText(s.deg)}: cos θ + i sin θ ${eqUnit(s.deg)}. The arrow always has length 1.`),
    enter: [{ to: base({ chain: false, target: true, legs: true, deg: 0 }), durationMs: 0 }, { to: { deg: 60 }, durationMs: 2000 }],
    controls: ["theta"],
  },
  {
    id: "helix",
    title: "Once around, and over time",
    body: (
      <>
        <p>
          Walk a distance 2π and you are back at 1. After that everything repeats. Now draw θ as a third direction, and the walk becomes a spiral
          staircase, a <em>helix</em>. From the front it is the circle. From the side it is the sine wave, and from above the cosine wave.
        </p>
        <Formula display tex="e^{2\pi i} = 1" />
      </>
    ),
    instruction: "Turn the helix: drag it, use the arrow keys, or press a button.",
    notice: "One curve holds all three pictures. Its shadows on the walls are the circle, the sine wave and the cosine wave.",
    enter: [
      { to: base({ view: "helix", deg: 0, yaw: 0, pitch: 0 }), durationMs: 0 },
      { to: { deg: 360 }, durationMs: 3500, holdMs: 400 },
      { to: { yaw: 35, pitch: 22 }, durationMs: 1800 },
    ],
    controls: ["turn", "theta"],
  },
  {
    id: "identity",
    title: "Five famous numbers",
    body: (
      <>
        <p>Put θ = π into the formula, and add 1:</p>
        <Formula display tex="e^{i\pi} + 1 = 0" />
        <p>
          The numbers e, i, π, 1 and 0 come from growth, turning, circles and counting, and here they meet in one line. It looks like magic, but it is a
          walk you have just taken. Go half the way around the circle and you stand at −1. Take one step of length 1 to the right, and you are at 0.
        </p>
      </>
    ),
    instruction: "Follow the violet half circle, then the blue arrow. Then try other angles.",
    notice: (s) => live(s.deg === 180 ? "From −1, one step of 1 to the right lands exactly on 0." : `At θ = ${thetaText(s.deg)} the extra step of 1 doesn't land on 0. Only half a turn does that.`),
    enter: [{ to: base({ chain: false, target: true, plusOne: true, deg: 0 }), durationMs: 0 }, { to: { deg: 180 }, durationMs: 3000 }],
    controls: ["theta"],
  },
  {
    id: "roots",
    title: "Equal steps around",
    body: (
      <p>
        Which numbers give 1 when you multiply three copies? 1 is one. But a third of a full turn works too, because three of them make a full turn, and so do
        two thirds. In general, n equal steps around the circle visit exactly n points, and the n-th power of each one is 1. They are the <em>n-th roots of
        1</em>, the corners of a regular polygon.
      </p>
    ),
    instruction: "Change the power n and count the corners.",
    notice: (s) => live(s.corners === 2 ? "The square roots of 1 are 1 and −1, half a turn apart." : `Exactly ${s.corners} numbers have 1 as their power ${s.corners}. The first corner is always 1 itself.`),
    enter: [{ to: base({ view: "roots", corners: 3 }), durationMs: 0, holdMs: 1200 }, { to: { corners: 6 }, durationMs: 1800 }],
    controls: ["corners"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        Growing by 100% pushes you forward, and you end at e. Growing by iπ pushes you sideways all the time, so you never get farther away. You walk a
        distance π around the unit circle, and that is half of it. So 1 turns into exactly −1. Every steady turn can now be written as a power of e, and that is how
        waves are taken apart in Fourier series.
      </p>
    ),
    instruction: "Change n once more, from one giant step to a walk along the circle.",
    notice: (s) => live(`${times(s.n)}: still ${distanceText(s.n, 180)} away from −1. No finite number of steps lands on it exactly.`),
    enter: [{ to: base({ target: true, n: 1 }), durationMs: 0, holdMs: 500 }, { to: { n: 1000 }, durationMs: 5000 }],
    controls: ["n"],
  },
];
