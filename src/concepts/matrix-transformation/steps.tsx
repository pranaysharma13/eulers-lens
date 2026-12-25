import { SmallMatrix } from "@/components/SmallMatrix";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { fmt, rel } from "@/lib/format";
import { PRESETS, apply, sameMatrix, type Mat, type MatrixControl, type MatrixState, type Vec } from "./math";

type Step = GuidedStep<MatrixState, MatrixControl, keyof MatrixState>;

const n = (x: number) => fmt(x).text;
const pt = ([x, y]: Vec) => `(${n(x)}, ${n(y)})`;
/** "= (3, 3)" or "≈ (…)", from the shared rule. */
const eqPt = (p: Vec) => `${rel(p[0], p[1])} ${pt(p)}`;

/** Every first keyframe sets all fields; steps override what they need. */
const base = (over: Partial<MatrixState>): MatrixState => ({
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
  ...over,
});

/** The transformation of the opening question: î → (2, 1), ĵ → (−1, 1). */
const A: Mat = { a: 2, b: -1, c: 1, d: 1 };

/** "2·(2, 1) + 1·(−1, 1) = (3, 3)": the recipe of v, with the columns as ingredients. */
function recipe(s: MatrixState) {
  const [x, y] = s.sample;
  return `${n(x)}·${pt([s.a, s.c])} + ${y < 0 ? `(${n(y)})` : n(y)}·${pt([s.b, s.d])} ${eqPt(apply(s, s.sample))}`;
}

