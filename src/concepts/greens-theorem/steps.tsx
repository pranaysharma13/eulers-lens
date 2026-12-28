import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { piFull, piText } from "@/lib/field";
import { factor, num, pair } from "@/lib/math/terms";
import { ARMS, PENTAGON, initialState, loopSides, loopTotal, piecesOf, readingAt, totalAround, totalSoFar, wedgesOf, type GreenControl, type GreenState } from "./math";

type Step = GuidedStep<GreenState, GreenControl, keyof GreenState>;

/** The field of the question. Every first keyframe sets every field. */
const base = (over: Partial<GreenState>): GreenState => ({ ...initialState, pts: PENTAGON, tower: [0, 0], sides: false, wide: false, ...over });
const live = (text: string) => <span data-testid="notice-live">{text}</span>;

export const steps: readonly Step[] = [
  {
    id: "field",
    title: "Five corners",
    body: (
      <>
        <p>
          This is the field. You start at the corner (0, 0) and walk around it, always with the field on your left. On the map one square is 10 m wide. You write down five corners:
        </p>
        <p className="font-mono text-sm">(0, 0), (4, 0), (5, 3), (2, 5), (0, 3)</p>
        <p>
          Nothing else. How can the edge know how much ground lies inside? The plan sounds odd: imagine water that swirls around over the whole field, and measure how much it goes your way as you walk.
        </p>
      </>
    ),
    instruction: "Walk around the field.",
    notice: (s) => live(s.s >= 1 ? "You are back at the start, and you never went inside." : `You have done ${num(s.s * 100)}% of the way around.`),
    enter: [{ to: base({ arrows: false, s: 0 }), durationMs: 0, holdMs: 600 }, { to: { s: 1 }, durationMs: 4500 }],
    controls: ["walk"],
  },
  {
    id: "predict",
    title: "Guess first: a circle twice as wide",
    body: (
      <>
        <p>
          Start with an easier shape. In the whirlpool (−y, x), the water at 1 m from the middle flows at 1 m/s. Walk one lap there, always with the water. The lap is 2π m long, so the total along it is 1 · 2π = 2π.
        </p>
        <p>Now take a circle twice as wide. How large is the total around it?</p>
        <Predict options={["2 times as large", "4 times as large", "8 times as large"]} testId="predict-circle" />
      </>
    ),
    instruction: "Pick an answer, then go on.",
    notice: "The large lap is longer, and the water out there is faster.",
    enter: [{ to: base({ mode: "circle", r: 1, tell: false }) }],
    controls: [],
  },
  {
    id: "circles",
    title: "It grows like the area",
    body: (
      <>
        <p>
          Four times. The lap is twice as long, and at 2 m the water is also twice as fast. For a circle with radius r:
        </p>
        <Formula display tex={(c) => `r\\cdot 2\\pi r = ${c("area", "2\\pi r^2")} = 2\\cdot ${c("area", "\\text{area}")}`} />
        <p>
          So the total around the edge knows the area inside. And the factor 2 is familiar: it is the curl of the whirlpool. Is that luck, because circles fit the whirlpool so well?
        </p>
      </>
    ),
    instruction: "Change the radius.",
    notice: (s) => live(`Radius ${num(s.r)}: the total is ${piFull({ pi: 2 * s.r * s.r, rest: 0 })}, and the area is ${piText({ pi: s.r * s.r, rest: 0 })}.`),
    enter: [{ to: base({ mode: "circle", r: 1 }), durationMs: 0, holdMs: 700 }, { to: { r: 2 }, durationMs: 2600 }],
    controls: ["radius"],
  },
  {
    id: "pieces",
    title: "Small laps cancel",
    body: (
      <>
        <p>
          It works for any shape. Cut the field along the grid, and walk one small lap around every piece. A small lap gives the curl times its area, so every full square gives 2.
        </p>
        <p>
          Now push the pieces together. Every inner edge is walked twice, once each way, and the two totals cancel. All that is left is the outer edge. So one lap around the field gives the sum of all the small laps: twice the area.
        </p>
      </>
    ),
    instruction: "Push the pieces together.",
    notice: (s) => live(s.gap > 0 ? `${piecesOf(s.pts).length} pieces, ${piecesOf(s.pts).length} small laps. Look at two neighbors: their shared edge is walked in opposite directions.` : `Only the outer walk is left. Its total is ${num(totalAround(s))} = 2 · 18.5.`),
    enter: [{ to: base({ field: "whirl", pieces: true, gap: 1, names: false }), durationMs: 0, holdMs: 1500 }, { to: { gap: 0 }, durationMs: 3000 }],
    controls: ["gap"],
  },
  {
    id: "green",
    title: "Any flow",
    body: (
      <>
        <p>
          The same cutting works when the curl changes from place to place. Then the small laps add up the curl over the whole inside D, and the outer walk C gives that sum. This is <em>Green&rsquo;s theorem</em>:
        </p>
        <Formula display tex={(c) => `\\oint_{${c("input", "C")}} ${c("vector", "F")}\\cdot d${c("input", "r")} = \\iint_D ${c("output", "\\text{curl}\\,F")}\\,dA`} />
        <p>
          Test it in the stream, where the curl is 2y. A loop from the middle to the north bank gives 3. Now stretch it to the south bank: the loop has twice the area, but the total falls to 0. South of the middle the curl is negative, and it cancels the north.
        </p>
      </>
    ),
    instruction: "Move the south and the north side of the loop.",
    notice: (s) => {
      const w = loopSides(s);
      return live(`South side ${num(w.south)}, north side ${num(w.north)}, together ${num(loopTotal(s))}. The curl inside adds up to 3 · (${num(s.high)}² − ${factor(s.low)}²) = ${num(loopTotal(s))}.`);
    },
    enter: [{ to: base({ mode: "stream", low: 0, high: 1 }), durationMs: 0, holdMs: 1500 }, { to: { low: -1 }, durationMs: 3000 }],
    controls: ["loop"],
  },
  {
    id: "half",
    title: "Set the curl to 1",
    body: (
      <>
        <p>
          Take half the whirlpool, (−y, x)/2. Its curl is 1 everywhere, so the total around the edge <em>is</em> the area. And along a straight side, the total needs only the two corners:
        </p>
        <Formula display tex={(c) => `\\text{from } (x_1, y_1) \\text{ to } (x_2, y_2):\\;\\; ${c("area", "\\tfrac12(x_1y_2 - x_2y_1)")}`} />
        <p>
          For the side from (4, 0) to (5, 3), that is ½(4 · 3 − 5 · 0) = 6. Two sides lie on lines through (0, 0) and give 0. Surveyors know this rule as the shoelace formula.
        </p>
      </>
    ),
    instruction: "Walk around and collect the five numbers.",
    notice: (s) => live(s.s >= 1 ? "0 + 6 + 9.5 + 3 + 0 = 18.5. That is the area of the field." : `So far the walk has collected ${num(totalSoFar(s))}.`),
    enter: [{ to: base({ sides: true, names: false, s: 0 }), durationMs: 0, holdMs: 600 }, { to: { s: 1 }, durationMs: 6000 }],
    controls: ["walk"],
  },
  {
    id: "tower",
    title: "Move the tower",
    body: (
      <>
        <p>
          Each number is the area of a triangle, between one side and the point (0, 0). Put a tower at that point. Does it have to stand at a corner?
        </p>
        <p>
          No, it can stand anywhere, even outside the field. Then you walk past some sides clockwise, as seen from the tower. Their triangles count negative, and they take away exactly the ground outside the field that the other triangles cover too much. The curl of the arrows is still 1, so the sum can&rsquo;t change.
        </p>
      </>
    ),
    instruction: "Drag the tower, inside and outside the field.",
    notice: (s) => {
      const w = wedgesOf(s);
      const minus = w.filter((v) => v < 0).length;
      return live(`Tower at ${pair(...s.tower)}: ${minus === 0 ? "no triangle counts" : `${minus} triangle${minus === 1 ? " counts" : "s count"}`} negative, and the sum is ${num(totalAround(s))}.`);
    },
    enter: [
      { to: base({ wide: true, wedges: true, sides: true, names: false }), durationMs: 0, holdMs: 1200 },
      { to: { tower: [2, 2] }, durationMs: 1500, holdMs: 1200 },
      { to: { tower: [-1, -1] }, durationMs: 2000 },
    ],
    controls: ["tower"],
  },
  {
    id: "machine",
    title: "A machine that does it",
    body: (
      <>
        <p>
          There is a machine that measures area in this way, a <em>planimeter</em>. It has two arms with a joint between them. One end is pinned down, and you guide the other end along the edge, once around any shape.
        </p>
        <p>
          A small wheel sits on the second arm. It rolls when the arm moves sideways, and it only slides when the arm moves lengthwise. After one lap, the distance it has rolled times the length of the arm is the area. The reason is Green&rsquo;s theorem again: &ldquo;sideways to the arm&rdquo; is a direction at every point, so it is a field of arrows. Its curl is the same everywhere, 1 divided by the length of the arm.
        </p>
      </>
    ),
    instruction: "Trace the edge and watch the reading.",
    notice: (s) => live(s.trace >= 1 ? `Back at the start, the wheel has rolled ${num(18.5 / ARMS.tracer)} squares. Times ${num(ARMS.tracer)}, that is 18.5.` : `Reading: ${num(readingAt(s.trace))}. On the way it means little. Only the full lap gives the area.`),
    enter: [{ to: base({ mode: "machine", trace: 0 }), durationMs: 0, holdMs: 800 }, { to: { trace: 1 }, durationMs: 8000 }],
    controls: ["trace"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <>
        <p>
          Yes. The five corners are enough: 0 + 6 + 9.5 + 3 + 0 = 18.5 squares. With squares of 10 m by 10 m, the field has an area of exactly 1850 m². You never had to step inside.
        </p>
        <p>
          It is the idea of the fundamental theorem of calculus, one dimension up. There, the two ends of an interval know the sum of all the changes in between. Here, the edge knows the sum of all the curl inside.
        </p>
      </>
    ),
    instruction: "Go to Explore and measure a field of your own.",
    notice: "The numbers on the sides are the whole calculation.",
    enter: [{ to: base({ sides: true, names: true }) }],
    controls: [],
  },
];
