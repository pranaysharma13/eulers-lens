import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { num } from "@/lib/math/terms";
import { FRONT, GRID_TEXT, OVALS, SLICED, THE, amount, boxError, boxSum, boxesOf, initialState, levelArea, shareAt, sliceArea, sunk, volumeUpTo, type DoubleControl, type DoubleState } from "./math";

type Step = GuidedStep<DoubleState, DoubleControl, keyof DoubleState>;

const base = (over: Partial<DoubleState>): DoubleState => ({ ...initialState, mode: "solid", z: 4, ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;

export const steps: readonly Step[] = [
  {
    id: "can",
    title: "A hill in a can",
    body: (
      <>
        <p>
          Here is the oval hill h = 12 − x² − 2y² again, 12 m high. Its base is an oval of 6√2 π ≈ 26.66 squares, and one square is 10 m wide. Around it we put a can with the same base and the same height.
        </p>
        <p>
          We measure volume in <em>blocks</em>. A block covers one square and is 1 m tall. So the can holds 12 blocks on every square of its base:
        </p>
        <Formula display tex={`12\\cdot 6\\sqrt2\\,\\pi = 72\\sqrt2\\,\\pi \\approx 319.9`} />
      </>
    ),
    instruction: "Turn the can by dragging it.",
    notice: "The hill touches the can only around the base and at the summit. Everything in between is air.",
    enter: [
      { to: base({}), durationMs: 0, holdMs: 400 },
      { to: { yaw: 20 }, durationMs: 1800 },
      { to: { yaw: FRONT.yaw }, durationMs: 1800 },
    ],
    controls: ["spin"],
  },
  {
    id: "predict",
    title: "Guess first: how full is it?",
    body: (
      <>
        <p>Imagine the can full of water, and then the hill pushed into it. How much of the water has to leave? In other words, what fraction of the can does the hill fill?</p>
        <Predict options={["A third", "A half", "Two thirds"]} testId="predict-fraction" />
      </>
    ),
    instruction: "Pick an answer, then go on.",
    notice: "The hill gets narrower on its way up. The question is how fast.",
    enter: [{ to: base({}) }],
    controls: ["spin"],
  },
  {
    id: "boxes",
    title: "Fill it with boxes",
    body: (
      <>
        <p>
          The hill has a curved top, but the volume of a box is easy. So put a box on every square whose center is on the hill, as tall as the hill is at that center. For example, at (0.5, 0.5) the hill is 12 − 0.25 − 0.5 = 11.25 m high, so this box holds 11.25 blocks.
        </p>
        <p>All 24 boxes together hold 158 blocks. That is an estimate for the hill.</p>
      </>
    ),
    instruction: "Turn the boxes, and look for places where they are too high or too low.",
    notice: "Almost every box sticks out on its lower side and leaves a gap on its higher side. Most of these errors cancel.",
    enter: [{ to: base({ mode: "boxes", grid: 1 }) }],
    controls: ["spin"],
  },
  {
    id: "finer",
    title: "Smaller boxes",
    body: (
      <>
        <p>
          Now cut every square into four, then nine, then sixteen. The boxes get thinner and follow the hill more closely. Their totals are 158, 160.25, ≈ 160.1 and ≈ 159.9 blocks. They close in on one number, though not evenly.
        </p>
        <p>
          That number is the volume of the hill. It is called the <em>double integral</em> of h over the base D:
        </p>
        <Formula display tex={(c) => `\\iint_D ${c("output", "h")}\\,dA`} />
        <p>dA stands for the small base of one box.</p>
      </>
    ),
    instruction: "Compare the four grids.",
    notice: (s) => live(`Boxes ${GRID_TEXT[s.grid]}${s.grid === 1 ? " square" : " of a square"} wide: ${boxesOf(s.shape, s.grid).length} boxes hold ${amount(boxSum(s.shape, s.grid), "block")}. That is ${Math.abs(boxError(s.shape, s.grid)) < 0.1 ? "less than 0.1%" : `${num(Math.abs(boxError(s.shape, s.grid)))}%`} too ${boxError(s.shape, s.grid) > 0 ? "much" : "little"}.`),
    enter: [
      { to: base({ mode: "boxes", grid: 1 }), durationMs: 0, holdMs: 700 },
      { to: { grid: 2 }, durationMs: 0, holdMs: 900 },
      { to: { grid: 3 }, durationMs: 0, holdMs: 900 },
      { to: { grid: 4 }, durationMs: 0 },
    ],
    controls: ["grid", "spin"],
  },
  {
    id: "upright",
    title: "Whole slices at once",
    body: (
      <>
        <p>
          Boxes are slow. Take a whole upright slice instead, at a fixed y. Its area is an ordinary integral over x. We count it in <em>tiles</em>, one square wide and 1 m tall:
        </p>
        <Formula display tex={(c) => `\\begin{aligned} ${c("area", "A(y)")} &= \\int (12 - x^2 - 2y^2)\\,dx \\\\ &= \\tfrac43\\,(12 - 2y^2)^{3/2} \\end{aligned}`} />
        <p>A second integral adds up the slices, from south to north. You can also slice at a fixed x and go from west to east. The slices look different, but the hill is the same, and so is its volume.</p>
      </>
    ),
    instruction: "Add all slices from south to north, then from west to east.",
    notice: (s) => live(`At ${s.axis} = ${num(s.cut)} the slice has ${amount(sliceArea(s.shape, s.axis, s.cut), "tile")}. The slices so far hold ${amount(volumeUpTo(s.shape, s.axis, s.cut), "block")}.`),
    enter: [
      { to: base({ mode: "upright", axis: "y", cut: -2.4, ...SLICED }), durationMs: 0, holdMs: 400 },
      { to: { cut: 2.4 }, durationMs: 3500, holdMs: 700 },
      { to: { cut: 1 }, durationMs: 900 },
    ],
    controls: ["axis", "cut", "spin"],
  },
  {
    id: "level",
    title: "Lay the slices flat",
    body: (
      <>
        <p>
          Now cut level. At height z, the slice is where the hill is z or higher: 12 − x² − 2y² ≥ z. This is a smaller oval, with area
        </p>
        <Formula display tex={(c) => `${c("area", "A(z)")} = \\frac{\\pi\\,(12 - z)}{\\sqrt2}`} />
        <p>
          As you go up, the area falls in a straight line, from the whole base to 0. In the graph, that is a triangle. The box around it is the can, whose slices are all as large as the base. The triangle fills half of its box.
        </p>
      </>
    ),
    instruction: "Move the slice up and down, and watch the bar in the graph.",
    notice: (s) => live(`The slice at ${num(s.z)} m has ${amount(levelArea(s.shape, s.z), "square")}, ${num(100 * shareAt("hill", s.z))}% of the base. Every meter up takes away the same area, ≈ 2.221 squares.`),
    enter: [
      { to: base({ mode: "level", z: 0 }), durationMs: 0, holdMs: 500 },
      { to: { z: 12 }, durationMs: 3500, holdMs: 400 },
      { to: { z: 4 }, durationMs: 1500 },
    ],
    controls: ["z", "spin"],
  },
  {
    id: "three",
    title: "A third, a half, two thirds",
    body: (
      <>
        <p>
          All three guesses are right, for three different shapes. In the same can, a cone fills a third, our hill a half, and a dome, which is half an ellipsoid, two thirds.
        </p>
        <p>
          The slices show why. At half the height, the cone&rsquo;s slice has shrunk to a quarter of the base, the hill&rsquo;s to a half, the dome&rsquo;s only to three quarters. The cone&rsquo;s curve is the parabola from the integral page, which also filled a third of its box.
        </p>
      </>
    ),
    instruction: "Move the slices through all three.",
    notice: (s) => live(`At ${num(s.z)} m: ${OVALS.map((o) => `${THE[o]} has ${num(100 * shareAt(o, s.z))}%`).join(", ")} of the base left.`),
    enter: [
      { to: base({ mode: "three", z: 0 }), durationMs: 0, holdMs: 500 },
      { to: { z: 6 }, durationMs: 2600 },
    ],
    controls: ["z"],
  },
  {
    id: "average",
    title: "How high is the hill on average?",
    body: (
      <>
        <p>
          Let the hill sink inside its can until it is level. Nothing is added and nothing gets lost, so the volume stays. The level it ends at is the <em>average height</em>: volume divided by base area.
        </p>
        <Formula display tex={(c) => `\\frac{36\\sqrt2\\,\\pi}{6\\sqrt2\\,\\pi} = ${c("output", "6")}`} />
        <p>That is 6 m, half of the can. A cone would end at 4 m and a dome at 8 m.</p>
      </>
    ),
    instruction: "Let it sink, and bring it back.",
    notice: (s) => live(s.sink === 1 ? "Level at 6 m everywhere. It still holds ≈ 159.9 blocks." : `The summit is at ${num(sunk(s.shape, 12, s.sink))} m and the edge at ${num(sunk(s.shape, 0, s.sink))} m. The volume is still ≈ 159.9 blocks.`),
    enter: [
      { to: base({}), durationMs: 0, holdMs: 700 },
      { to: { sink: 1 }, durationMs: 3500 },
    ],
    controls: ["sink", "spin"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <>
        <p>
          Exactly half. The hill holds 36√2 π ≈ 159.9 blocks, and the can 72√2 π ≈ 319.9. The upright slices needed a hard integral. The level slices needed only the area of a triangle.
        </p>
        <p>The volume doesn&rsquo;t depend on how you slice. So look for the slices that are easy to measure.</p>
      </>
    ),
    instruction: "Move the slice once more. Then go to Explore, where you can slice other shapes.",
    notice: (s) => live(`At ${num(s.z)} m the slice is ${num(100 * shareAt("hill", s.z))}% of the base. Halfway up it is 50%, and the larger slices below balance the smaller ones above.`),
    enter: [{ to: base({ mode: "level", z: 4 }) }],
    controls: ["z", "spin"],
  },
];
