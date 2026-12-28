import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { factor, change, num } from "@/lib/math/terms";
import { THREE_D, closer, estimateOf, initialState, planeText, sizeText, spacingOf, type TangentControl, type TangentState } from "./math";

type Step = GuidedStep<TangentState, TangentControl, keyof TangentState>;

/** The garden of the question, seen from above. Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<TangentState>): TangentState => ({ ...initialState, strips: false, corner: false, plane: false, ...over });
const land = (over: Partial<TangentState>) => base({ view: "land", dx: 0, dy: 0, ...over });

const live = (text: string) => <span data-testid="notice-live">{text}</span>;

export const steps: readonly Step[] = [
  {
    id: "garden",
    title: "The garden",
    body: (
      <>
        <p>
          The garden is 10 m long and 5 m wide, so its area is 10 · 5 = 50 m². The dashed line is the new outline: 0.2 m longer and 0.3 m wider. The picture is drawn to scale, and the new garden is only a little bigger.
        </p>
        <p>You could multiply 10.2 by 5.3. There is an easier way, and it works for far more than gardens.</p>
      </>
    ),
    instruction: "Look at the gap between the two outlines.",
    notice: () => live("The gain is a thin frame along two sides. The long side gets a wide strip, and the short side gets a narrow one."),
    enter: [{ to: base({}), durationMs: 0 }],
    controls: [],
  },
  {
    id: "strips",
    title: "One more meter",
    body: (
      <>
        <p>
          Change one thing at a time. One more meter of length adds a strip as long as the garden is wide: 5 m². One more meter of width adds a strip as long as the garden: 10 m². These two numbers are the partial derivatives of the area A = xy.
        </p>
        <Formula display tex={(c) => `${c("basisI", "\\frac{\\partial A}{\\partial x}")} = y = 5,\\quad ${c("basisJ", "\\frac{\\partial A}{\\partial y}")} = x = 10`} />
        <p>For a part of a meter, take that part of the strip.</p>
      </>
    ),
    instruction: "Watch the two strips grow, then change them with the sliders.",
    notice: (s) => live(`${s.dx < 0 ? "Shorter" : "Longer"} by ${num(Math.abs(s.dx))} m gives ${num(estimateOf(s).parts![0])} m². ${s.dy < 0 ? "Narrower" : "Wider"} by ${num(Math.abs(s.dy))} m gives ${num(estimateOf(s).parts![1])} m². A meter of width counts twice as much here.`),
    enter: [
      { to: base({ dx: 0, dy: 0, strips: true }), durationMs: 0, holdMs: 500 },
      { to: { dx: 1 }, durationMs: 1600, holdMs: 700 },
      { to: { dy: 1 }, durationMs: 1600 },
    ],
    controls: ["step"],
  },
  {
    id: "predict",
    title: "Guess first: is that all?",
    body: (
      <>
        <p>Back to the question. The strip on the side is 5 · 0.2 = 1 m², and the strip along the top is 10 · 0.3 = 3 m². You can do that in your head: together they are 4 m².</p>
        <p>Compare 4 m² with the real gain. Is it…</p>
        <Predict options={["exactly right", "a bit too much", "a bit too little"]} testId="predict-strips" />
      </>
    ),
    instruction: "Pick an answer, then go on.",
    notice: "Do the two strips fill the whole frame between the outlines?",
    enter: [{ to: base({ strips: true }) }],
    controls: [],
  },
  {
    id: "corner",
    title: "The corner",
    body: (
      <>
        <p>
          A bit too little. The strips leave out one small corner, 0.2 m by 0.3 m. It is so small here that you need a magnifier. The exact gain is
        </p>
        <Formula display tex={(c) => `${c("basisI", "5\\cdot 0.2")} + ${c("basisJ", "10\\cdot 0.3")} + 0.2\\cdot 0.3 = 4.06`} />
        <p>The estimate of 4 m² misses only 0.06 m².</p>
      </>
    ),
    instruction: "Change the step. When does the corner get large?",
    notice: (s) => {
      const e = estimateOf(s);
      return live(s.dx === 0 && s.dy === 0 ? "Without a step, nothing changes yet." : e.error === 0 ? "Only one side changes, so there is no corner, and the estimate is exact." : `The strips say ${change(e.estimate!)} m², and the area changes by ${change(e.exact)} m². The difference is the corner, ${factor(s.dx)} · ${factor(s.dy)} = ${num(e.error!)} m².`);
    },
    enter: [{ to: base({ strips: true, corner: true }) }],
    controls: ["step"],
  },
  {
    id: "smaller",
    title: "Smaller steps, much smaller errors",
    body: (
      <>
        <p>
          Take a step ten times as large, 2 m and 3 m, and the corner is easy to see: 6 m² next to strips of 40 m². Now shrink the step. At half the size, the strips are half as large, but the corner is only a quarter.
        </p>
        <p>
          At a tenth of the size, the strips shrink to a tenth and the corner to a hundredth. Both of its sides get shorter, so it shrinks twice. That is why the estimate is so good for small steps.
        </p>
      </>
    ),
    instruction: "Compare the three sizes with the buttons.",
    notice: (s) => {
      const e = estimateOf(s);
      return live(`Step ${num(s.dx)} and ${num(s.dy)}: strips ${num(e.estimate!)} m², corner ${num(e.error!)} m². The corner is ${num((e.error! / e.estimate!) * 100)}% of the strips.`);
    },
    enter: [
      { to: base({ strips: true, corner: true, dx: 2, dy: 3 }), durationMs: 0, holdMs: 1500 },
      { to: { dx: 1, dy: 1.5 }, durationMs: 1400, holdMs: 1500 },
      { to: { dx: 0.2, dy: 0.3 }, durationMs: 1400 },
    ],
    controls: ["scale"],
  },
  {
    id: "plane",
    title: "All gardens at once",
    body: (
      <>
        <p>
          Now make a map of all gardens: x is the length and y is the width. The height above each place is the area. Every contour line joins gardens of equal area. In this landscape, the estimate for a step (Δx, Δy) from your garden is
        </p>
        <Formula display tex={(c) => `${c("vector", "50 + 5\\,\\Delta x + 10\\,\\Delta y")}`} />
        <p>
          That is a flat plane. It has the same height and the same two slopes as the landscape at your place. It is the <em>tangent plane</em>, and close to your place it almost lies in the ground.
        </p>
      </>
    ),
    instruction: "Drag the picture sideways to turn it. Or press Map and choose another garden.",
    notice: (s) => live(`For the ${sizeText(s.p)} m garden the plane is ${planeText(s.surface, s.p)}. It cuts through this landscape: it runs above the ground on two sides and below it on the other two.`),
    enter: [
      { to: land({}), durationMs: 0, holdMs: 900 },
      { to: { ...THREE_D.garden }, durationMs: 1800, holdMs: 500 },
      { to: { plane: true }, durationMs: 0 },
    ],
    controls: ["view", "spin", "p"],
  },
  {
    id: "zoom",
    title: "Zoom in until it is flat",
    body: (
      <>
        <p>
          Why does a plane fit at all? Look at the map of an oval hill, h = 12 − x² − 2y², from the point (2, 1), and zoom in. The rings turn into straight lines with equal gaps. That is exactly the map of a flat slope.
        </p>
        <Formula display tex={(c) => `${c("vector", "6 - 4\\,\\Delta x - 4\\,\\Delta y")}`} />
        <p>One step of 0.1 to the east and 0.1 to the north: the plane says 6 − 0.4 − 0.4 = 5.2 m, and the hill is really 5.17 m high there.</p>
      </>
    ),
    instruction: "Go closer still: press 100×.",
    notice: (s) =>
      live(
        s.zoom === 0
          ? "From far away, the lines are curved and their gaps differ."
          : s.zoom < 1
            ? "The closer you get, the straighter the lines and the more even the gaps."
            : `${num(Math.round(closer(s.zoom)))}× closer, with one line every ${num(spacingOf(s))} m: the lines look ${s.zoom === 1 ? "almost straight, and the gaps almost equal" : s.zoom === 2 ? "straight, with equal gaps" : "straighter and straighter"}.`,
      ),
    enter: [
      { to: land({ surface: "hill", p: [2, 1], dx: 0.1, dy: 0.1, plane: true }), durationMs: 0, holdMs: 900 },
      { to: { zoom: 1 }, durationMs: 3000 },
    ],
    controls: ["zoom"],
  },
  {
    id: "crease",
    title: "Where no plane fits",
    body: (
      <>
        <p>
          Not every surface gets flat. The surface z = |x| + |y| is folded along both axes, and all the folds meet at the origin. Zoom in ten times and it looks just the same. A hundred times: the same.
        </p>
        <p>
          Going east from the origin it climbs with slope 1, and going west it climbs too. A plane that climbs to the east has to go down to the west. So no plane fits here. Functions that do have a tangent plane at a point are called <em>differentiable</em> there.
        </p>
      </>
    ),
    instruction: "Zoom in as far as you like, and turn the picture.",
    notice: (s) => live(`${s.zoom === 0 ? "From far away" : `At ${num(Math.round(closer(s.zoom)))}×`} the tip is as sharp as at any other zoom. The height is 0 at the tip and greater everywhere around it.`),
    enter: [
      { to: land({ surface: "crease", p: [0, 0], plane: true, ...THREE_D.crease }), durationMs: 0, holdMs: 900 },
      { to: { zoom: 2 }, durationMs: 4000 },
    ],
    controls: ["zoom", "spin"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <>
        <p>
          Yes, you can do it in your head: 5 · 0.2 + 10 · 0.3 = 4 m². The exact gain is 4.06 m², and the 0.06 is the corner. For small steps the changes simply add up, each one multiplied by its own slope.
        </p>
        <p>The same idea estimates any quantity that depends smoothly on several others, and it is where the chain rule comes from.</p>
      </>
    ),
    instruction: "Try your own step, then go to Explore.",
    notice: (s) => {
      const e = estimateOf(s);
      return live(`${num(Math.abs(s.dx))} m ${s.dx < 0 ? "shorter" : "longer"} and ${num(Math.abs(s.dy))} m ${s.dy < 0 ? "narrower" : "wider"}: the estimate is ${change(e.estimate!)} m², and exactly it is ${change(e.exact)} m².`);
    },
    enter: [{ to: base({ strips: true, corner: true }) }],
    controls: ["step"],
  },
];
