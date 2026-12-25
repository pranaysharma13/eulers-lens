import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { add, eqComplex, lengthText, mul, power, type Complex } from "@/lib/math/complex";
import { bracket, zText, type ComplexControl, type ComplexState } from "./math";

type Step = GuidedStep<ComplexState, ComplexControl, keyof ComplexState>;

/** The point of the question. Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<ComplexState>): ComplexState => ({ op: "mul", z: [3, 1], w: [0, 1], turn: 0, n: 0, polar: false, parts: false, grid: false, zoom: 5, ...over });

const product = (w: Complex, z: Complex) => `${bracket(w)} · ${bracket(z)} ${eqComplex(mul(w, z))}`;
const live = (text: string) => <span data-testid="notice-live">{text}</span>;

export const steps: readonly Step[] = [
  {
    id: "points",
    title: "A number for every point",
    body: (
      <p>
        Ordinary numbers live on a line. To describe a whole plane, use two of them: 3 to the right and 1 up. Write that pair as one number, 3 + i,
        where i marks the upward part. Such a number is a <em>complex number</em>. The horizontal axis holds the <em>real</em> part, and the
        vertical axis the <em>imaginary</em> part. To add two of them, add the parts: one arrow slides onto the tip of the other.
      </p>
    ),
    instruction: "Drag z and w. Watch the sum complete the shape.",
    notice: (s) => live(`Real parts add, and imaginary parts add: ${bracket(s.z)} + ${bracket(s.w)} ${eqComplex(add(s.z, s.w))}.`),
    enter: [{ to: base({ op: "add", w: [-1, 2] }) }],
    controls: ["dragZ", "dragW"],
  },
  {
    id: "real-factors",
    title: "Multiply by 2, then by −1",
    body: (
      <p>
        What does multiplying do to an arrow? Multiplying by 2 doubles both parts, so the arrow becomes twice as long and keeps its direction.
        Multiplying by −1 flips the sign of both parts. The arrow then points the opposite way. You can see that as a flip, or as a half turn
        around 0. Keep the half turn in mind.
      </p>
    ),
    instruction: "Try the other factors. Which ones turn the arrow?",
    notice: (s) => live(`${product(s.w, s.z)}. A positive factor only stretches or shrinks. A negative one also makes a half turn.`),
    enter: [
      { to: base({ z: [2, 1], w: [2, 0] }), durationMs: 0 },
      { to: { turn: 1 }, durationMs: 1200, holdMs: 1200 },
      { to: { w: [-1, 0], turn: 0 }, durationMs: 0 },
      { to: { turn: 1 }, durationMs: 1600 },
    ],
    controls: ["times"],
  },
  {
    id: "half-of-half",
    title: "Half of a half turn",
    body: (
      <p>
        If −1 is a half turn, is there a number for a quarter turn? Used twice, it would have to give −1. No number on the line does that,
        because squares there are never negative. But the point one step up does: it is 1 after a quarter turn. That point is i. So define
        i · i = −1, and turning becomes multiplying.
      </p>
    ),
    instruction: "Follow the arrow from 3 to 3i, and then to −3.",
    notice: "Two quarter turns make a half turn. In numbers: i · i · 3 = −1 · 3 = −3.",
    enter: [{ to: base({ z: [3, 0] }), durationMs: 0 }, { to: { turn: 1 }, durationMs: 1400, holdMs: 900 }, { to: { turn: 2 }, durationMs: 1400 }],
    controls: [],
  },
  {
    id: "turn-twice",
    title: "Turn 3 + i twice",
    body: (
      <>
        <p>Now use it on the point of the question. Multiply out the brackets as usual, and replace i · i by −1:</p>
        <Formula display tex="i\,(3 + i) = 3i + i^2 = -1 + 3i" />
        <p>So (3, 1) lands on (−1, 3). Do it again, and −1 + 3i becomes −i + 3i² = −3 − i. That is the point (−3, −1), exactly opposite the start.</p>
      </>
    ),
    instruction: "Drag z anywhere on the grid. Its quarter turn and half turn follow.",
    notice: (s) => live(`i · ${bracket(s.z)} ${eqComplex(mul([0, 1], s.z))}. The two parts swap places, and one of them changes sign.`),
    enter: [{ to: base({}), durationMs: 0 }, { to: { turn: 1 }, durationMs: 1500, holdMs: 1000 }, { to: { turn: 2 }, durationMs: 1500 }],
    controls: ["dragZ"],
  },
  {
    id: "predict",
    title: "Guess first: multiply by 1 + i",
    body: (
      <>
        <p>
          Multiplying by 2 stretched the arrow. Multiplying by i turned it. The number 1 + i has a real part and an imaginary part. What will
          multiplying by it do to the arrow 3 + i?
        </p>
        <Predict options={["Only stretch it", "Only turn it", "Turn it and stretch it"]} testId="predict-factor" />
      </>
    ),
    instruction: "Pick an answer, then go on to see the product.",
    notice: "w = 1 + i is itself an arrow. Look at its length and its direction before you decide.",
    enter: [{ to: base({ w: [1, 1] }), durationMs: 0 }],
    controls: [],
  },
  {
    id: "both",
    title: "It does both",
    body: (
      <p>
        Multiply out: (1 + i)z is z plus iz. So walk along z, then along its own quarter turn, which is just as long. Those two sides make half a
        square, and the product is the diagonal. It points 45° further around and is √2 times as long. For z = 3 + i that gives 3 + i − 1 + 3i,
        which is 2 + 4i.
      </p>
    ),
    instruction: "Drag z. The two equal sides and the right angle always stay.",
    notice: (s) => live(`(1 + i) · ${bracket(s.z)} ${eqComplex(mul([1, 1], s.z))}. Always 45° further, always √2 ≈ 1.414 times as long.`),
    enter: [{ to: base({ w: [1, 1], parts: true }), durationMs: 0 }, { to: { turn: 1 }, durationMs: 1800 }],
    controls: ["dragZ", "play"],
  },
  {
    id: "rule",
    title: "Lengths multiply, angles add",
    body: (
      <p>
        Every complex number works this way. Multiplying by w turns the whole plane by the angle of w, and stretches it by the length of w, all at
        once. That is why lengths multiply and angles add. Here w = 1 + i has length √2 and angle 45°, and z = 2 + i has length √5. The product
        1 + 3i has length √2 · √5 = √10.
      </p>
    ),
    instruction: "Drag z or w. Then switch on the whole grid to see every point turn together.",
    notice: (s) => live(`${product(s.w, s.z)}. Its length ${lengthText(mul(s.w, s.z))} is the product of the two lengths.`),
    enter: [{ to: base({ z: [2, 1], w: [1, 1], polar: true }), durationMs: 0 }, { to: { turn: 1 }, durationMs: 1800 }],
    controls: ["dragZ", "dragW", "grid", "play"],
  },
  {
    id: "eight-turns",
    title: "Eight turns, one whole number",
    body: (
      <p>
        Start at 1 and keep multiplying by 1 + i. Each time the point turns 45° and moves √2 times as far out. After two steps it is at 2i. After
        eight steps it has turned 8 · 45° = 360°, a full circle, so it is back on the real axis. Its distance is √2 multiplied by itself eight
        times, which is 16. All the roots and i&rsquo;s have vanished.
      </p>
    ),
    instruction: "Move the power n from 1 to 8 and follow the spiral.",
    notice: (s) => {
      const n = Math.floor(s.n + 1e-9);
      return (
        <span data-testid="notice-live">
          So far: (1 + i)<sup>{n}</sup> {eqComplex(power([1, 1], n))}, at an angle of {n} · 45° = {45 * n}°.
        </span>
      );
    },
    enter: [{ to: base({ op: "pow", z: [1, 1], w: [1, 1], zoom: "powers" }), durationMs: 0 }, { to: { n: 8 }, durationMs: 6000 }],
    controls: ["n"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        Yes, a single number does the turning, and it is i. One quarter turn takes (3, 1) to (−1, 3), and the second one takes it to (−3, −1). Two
        turns are one multiplication by i · i = −1. Other angles need other numbers of length 1. Which number turns by exactly the angle you want?
        That is Euler&rsquo;s formula, on the next page.
      </p>
    ),
    instruction: "Drag z once more. Where would a third and a fourth turn take it?",
    notice: (s) => live(`Two quarter turns: −1 · ${bracket(s.z)} ${eqComplex(mul([-1, 0], s.z))}. Four of them bring z back to ${zText(s.z)}.`),
    enter: [{ to: base({}), durationMs: 0 }, { to: { turn: 1 }, durationMs: 1200, holdMs: 500 }, { to: { turn: 2 }, durationMs: 1200 }],
    controls: ["dragZ"],
  },
];
