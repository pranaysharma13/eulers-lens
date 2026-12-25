import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { PRESETS, TWO_STAGES, areaAtStop, type MMControl, type MMState } from "./math";
import { entryText, matTex, productTex } from "./tex";

type Step = GuidedStep<MMState, MMControl, keyof MMState>;

const P = (id: string) => PRESETS.find((p) => p.id === id)!.m;

/** Every first keyframe sets every field; steps override what they need. A = the quarter turn, B = the shear. */
const base = (over: Partial<MMState>): MMState => ({
  A: P("turn"),
  B: P("shear"),
  swap: false,
  progress: 2,
  showSquare: false,
  showGhost: false,
  entry: "22",
  ...over,
});

/** Run both stages from the start. */
const stages = TWO_STAGES.slice(1);

/** A small inline matrix, e.g. sm("0 & -1", "1 & 1"). */
const sm = (r1: string, r2: string) => <Formula tex={`\\left[\\begin{smallmatrix} ${r1} \\\\ ${r2} \\end{smallmatrix}\\right]`} />;

const Product = ({ s, box }: { s: MMState; box?: MMState["entry"] }) => (
  <div className="overflow-x-auto">
    <Formula display tex={(c) => productTex(c, s, box)} />
  </div>
);

export const steps: readonly Step[] = [
  {
    id: "one-then-another",
    title: "One move, then another",
    body: (
      <p>
        Take two moves of the whole plane. B is a <em>shear</em>: it slides each point sideways by its height, so î stays
        put and ĵ moves to (1, 1). A is a quarter turn counterclockwise. Watch B act first, then A act on the result. The
        grid is still made of parallel, evenly spaced lines, so the two moves together are one matrix. It is written AB
        and read right to left: B happens first.
      </p>
    ),
    instruction: "Watch both stages, then replay them or drag the stage slider.",
    notice: (s) => (
      <div data-testid="notice-live">
        <p>Shear first, then turn: AB = {sm("0 & -1", "1 & 1")}. Right now:</p>
        <Product s={s} />
      </div>
    ),
    enter: [{ to: base({ progress: 0 }), holdMs: 350 }, ...stages],
    controls: ["play", "stage"],
  },
  {
    id: "columns",
    title: "Follow î and ĵ",
    body: (
      <p>
        To find AB, follow the two basis arrows. B sends î to (1, 0) and ĵ to (1, 1): those are the columns of B. Then A
        turns each one a quarter turn, so (1, 0) becomes (0, 1) and (1, 1) becomes (−1, 1). Those landing spots are the
        columns of AB. In short: the columns of AB are A times the columns of B.
      </p>
    ),
    instruction: "Replay the stages and follow the two colored arrows.",
    notice: (s) => (
      <div data-testid="notice-live">
        <p>A·(1, 0) = (0, 1) and A·(1, 1) = (−1, 1) are the columns of AB.</p>
        <Product s={s} />
      </div>
    ),
    enter: [{ to: base({ showSquare: true }) }],
    controls: ["play"],
  },
  {
    id: "row-column",
    title: "Each entry is a dot product",
    body: (
      <p>
        There is a faster way to get each number. Entry (2, 2) of AB, in row 2 and column 2, is row 2 of A dotted with
        column 2 of B: (1, 0)·(1, 1) = 1·1 + 0·1 = 1. Every entry works this way, so a 2×2 product is four dot products.
        Pick other entries and check them against the columns you just found.
      </p>
    ),
    instruction: "Choose an entry and check its row · column sum.",
    notice: (s) => (
      <div data-testid="notice-live">
        <p>{entryText(s, s.entry)}.</p>
        <Product s={s} box={s.entry} />
      </div>
    ),
    enter: [{ to: base({ entry: "22" }) }],
    controls: ["entry"],
  },
  {
    id: "areas",
    title: "Areas multiply",
    body: (
      <p>
        Watch the unit square. B stretches it upward by 3, so its area becomes 3. Then A stretches it sideways by 2, which
        doubles the area to 6. The determinant is the factor by which a matrix scales areas, so det(AB) = det A · det B,
        here 2 · 3 = 6. This holds for every pair of matrices, even when the shapes look nothing alike.
      </p>
    ),
    instruction: "Watch the area at each stop, or drag the stage slider.",
    notice: (s) => {
      const a = areaAtStop(s);
      return (
        <span data-testid="notice-live">
          Area 1, then 3, then 6 = 2 · 3. {a ? `Right now the square's area is ${a.text}${a.flipped ? " (flipped)" : ""}.` : "Right now the square is moving."}
        </span>
      );
    },
    enter: [{ to: base({ A: P("stretchX"), B: P("stretchY"), showSquare: true, progress: 0 }), holdMs: 350 }, ...stages],
    controls: ["play", "stage"],
  },
  {
    id: "undo",
    title: "Undoing a move",
    body: (
      <>
        <p>
          Some moves can be undone. Below, B tilts the grid and has determinant 2·1 − 1·1 = 1. A puts every point back, so
          AB = I, the identity: overall nothing moved. A is the <em>inverse</em> of B, written B⁻¹. A matrix with
          determinant 0 squashes the plane onto a line. Points that land together can&rsquo;t be pulled apart, so it has no
          inverse.
        </p>
        <Formula display tex={(c) => `A = ${matTex(c, { a: 100, b: -100, c: -100, d: 200 }, 2)},\\quad B = ${matTex(c, { a: 200, b: 100, c: 100, d: 100 }, 2)}`} />
      </>
    ),
    instruction: "Watch the grid warp and come back. Then choose “Squash onto a line” for B.",
    notice: (s) => (
      <div data-testid="notice-live">
        <p>{sm("1 & -1", "-1 & 2")}{sm("2 & 1", "1 & 1")} = I. Right now:</p>
        <Product s={s} />
      </div>
    ),
    enter: [{ to: base({ A: P("mInv"), B: P("m"), showSquare: true, progress: 0 }), holdMs: 350 }, ...stages],
    controls: ["play", "presetsB"],
  },
  {
    id: "predict",
    title: "Guess first",
    body: (
      <>
        <p>
          Back to the turn and the shear. Shearing first and then turning sent î to (0, 1). Now swap them: turn first, then
          shear. Will î land in the same place?
        </p>
        <Predict options={["Yes, the same place", "No, somewhere else", "It depends on the size of the turn"]} testId="predict-order" />
      </>
    ),
    instruction: "Pick your guess, then go on to the next step.",
    notice: <span data-testid="notice-live">Nothing moves in this step. Shear, then turn, sent î to (0, 1) and ĵ to (−1, 1).</span>,
    enter: [{ to: base({}) }],
    controls: [],
  },
  {
    id: "order",
    title: "Back to the question: order matters",
    body: (
      <p>
        Turning first sends î to (0, 1), and the shear then slides it to (1, 1). So turn-then-shear, written BA, sends î to
        (1, 1), while shear-then-turn, AB, sent it to (0, 1) (dashed). The answer to the question is no: the two orders
        put points in different places. The products show it too: BA = {sm("1 & -1", "1 & 0")}, but AB = {sm("0 & -1", "1 & 1")}.
      </p>
    ),
    instruction: "Watch the turn and then the shear. Flip the order with the switch to compare.",
    notice: (s) => (
      <div data-testid="notice-live">
        <p>BA = {sm("1 & -1", "1 & 0")} ≠ AB = {sm("0 & -1", "1 & 1")}. Right now:</p>
        <Product s={s} />
      </div>
    ),
    enter: [{ to: base({ swap: true, showGhost: true, progress: 0 }), holdMs: 350 }, ...stages],
    controls: ["play", "stage", "swap"],
  },
];
