import { SmallMatrix } from "@/components/SmallMatrix";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { fmt, rel } from "@/lib/format";
import { orientationText } from "./Readouts";
import { BOX_MATRIX, SHAPES, det, imageOf, shoelace, type DetControl, type DetState } from "./math";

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
  snap: true,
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

/** "area 2 becomes 10 = 5 × 2" for the shape on show. */
function shapeLine(s: DetState) {
  if (s.shape === "none") return <>Pick a shape to compare its area before and after.</>;
  const D = Math.abs(det(s));
  const before = Math.abs(shoelace(SHAPES[s.shape].points));
  const after = Math.abs(shoelace(imageOf(s, SHAPES[s.shape].points)));
  return (
    <>
      The {s.shape} had area {n(before)}. Now its area {rel(after)} {n(after)} {rel(after, D, before)} {n(D)} × {n(before)}.
    </>
  );
}

export const steps: readonly Step[] = [
  {
    id: "square",
    title: "Follow one square",
    body: (
      <p>
        Start with something you can measure: the square between î and ĵ. It is 1 by 1, so its area is 1. Now let the matrix
        <SmallMatrix r1={[2, 1]} r2={[1, 2]} /> act. The two arrows land on (2, 1) and (1, 2), and the square becomes the slanted shape between them.
        Its area is now exactly 3. One matrix, one square, three times the area. Where does the 3 come from?
      </p>
    ),
    instruction: "Drag the tips of A·î and A·ĵ and watch the area change.",
    notice: (s) => {
      const D = Math.abs(det(s));
      return (
        <span data-testid="notice-live">
          The square started with area 1. The shape between the arrows now has area {rel(D) === "=" ? "" : "≈ "}
          {n(D)}.
        </span>
      );
    },
    enter: [
      { to: base({}), holdMs: 500 },
      { to: { a: 2, b: 1, c: 1, d: 2 }, durationMs: 1800 },
    ],
    controls: ["dragBasis"],
  },
  {
    id: "shear",
    title: "Slide without growing",
    body: (
      <p>
        Does moving a corner always change the area? Leave î alone and slide the tip of A·ĵ sideways along the line y = 1. The
        square leans over more and more. But its base is still 1 and its height is still 1, so its area stays 1. Think of a deck
        of cards pushed sideways: it leans, but it is the same cards.
      </p>
    ),
    instruction: "Watch the tip slide to (2, 1). Then drag it further along y = 1, and off that line.",
    notice: (s) => {
      const D = Math.abs(det(s));
      return (
        <span data-testid="notice-live">
          {s.a === 1 && s.c === 0 && s.d === 1 ? "Same base, same height: the area is still 1." : <>Not a pure slide any more: the area {rel(D)} {n(D)}.</>}
        </span>
      );
    },
    enter: [
      { to: base({}), holdMs: 400 },
      { to: { b: 2 }, durationMs: 2500 },
    ],
    controls: ["dragBasis"],
  },
  {
    id: "why-ad-bc",
    title: "Cut it out of a box",
    body: (
      <p>
        Now the question&rsquo;s matrix, with arrows (3, 1) and (1, 2). Put a 4 by 3 box around the shape: area 12. Cut away two
        triangles of 1.5, two triangles of 1 and two squares of 1. That leaves 12 − 3 − 2 − 2 = 5. With letters, for
        columns (a, c) and (b, d), everything cancels down to ad − bc. That number is the <em>determinant</em>, det A.
      </p>
    ),
    instruction: "Find all six pieces in the box. Each one shows its area.",
    notice: (
      <span data-testid="notice-live">
        12 − 3 − 2 − 2 = 5, and ad − bc = 3·2 − 1·1 = 5. This cut fits this arrangement of arrows; Theory shows why the formula always
        works.
      </span>
    ),
    enter: [{ to: base({ ...BOX_MATRIX, showGrid: false, showBox: true }) }],
    controls: [],
  },
  {
    id: "predict",
    title: "Guess first: what about other shapes?",
    body: (
      <>
        <p>
          The 1 by 1 square grew from 1 to 5. Here is a different shape: a 2 by 1 rectangle, with area 2, away from the origin. The
          same matrix <SmallMatrix r1={[3, 1]} r2={[1, 2]} /> is about to act on it. What will its new area be?
        </p>
        <Predict options={["7", "10", "20"]} testId="predict-area" />
      </>
    ),
    instruction: "Pick an answer, then go on to see it move.",
    notice: "Nothing has moved yet: the square has area 1 and the rectangle has area 2.",
    enter: [{ to: base({ shape: "rectangle" }) }],
    controls: [],
  },
  {
    id: "any-shape",
    title: "One factor for everything",
    body: (
      <p>
        It is 10. The rectangle is two 1 by 1 squares side by side, and each of them grows from 1 to 5. Why the same 5? The grid
        lines stay parallel and evenly spaced, so every square of the grid turns into the same slanted shape. It doesn&rsquo;t
        matter where a square sits. The determinant is one number for the whole plane.
      </p>
    ),
    instruction: "Switch to the triangle, then drag the arrows and compare the two areas.",
    notice: (s) => <span data-testid="notice-live">{shapeLine(s)}</span>,
    enter: [
      { to: base({ shape: "rectangle" }), holdMs: 500 },
      { to: { ...BOX_MATRIX }, durationMs: 2000 },
    ],
    controls: ["shape", "dragBasis"],
  },
  {
    id: "flip",
    title: "A minus sign means a mirror",
    body: (
      <p>
        ad − bc can be negative, but an area can&rsquo;t. So what does the sign say? Follow the round arrow. It turns from î to ĵ,
        counterclockwise. Now the two arrows trade places. On the way the square gets thinner, goes flat, and opens up again as its
        own mirror image. The round arrow runs backwards. A negative determinant means the plane has been flipped over.
      </p>
    ),
    instruction: "Watch the round arrow. Then try Rotate 90° and Reflect: only one of them flips.",
    notice: (s) => (
      <span data-testid="notice-live">
        {detLine(s)}. The round arrow&rsquo;s direction: {orientationText(det(s))}.
      </span>
    ),
    enter: [
      { to: base({ a: 2, d: 2, showOrientation: true, showGrid: false }), holdMs: 600 },
      { to: { a: 0, b: 2, c: 2, d: 0 }, durationMs: 3000 },
    ],
    controls: ["presets", "dragBasis"],
  },
  {
    id: "flat",
    title: "Zero means flat",
    body: (
      <p>
        What if the determinant is 0? Then the square has no area left. Here A·ĵ = (2, 1) is exactly twice A·î = (1, 0.5), so both
        arrows lie on one line, and the whole plane is squashed onto it. Many points now share one spot. Nothing can tell them
        apart again, so this matrix can&rsquo;t be undone. Whenever the determinant isn&rsquo;t 0, it can.
      </p>
    ),
    instruction: "Drag one arrow off the line and watch the area come back.",
    notice: (s) => (
      <span data-testid="notice-live">
        {detLine(s)}. {det(s) === 0 ? "Every area is now 0, and there is no way back." : "Not 0, so the plane is no longer flat."}
      </span>
    ),
    enter: [
      { to: base({}), holdMs: 400 },
      { to: { a: 1, b: 2, c: 0.5, d: 1 }, durationMs: 2000 },
    ],
    controls: ["dragBasis"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        The puddle&rsquo;s new area is exactly 10, and its shape doesn&rsquo;t matter. Imagine the puddle covered with tiny grid
        squares. They miss a little at the edge, but smaller squares miss less, as little as you like. Each tiny square grows by the
        same factor, 5, so the whole puddle does too: 5 × 2 = 10. That works for a circle, a cat or a country. For area, one number
        tells you everything about a matrix.
      </p>
    ),
    instruction: "Swap the puddle for the rectangle. Same area before, same area after.",
    notice: (s) => <span data-testid="notice-live">{shapeLine(s)}</span>,
    enter: [
      { to: base({ shape: "puddle", showUnitSquare: false }), holdMs: 600 },
      { to: { ...BOX_MATRIX }, durationMs: 2000 },
    ],
    controls: ["shape", "dragBasis"],
  },
];
