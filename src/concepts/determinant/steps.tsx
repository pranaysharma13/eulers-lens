import type { GuidedStep } from "@/lib/concepts/types";
import { fmt, rel } from "@/lib/format";
import { orientationText } from "./Readouts";
import { SHAPES, det, imageOf, shoelace, type DetControl, type DetState } from "./math";

type Step = GuidedStep<DetState, DetControl, keyof DetState>;

const n = (x: number) => fmt(x).text;
/** "(−1)" for negatives inside a product. */
const p = (x: number) => (x < 0 ? `(${n(x)})` : n(x));

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<DetState>): DetState => ({
  a: 1,
  b: 0,
  c: 0,
  d: 1,
  shape: "none",
  showGrid: true,
  showUnitSquare: true,
  showOrientation: false,
  showBox: false,
  snap: false,
  ...over,
});

/** "det A = 2·2 − 1·1 = 3" with the shared = / ≈ rule. */
function detLine(s: DetState) {
  const D = det(s);
  return (
    <>
      det A = {p(s.a)}·{p(s.d)} − {p(s.b)}·{p(s.c)} {rel(D)} {n(D)}
    </>
  );
}

export const steps: readonly Step[] = [
  {
    id: "recap",
    title: "The unit square's new area",
    body: (
      <p>
        A matrix A sends the unit square (area 1) to the parallelogram spanned by its columns A·î and A·ĵ. Its area is |det A|,
        where det A = ad − bc.
      </p>
    ),
    instruction: "Drag the tips of A·î and A·ĵ.",
    notice: (s) => {
      const D = det(s);
      return (
        <span data-testid="notice-live">
          The parallelogram&rsquo;s area is |det A| {rel(Math.abs(D))} {n(Math.abs(D))}. Here {detLine(s)}.
        </span>
      );
    },
    enter: [{ to: base({ a: 2, b: 1, c: 1, d: 2 }) }],
    controls: ["dragBasis"],
  },
  {
    id: "any-shape",
    title: "Every shape scales by the same factor",
    body: (
      <p>
        The triangle has area 0.5. Its image has a different shape, but its area is multiplied by the same |det A| as the
        unit square.
      </p>
    ),
    instruction: "Drag the column tips and compare the two areas, or switch to the rectangle.",
    notice: (s) => {
      const D = det(s);
      const shape = s.shape === "none" ? null : SHAPES[s.shape];
      if (!shape) return <span data-testid="notice-live">Pick a shape to compare its area with its image&rsquo;s area.</span>;
      const before = Math.abs(shoelace(shape.points));
      const after = Math.abs(shoelace(imageOf(s, shape.points)));
      return (
        <span data-testid="notice-live">
          The {s.shape}&rsquo;s area is multiplied by |det A| too: its area is {n(before)}, and its image&rsquo;s area{" "}
          {rel(after)} {n(after)} {rel(after, Math.abs(D), before)} {n(Math.abs(D))} × {n(before)}.
        </span>
      );
    },
    enter: [{ to: base({ a: 2, b: 1, c: 1, d: 2, shape: "triangle" }) }],
    controls: ["dragBasis", "shape"],
  },
  {
    id: "why-ad-bc",
    title: "Why ad − bc?",
    body: (
      <p>
        Take A = [[3, 1], [1, 2]]. Its parallelogram fits in a 4 × 3 box. Cut away the pieces around it: two triangles of area
        ac/2, two of area bd/2 and two rectangles of area bc.
      </p>
    ),
    instruction: "Match each colored piece with its term in the sum.",
    notice: (
      <span data-testid="notice-live">
        12 − 3 − 2 − 2 = 5 = 3·2 − 1·1 = ad − bc. This picture fits this arrangement of columns; the formula holds for every
        matrix.
      </span>
    ),
    enter: [{ to: base({ a: 3, b: 1, c: 1, d: 2, showGrid: false, showBox: true }) }],
    controls: [],
  },
  {
    id: "shear",
    title: "Shears keep area",
    body: (
      <p>
        A shear [[1, k], [0, 1]] slides each row of the grid sideways. The square slants into a parallelogram with the same base
        and the same height.
      </p>
    ),
    instruction: "Watch k grow from 0 to 2, then drag A·ĵ along the line y = 1.",
    notice: (s) => (
      <span data-testid="notice-live">
        For [[1, k], [0, 1]], det = 1·1 − k·0 = 1 for every k, so the area stays 1 while the shape slants. Keep A·ĵ on y = 1 to stay a shear. Now {detLine(s)}.
      </span>
    ),
    enter: [
      { to: base({ shape: "rectangle" }), holdMs: 400 },
      { to: { b: 2 }, durationMs: 2500 },
    ],
    controls: ["dragBasis"],
  },
  {
    id: "negative",
    title: "Negative det: a flip",
    body: (
      <p>
        Start from 2I, which doubles everything (det = 4). Then move to A = [[0, 2], [2, 0]], which swaps î and ĵ and doubles
        them: a reflection across the line y = x, scaled by 2. The arrow shows the turn from î to ĵ, mapped by A. On the way the
        square flattens (det passes through 0), then reappears mirrored.
      </p>
    ),
    instruction: "Watch the orientation arrow, then try the Reflect preset.",
    notice: (s) => {
      const D = det(s);
      return (
        <span data-testid="notice-live">
          Turn from A·î to A·ĵ: {orientationText(D)}. {D < 0 ? "det A < 0" : D === 0 ? "det A = 0" : "det A > 0"}: {detLine(s)}.
        </span>
      );
    },
    enter: [
      { to: base({ a: 2, d: 2, showOrientation: true, showGrid: false }), holdMs: 600 },
      { to: { a: 0, b: 2, c: 2, d: 0 }, durationMs: 3000 },
    ],
    controls: ["presets", "dragBasis"],
  },
  {
    id: "zero",
    title: "det = 0: squashed flat",
    body: (
      <p>
        Here column 2 is exactly 2 × column 1, so both columns lie on one line. The whole plane collapses onto that line and every
        area becomes 0.
      </p>
    ),
    instruction: "Look at the unit square, then drag a column tip off the line.",
    notice: (s) => {
      const D = det(s);
      return (
        <span data-testid="notice-live">
          {detLine(s)}.{" "}
          {D === 0
            ? "The columns are parallel, so the area is 0. Different points land on the same spot, so the plane can't be unsquashed."
            : "Now det A ≠ 0, so the plane is no longer flattened."}
        </span>
      );
    },
    enter: [{ to: base({ a: 1, b: 2, c: 0.5, d: 1 }) }],
    controls: ["dragBasis"],
  },
];
