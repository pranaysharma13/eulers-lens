import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { WHIRL } from "@/lib/field";
import { num } from "@/lib/math/terms";
import { turnText } from "./Visual";
import { SPRING, boxSides, dyeArea, initialState, isWhirl, setMatrix, timeOf, turnedBy, type CurlControl, type CurlState } from "./math";

type Step = GuidedStep<CurlState, CurlControl, keyof CurlState>;

/** The stream of the question. Every first keyframe sets every field. */
const base = (over: Partial<CurlState>): CurlState => ({ ...initialState, flow: "stream", at: [-2.25, 0.5], drop: [-1.5, 0.25], k: 0, wheel: true, dye: false, trail: false, ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;

export const steps: readonly Step[] = [
  {
    id: "stream",
    title: "A straight stream",
    body: (
      <>
        <p>
          This stream is 2 m wide and flows due east. In the middle the water moves at 1 m/s. Near the banks it is slower, and right at the banks it stands still. At y meters north of the middle, the speed is 1 − y²:
        </p>
        <Formula display tex={(c) => `${c("vector", "F")}(x, y) = ${c("vector", "(1 - y^2,\\; 0)")}`} />
        <p>
          Every drop travels in a straight line. Set out a row of floats across the stream, and the row bends, because the floats in the middle get ahead.
        </p>
      </>
    ),
    instruction: "Let the floats drift.",
    notice: (s) => live(s.k === 0 ? "The floats start in a straight row." : `After ${num(timeOf(s))} s the middle float has drifted ${num(timeOf(s))} m, and the ones halfway to the banks ${num(0.75 * timeOf(s))} m.`),
    enter: [{ to: base({ wheel: false, floats: true }), durationMs: 0, holdMs: 700 }, { to: { k: 0.6 }, durationMs: 3600 }],
    controls: ["clock"],
  },
  {
    id: "predict",
    title: "Guess first: does the wheel turn?",
    body: (
      <>
        <p>
          Now put a tiny paddle wheel into the water, halfway between the middle and the north bank. One paddle is marked, so you can see if it turns. The wheel floats freely and drifts along with the water, straight to the east.
        </p>
        <Predict options={["It turns clockwise", "It turns counterclockwise", "It doesn’t turn"]} testId="predict-wheel" />
      </>
    ),
    instruction: "Pick an answer, then go on.",
    notice: "The water on both sides of the wheel flows east, and so does the wheel.",
    enter: [{ to: base({ tell: false }) }],
    controls: [],
  },
  {
    id: "along",
    title: "Drift along with it",
    body: (
      <>
        <p>
          It turns counterclockwise. To see why, ride along with the wheel. From there, the wheel stands still and the banks slide past.
        </p>
        <p>
          South of you, toward the middle, the water is faster than you, so it runs ahead. North of you it is slower, so it falls behind. The paddles on the south side get pushed forward and those on the north side backward. Together that turns the wheel, although no drop ever leaves its straight line.
        </p>
      </>
    ),
    instruction: "Switch between the bank and the wheel, and move the time.",
    notice: (s) => live(`${s.relative ? "Drifting along, you see the floats south of you run ahead and those north of you fall behind." : "From the bank, everything drifts east."} After ${num(timeOf(s))} s the wheel has turned ${turnText(turnedBy(s))}.`),
    enter: [
      { to: base({ relative: true, floats: true }), durationMs: 0, holdMs: 900 },
      { to: { k: 1 }, durationMs: 6000 },
    ],
    controls: ["view", "clock"],
  },
  {
    id: "curl",
    title: "Measure the spin",
    body: (
      <>
        <p>
          Walk counterclockwise around a small box and add up how much the water goes your way. On the south side it is with you, on the north side it is against you, and the other two sides give 0. Divide by the area of the box, let it shrink, and you get the <em>curl</em> at that place. For any field F = (P, Q) it is
        </p>
        <Formula display tex={(c) => `${c("output", "\\text{curl}\\,F")} = \\frac{\\partial Q}{\\partial x} - \\frac{\\partial P}{\\partial y}`} />
        <p>
          In the stream Q = 0 and P = 1 − y², so the curl is 2y. That is positive in the north, negative in the south, and 0 in the middle.
        </p>
      </>
    ),
    instruction: "Move the box and make it smaller.",
    notice: (s) => {
      const w = boxSides(s);
      return live(`${num(w.south)} − ${num(-w.north)} = ${num(w.total)}, divided by the area ${num(w.area)}: ${num(w.ratio)}. That is 2y at y = ${num(s.at[1])}, for both boxes.`);
    },
    enter: [{ to: base({ at: [0, 0.5], wheel: false, box: 0.4 }) }],
    controls: ["place", "box"],
  },
  {
    id: "half",
    title: "Half of it is the turning",
    body: (
      <>
        <p>
          How fast does a wheel turn if the curl is 2? Take the whirlpool (−y, x). Its water turns like a solid disk, at 1 radian per second. A wheel in it turns just as fast, so it does exactly one full turn on each lap.
        </p>
        <p>Now the curl of the whirlpool, everywhere:</p>
        <Formula display tex={(c) => `${c("output", "\\text{curl}")} = \\frac{\\partial (x)}{\\partial x} - \\frac{\\partial (-y)}{\\partial y} = 1 + 1 = ${c("output", "2")}`} />
        <p>
          So a tiny wheel turns at <strong>half the curl</strong>. In the stream, that is y radians per second.
        </p>
      </>
    ),
    instruction: "Send the wheel around and watch the marked paddle.",
    notice: (s) => live(`After ${num(s.k * 360)}° of the lap, the wheel has turned ${num(turnedBy(s))}°. The marked paddle always points away from the middle.`),
    enter: [
      { to: base({ flow: "linear", ...setMatrix(WHIRL), at: [1, 0], trail: true }), durationMs: 0, holdMs: 700 },
      { to: { k: 1 }, durationMs: 5000 },
    ],
    controls: ["clock"],
  },
  {
    id: "tub",
    title: "Around, but not turning",
    body: (
      <>
        <p>
          Water that circles a bathtub drain is different. In a simple model of it, the water is faster the closer it is to the drain: at distance r it flows at 1/r meters per second.
        </p>
        <Formula display tex={(c) => `${c("vector", "F")}(x, y) = ${c("vector", "\\dfrac{(-y,\\; x)}{x^2 + y^2}")}`} />
        <p>
          The wheel takes the same lap in the same time. But now the faster water is on the side of the drain, and its push exactly cancels the turning. The marked paddle keeps pointing east all the way around. Away from the drain, the curl of this flow is 0.
        </p>
      </>
    ),
    instruction: "Compare the two circles.",
    notice: (s) => live(isWhirl(s) ? `Whirlpool: ${num(s.k * 360)}° of the lap, and the wheel has turned ${num(turnedBy(s))}°. Curl 2.` : `Drain: ${num(s.k * 360)}° of the lap, and the wheel has turned 0°. Going around in a circle is not the same as spinning.`),
    enter: [
      { to: base({ flow: "tub", at: [1, 0], trail: true }), durationMs: 0, holdMs: 700 },
      { to: { k: 1 }, durationMs: 5000 },
    ],
    controls: ["circle", "clock"],
  },
  {
    id: "spread",
    title: "Spreading",
    body: (
      <>
        <p>
          The other thing a flow can do is spread out. In a spring, the water wells up everywhere and flows away from the middle: F = (x, y). Pour in 1 m² of dye and watch its area. It grows at a rate given by the <em>divergence</em>:
        </p>
        <Formula display tex={(c) => `${c("area", "\\text{div}\\,F")} = \\frac{\\partial P}{\\partial x} + \\frac{\\partial Q}{\\partial y}`} />
        <p>
          In the spring that is 1 + 1 = 2, everywhere. So the area grows at a rate of twice itself per second, and after t seconds it is e<sup>2t</sup>. In the stream the divergence is 0. There the dye is pulled out of shape, but its area stays the same.
        </p>
      </>
    ),
    instruction: "Compare the spring and the stream.",
    notice: (s) => live(s.flow === "stream" ? `Stream: after ${num(timeOf(s))} s the dye ${s.k === 0 ? "is still a square" : "is bent"}, and it covers exactly 1 m².` : `Spring: after ${num(timeOf(s))} s the dye covers ${num(dyeArea(s))} m².`),
    enter: [
      { to: base({ flow: "linear", ...setMatrix(SPRING), drop: [0.25, 0.25], wheel: false, dye: true }), durationMs: 0, holdMs: 800 },
      { to: { k: 0.5 }, durationMs: 3000 },
    ],
    controls: ["spread", "clock"],
  },
  {
    id: "hills",
    title: "Hills don’t spin",
    body: (
      <>
        <p>
          The arrows of a hill are its gradient: P = ∂h/∂x and Q = ∂h/∂y. Let water flow along them, up the oval hill, and put a wheel in it. It drifts to the summit and never turns. The reason is short:
        </p>
        <Formula display tex={(c) => `${c("output", "\\text{curl}\\,\\nabla h")} = \\frac{\\partial^2 h}{\\partial x\\,\\partial y} - \\frac{\\partial^2 h}{\\partial y\\,\\partial x} = ${c("output", "0")}`} />
        <p>
          For smooth hills, the order of the two derivatives doesn&rsquo;t matter. So curl is a quick test: a field with a curl other than 0 is not the gradient of anything. The whirlpool, with curl 2, fails it.
        </p>
      </>
    ),
    instruction: "Move the time and watch the marked paddle.",
    notice: (s) => live(s.k === 0 ? "The marked paddle points to the east at the start." : `After ${num(timeOf(s))} s the wheel has drifted toward the summit, and it has turned 0°. The marked paddle still points to the east.`),
    enter: [
      { to: base({ flow: "hill", at: [2, 1.25], trail: true }), durationMs: 0, holdMs: 700 },
      { to: { k: 0.8 }, durationMs: 4000 },
    ],
    controls: ["clock"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <>
        <p>
          Yes, it turns, although it drifts dead straight. Halfway to the north bank it turns counterclockwise at 0.5 radians per second, one full turn in 4π ≈ 12.57 s. On the south side, the faster water is north of the wheel, so it turns clockwise. In the middle, both sides are equally fast, and it doesn&rsquo;t turn at all.
        </p>
        <p>
          Whether something spins isn&rsquo;t about the path it takes. It is about how the flow differs from one side of it to the other.
        </p>
      </>
    ),
    instruction: "Go to Explore and build your own flow.",
    notice: (s) => live(`After ${num(timeOf(s))} s: the north wheel has turned ${turnText(turnedBy(s, [0, 0.5]))}, the south wheel ${turnText(turnedBy(s, [0, -0.5]))}, and the middle one 0°.`),
    enter: [{ to: base({ trio: true }), durationMs: 0, holdMs: 500 }, { to: { k: 0.6 }, durationMs: 4000 }],
    controls: ["clock"],
  },
];
