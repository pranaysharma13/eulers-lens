import type { GuidedStep } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { PRESETS, det, sameMatrix, type MatrixControl, type MatrixState } from "./math";

type Step = GuidedStep<MatrixState, MatrixControl, keyof MatrixState>;

const n = (x: number) => fmt(x).text;
const eq = (x: number) => (fmt(x).approx ? "≈" : "=");

/** Every first keyframe sets all fields; steps override what they need. */
const BASE = {
  a: 1,
  b: 0,
  c: 0,
  d: 1,
  progress: 1,
  sample: [2, 1],
  snap: false,
  showTransformedGrid: false,
  showUnitSquare: false,
  showSample: false,
} as const satisfies Omit<MatrixState, "sample"> & { sample: readonly [number, number] };

const base = (over: Partial<MatrixState>): MatrixState => ({ ...BASE, sample: [2, 1], ...over });

const A3 = { a: 2, b: -1, c: 1, d: 1 };

export const steps: readonly Step[] = [
  {
    id: "basis",
    title: "The plane and its basis arrows",
    body: (
      <p>
        Two arrows describe the whole plane: î points one unit right and ĵ points one unit up. Every grid line is made
        from steps of î and ĵ.
      </p>
    ),
    instruction: "Find î and ĵ at the origin.",
    notice: "î = (1, 0) and ĵ = (0, 1).",
    enter: [{ to: base({}) }],
    controls: [],
  },
  {
    id: "combination",
    title: "Every vector is a combination of î and ĵ",
    body: <p>The vector v = (x, y) means: go x steps of î, then y steps of ĵ.</p>,
    instruction: "Drag the tip of v.",
    notice: (s) => (
      <span data-testid="notice-live">
        v = ({n(s.sample[0])}, {n(s.sample[1])}) = {n(s.sample[0])}·î + {n(s.sample[1])}·ĵ
      </span>
    ),
    enter: [{ to: base({ showSample: true }) }],
    controls: ["dragSample"],
  },
  {
    id: "columns",
    title: "A matrix moves î and ĵ",
    body: (
      <p>
        A matrix A = [[a, b], [c, d]] sends î to its first column (a, c) and ĵ to its second column (b, d).
      </p>
    ),
    instruction: "Drag the tips of A·î and A·ĵ.",
    notice: (s) => (
      <span data-testid="notice-live">
        Column 1 is where î lands: A·î = ({n(s.a)}, {n(s.c)}). Column 2 is where ĵ lands: A·ĵ = ({n(s.b)}, {n(s.d)}).
      </span>
    ),
    enter: [{ to: base(A3) }],
    controls: ["dragBasis"],
  },
  {
    id: "grid-follows",
    title: "The whole grid follows",
    body: (
      <p>
        Since every point is x·î + y·ĵ, it lands on x·(column 1) + y·(column 2). So once you know where î and ĵ go,
        you know where everything goes.
      </p>
    ),
    instruction: "Watch the grid morph from the identity to A. Press Play to see it again.",
    notice: "Grid lines stay straight, parallel and evenly spaced, and the origin stays put.",
    enter: [
      { to: base({ ...A3, progress: 0, showTransformedGrid: true }), durationMs: 0, holdMs: 400 },
      { to: { progress: 1 }, durationMs: 2000 },
    ],
    controls: ["animate", "dragBasis"],
  },
  {
    id: "famous",
    title: "Famous transformations",
    body: <p>Some matrices have names. This one rotates the plane 90° counterclockwise.</p>,
    instruction: "Try the presets: shear, scale and reflection.",
    notice: (s) => {
      const p = PRESETS.find((q) => sameMatrix(s, q.m));
      return (
        <span data-testid="notice-live">
          {p ? `Now showing: ${p.label}. ` : ""}Watch where î and ĵ land; the rest of the grid follows them.
        </span>
      );
    },
    enter: [{ to: base({ a: 0, b: -1, c: 1, d: 0, showTransformedGrid: true }) }],
    controls: ["presets", "animate"],
  },
  {
    id: "area",
    title: "Area changes by |det A|",
    body: (
      <p>
        The unit square (area 1) becomes a parallelogram. Its area is |det A| = |ad − bc|, so every area in the plane is
        scaled by the same factor.
      </p>
    ),
    instruction: "Drag the arrow tips, type entries, or try Reflect.",
    notice: (s) => {
      const D = det(s);
      return (
        <span data-testid="notice-live">
          Area = |ad − bc| = |{n(s.a)}·{n(s.d)} − {n(s.b)}·{n(s.c)}| {eq(Math.abs(D))} {n(Math.abs(D))}.
          {D < 0 ? " det A is negative: orientation is flipped." : " A reflection makes det A negative: orientation flips."}
        </span>
      );
    },
    enter: [{ to: base({ a: 2, b: 1, c: 0, d: 1.5, showTransformedGrid: true, showUnitSquare: true }) }],
    controls: ["presets", "dragBasis", "entries"],
  },
  {
    id: "squash",
    title: "Squash: det = 0",
    body: (
      <p>
        Here column 2 is exactly 2 × column 1, so both arrows lie on one line. The whole plane collapses onto that line.
      </p>
    ),
    instruction: "Look at the unit square, then drag a tip off the line.",
    notice: (s) => {
      const D = det(s);
      return (
        <span data-testid="notice-live">
          det A = {n(s.a)}·{n(s.d)} − {n(s.b)}·{n(s.c)} {eq(D)} {n(D)}.{" "}
          {D === 0
            ? "Different points land on the same spot, so the transformation can't be undone."
            : "Now det A ≠ 0, so the plane is no longer flattened."}
        </span>
      );
    },
    enter: [{ to: base({ a: 1, b: 2, c: 0.5, d: 1, showTransformedGrid: true, showUnitSquare: true }) }],
    controls: ["presets", "dragBasis"],
  },
];