export const steps: readonly Step[] = [
  {
    id: "basis",
    title: "Two arrows measure the plane",
    body: (
      <p>
        Before anything moves, look at how you find your way around. One arrow points 1 to the right. It is called î
        (&ldquo;i-hat&rdquo;), and it is (1, 0). The other points 1 up. It is ĵ (&ldquo;j-hat&rdquo;), and it is (0, 1). Lay
        copies of these two arrows end to end and you can walk to every crossing of the grid. They are the <em>basis</em>: the
        two steps everything else is built from.
      </p>
    ),
    instruction: "Find î and ĵ at the origin.",
    notice: "î = (1, 0) and ĵ = (0, 1).",
    enter: [{ to: base({}) }],
    controls: [],
  },
  {
    id: "combination",
    title: "Every point is a recipe",
    body: (
      <p>
        So what does the address (2, 1) really say? Take 2 of î, then 1 of ĵ. Read it as a recipe: î and ĵ are the ingredients,
        and the coordinates are the amounts. Any point (x, y) works the same way: x of î plus y of ĵ. Nothing has moved yet. You
        have only found a new way to read an old address.
      </p>
    ),
    instruction: "Drag the tip of v and read its recipe.",
    notice: (s) => (
      <span data-testid="notice-live">
        v = {pt(s.sample)} = {n(s.sample[0])}·î + {s.sample[1] < 0 ? `(${n(s.sample[1])})` : n(s.sample[1])}·ĵ
      </span>
    ),
    enter: [{ to: base({ showSample: true, snap: true }) }],
    controls: ["dragSample"],
  },
  {
    id: "columns",
    title: "Move the two arrows",
    body: (
      <p>
        Now let the transformation from the question act. It sends î to (2, 1) and ĵ to (−1, 1). Write those two landing spots
        side by side, each as a column, and you have a <em>matrix</em>: A = <SmallMatrix r1={[2, -1]} r2={[1, 1]} />, listed row by row. That is all a
        2×2 matrix is, a note of where the two arrows land. Column 1 is A·î and column 2 is A·ĵ.
      </p>
    ),
    instruction: "Drag the tips of A·î and A·ĵ and watch the columns change.",
    notice: (s) => (
      <span data-testid="notice-live">
        Column 1 is where î lands: A·î = {pt([s.a, s.c])}. Column 2 is where ĵ lands: A·ĵ = {pt([s.b, s.d])}.
      </span>
    ),
    enter: [
      { to: base({ ...A, progress: 0 }), holdMs: 500 },
      { to: { progress: 1 }, durationMs: 1500 },
    ],
    controls: ["dragBasis"],
  },
  {
    id: "grid-follows",
    title: "The whole grid follows",
    body: (
      <p>
        You only said where two arrows go. What about the rest of the plane? Watch the grid. It tilts and stretches, but every
        line stays straight, parallel lines stay parallel, and the gaps between them stay even. The origin doesn&rsquo;t move. A
        transformation that behaves like this is called <em>linear</em>, and it leaves no choice: once the two arrows have
        landed, the grid has to follow.
      </p>
    ),
    instruction: "Press Play to see it again, or drag an arrow and watch the grid keep up.",
    notice: "Straight, parallel and evenly spaced, before and after. The origin stays put.",
    enter: [
      { to: base({ ...A, progress: 0, showTransformedGrid: true }), holdMs: 400 },
      { to: { progress: 1 }, durationMs: 2000 },
    ],
    controls: ["animate", "dragBasis"],
  },
  {
    id: "predict",
    title: "Guess first: where does (2, 1) land?",
    body: (
      <>
        <p>
          The arrows have landed: A·î = (2, 1) and A·ĵ = (−1, 1). The slanted grid shows where every old grid line went. Before
          the move, (2, 1) was 2 steps of î and 1 step of ĵ from the origin. Where is it now?
        </p>
        <Predict options={["(3, 3)", "(5, −1)", "(1, 2)"]} testId="predict-land" />
      </>
    ),
    instruction: "Pick an answer. Counting along the slanted grid can help.",
    notice: "The amounts, 2 and 1, belong to the point. The arrows are what changed.",
    enter: [{ to: base({ ...A, showTransformedGrid: true }) }],
    controls: [],
  },
  {
    id: "recipe",
    title: "Same recipe, new ingredients",
    body: (
      <p>
        It lands on (3, 3). The grid moved as one piece, so (2, 1) is still 2 steps along the first arrow and 1 step along the
        second. Only the arrows are new: 2·(2, 1) + 1·(−1, 1) = (4 − 1, 2 + 1) = (3, 3). That is all there is to multiplying a
        matrix by a vector: x times column 1 plus y times column 2.
      </p>
    ),
    instruction: "Follow the two steps to A·v. Then drag v and predict where A·v goes.",
    notice: (s) => <span data-testid="notice-live">A·v = {recipe(s)}.</span>,
    enter: [
      { to: base({ ...A, progress: 0, showTransformedGrid: true, showSample: true, snap: true }), holdMs: 500 },
      { to: { progress: 1 }, durationMs: 2000 },
    ],
    controls: ["dragSample", "animate"],
  },
  {
    id: "famous",
    title: "Read a matrix at a glance",
    body: (
      <p>
        What does <SmallMatrix r1={[0, -1]} r2={[1, 0]} /> do? Don&rsquo;t calculate. Read the columns: î goes to (0, 1), straight up, and ĵ goes to
        (−1, 0), straight left. Both arrows made a quarter turn, so the whole plane did. Try the others the same way. A shear
        leaves î alone and tips ĵ over. A reflection turns one arrow around.
      </p>
    ),
    instruction: "Pick a preset, read its columns, and say what it does before you press Play.",
    notice: (s) => {
      const p = PRESETS.find((q) => sameMatrix(s, q.m));
      return (
        <span data-testid="notice-live">
          {p ? `${p.label}: ` : "Now "}î goes to {pt([s.a, s.c])} and ĵ to {pt([s.b, s.d])}. The rest of the plane follows them.
        </span>
      );
    },
    enter: [
      { to: base({ a: 0, b: -1, c: 1, d: 0, progress: 0, showTransformedGrid: true }), holdMs: 400 },
      { to: { progress: 1 }, durationMs: 1800 },
    ],
    controls: ["presets", "animate"],
  },
  {
    id: "squash",
    title: "When there is no way back",
    body: (
      <p>
        Here î goes to (1, 0.5) and ĵ goes to (2, 1). Both land on the same line, so everything built from them does too: the
        whole plane is squashed onto it. Now (2, 0) lands on 2·(1, 0.5) = (2, 1). But (0, 1) lands on (2, 1) as well. If you only
        saw the result, you couldn&rsquo;t tell which one it came from. This transformation can&rsquo;t be undone.
      </p>
    ),
    instruction: "Drag v from (2, 0) to (0, 1) and check that A·v is the same.",
    notice: (s) => (
      <span data-testid="notice-live">
        (2, 0) and (0, 1) share a landing spot. Now v = {pt(s.sample)} and A·v {eqPt(apply(s, s.sample))}.
      </span>
    ),
    enter: [
      { to: base({ a: 1, b: 2, c: 0.5, d: 1, progress: 0, sample: [2, 0], showTransformedGrid: true, showSample: true, snap: true }), holdMs: 400 },
      { to: { progress: 1 }, durationMs: 1800 },
    ],
    controls: ["dragSample", "animate"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        (2, 1) lands on (3, 3), and you didn&rsquo;t need a formula for the transformation. Two landing spots were enough, because
        every point keeps its recipe: (x, y) goes to x·(2, 1) + y·(−1, 1). The plane has infinitely many points, and four
        numbers say where all of them go. One thing is still open. This matrix also makes shapes bigger, and the next page,
        the determinant, measures by how much.
      </p>
    ),
    instruction: "v starts exactly on top of A·î, at (2, 1). Drag v away first, then move the arrows too, and check the recipe.",
    notice: (s) => <span data-testid="notice-live">The amounts come from v, the ingredients from the columns: A·v = {recipe(s)}.</span>,
    enter: [{ to: base({ ...A, showTransformedGrid: true, showSample: true, snap: true }) }],
    controls: ["dragSample", "dragBasis"],
  },
];
