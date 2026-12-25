import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { fmt, rel } from "@/lib/format";
import { add, cross, scale } from "@/lib/math/linear2d";
import { lengthText } from "./Readouts";
import { lengthOf, reaches, solve, type Vec, type VectorsControl, type VectorsState } from "./math";

type Step = GuidedStep<VectorsState, VectorsControl, keyof VectorsState>;

const n = (x: number) => fmt(x).text;
const pt = ([x, y]: Vec) => `(${n(x)}, ${n(y)})`;
/** "(4, 2)" with "=" or "≈" in front, from the shared rule. */
const eqPt = (p: Vec) => `${rel(p[0], p[1])} ${pt(p)}`;

/** The two arrows of the opening question, and the point to land on. */
const U: Vec = [2, 1];
const V: Vec = [-1, 1];
const GOAL: Vec = [3.5, 2.5];

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<VectorsState>): VectorsState => ({
  u: U,
  v: V,
  c: 1,
  s: 1,
  t: 1,
  target: GOAL,
  showV: false,
  showComponents: false,
  showScaled: false,
  showSum: false,
  showCombo: false,
  showSpan: false,
  snap: false,
  ...over,
});

/** A length without its square root when it comes out even: "5", but "√5 ≈ 2.236". */
function shortLength(p: Vec) {
  const L = lengthOf(p);
  return L.exact ? n(L.value) : lengthText(p);
}

/** "s = 2 and t = 0.5", with the shared = / ≈ rule. */
const st = (s: number, t: number) => `s ${rel(s)} ${n(s)} and t ${rel(t)} ${n(t)}`;

export const steps: readonly Step[] = [
  {
    id: "arrow",
    title: "A vector is an arrow",
    body: (
      <p>
        &ldquo;Go 3 to the right and 4 up.&rdquo; That is one instruction, and you can draw it as one arrow. An arrow like this is
        called a <em>vector</em>, written u = (3, 4). How long is it? The arrow is the long side of a right triangle with legs 3
        and 4, so by the Pythagorean theorem its length, written |u|, is √(3² + 4²) = √25 = 5.
      </p>
    ),
    instruction: "Drag the tip of u and watch its two parts and its length.",
    notice: (s) => (
      <span data-testid="notice-live">
        Two numbers fix both the direction and the length. Now u = {pt(s.u)} and |u| = {lengthText(s.u)}.
      </span>
    ),
    enter: [{ to: base({ u: [3, 4], showComponents: true, snap: true }) }],
    controls: ["dragU"],
  },
  {
    id: "scale",
    title: "Go further, or go back",
    body: (
      <p>
        Take the first arrow from the question, u = (2, 1). Follow it twice and you have moved 2·u = (4, 2). Follow it backwards
        and you have moved −1·u = (−2, −1). Multiplying an arrow by a number c multiplies both of its parts by c. The arrow gets
        longer, shorter or flips around. What it never does is leave its own line.
      </p>
    ),
    instruction: "Watch c go to 2, then to −1. Then move c yourself, and try 0.",
    notice: (s) => (
      <span data-testid="notice-live">
        Every c·u lies on one line through the origin. Now c {rel(s.c)} {n(s.c)} and c·u {eqPt(scale(s.c, s.u))}.
      </span>
    ),
    enter: [
      { to: base({ showScaled: true }), holdMs: 400 },
      { to: { c: 2 }, durationMs: 1200, holdMs: 500 },
      { to: { c: -1 }, durationMs: 1800 },
    ],
    controls: ["c", "dragU"],
  },
  {
    id: "add",
    title: "One arrow, then another",
    body: (
      <p>
        Make two moves in a row: first u = (3, 1), then v = (1, 2). Where do you end up? Start v where u stopped, tip to tail.
        In all you go 3 + 1 = 4 right and 1 + 2 = 3 up. That total is the <em>sum</em> u + v = (4, 3). Swap the order and you walk
        the other two sides of the shape, to the same place.
      </p>
    ),
    instruction: "Follow both dashed routes to u + v, then drag u and v.",
    notice: (s) => (
      <span data-testid="notice-live">
        Right adds to right, up adds to up, and the order doesn&rsquo;t matter: u + v = v + u {eqPt(add(s.u, s.v))}.
      </span>
    ),
    enter: [{ to: base({ u: [3, 1], v: [1, 2], showSum: true, snap: true }) }],
    controls: ["dragU", "dragV"],
  },
  {
    id: "predict",
    title: "Guess first: how long is the sum?",
    body: (
      <>
        <p>
          Here u is 3 long and v is 4 long, and they meet at a right angle. You walk along u, then along v. How far are you from
          where you started, in a straight line?
        </p>
        <Predict options={["7", "5", "1"]} testId="predict-length" />
      </>
    ),
    instruction: "Pick an answer, then go on to see the sum.",
    notice: "You walk 3 + 4 = 7 in all. The question is how far away that takes you.",
    enter: [{ to: base({ u: [3, 0], v: [0, 4], showV: true }) }],
    controls: [],
  },
  {
    id: "lengths",
    title: "Lengths don’t simply add",
    body: (
      <p>
        You are exactly 5 away. The sum is (3, 4), the arrow you measured at the start. So 3 and 4 made 5, not 7. The parts of
        two arrows add, but their lengths don&rsquo;t, because the arrows can point in different directions. With these lengths
        the sum could be anything from 1, when they pull against each other, to 7, when they point the same way.
      </p>
    ),
    instruction: "Drag v around and look for the longest and the shortest sum.",
    notice: (s) => (
      <span data-testid="notice-live">
        The direct way is never longer than the two moves. Now |u| = {shortLength(s.u)}, |v| = {shortLength(s.v)} and |u + v| ={" "}
        {shortLength(add(s.u, s.v))}.
      </span>
    ),
    enter: [{ to: base({ u: [3, 0], v: [0, 4], showSum: true, snap: true }) }],
    controls: ["dragU", "dragV"],
  },
  {
    id: "mix",
    title: "Mix two arrows",
    body: (
      <p>
        Now the question. You may go s times along u = (2, 1) and t times along v = (−1, 1), with any numbers s and t you like.
        That mix, s·u + t·v, is called a <em>linear combination</em>. The sliders are your two controls. One unit of each only
        gets you to (1, 2). Can you find the s and t that land on T = (3.5, 2.5)?
      </p>
    ),
    instruction: "Move s and t until the mix lands on T. If you get stuck, press Solve.",
    notice: (s) => {
      const sol = solve(s);
      return (
        <span data-testid="notice-live">
          {sol.kind === "unique" ? (
            reaches(s) ? (
              <>✓ You are exactly on T, with {st(s.s, s.t)}.</>
            ) : (
              <>
                There is exactly one way: {st(sol.s, sol.t)}. Right now {st(s.s, s.t)}.
              </>
            )
          ) : (
            "u and v lie on one line here, so only targets on that line can be reached."
          )}
        </span>
      );
    },
    enter: [{ to: base({ showCombo: true }) }],
    controls: ["s", "t", "solve"],
  },
  {
    id: "parallel",
    title: "When two arrows are no better than one",
    body: (
      <p>
        Swap the second arrow for v = (1, 0.5) and aim for T = (1, 2). Try as long as you like: you won&rsquo;t get there. This v
        is half of u, so it points along the same line. Going along v is just going along u in smaller steps, and no mix ever
        leaves that line. Two arrows only help if they point along <em>different</em> lines.
      </p>
    ),
    instruction: "Try to reach T with s and t. Then drag v off the line and press Solve.",
    notice: (s) => {
      const d = cross(s.u, s.v);
      return (
        <span data-testid="notice-live">
          {solve(s).kind === "unique" ? (
            <>Now u and v point along different lines (u₁v₂ − u₂v₁ {rel(d)} {n(d)}, not 0), so T can be reached.</>
          ) : (
            <>All the mixes stay on one line, and T is off it. The test for this is u₁v₂ − u₂v₁ = 0, here 2·0.5 − 1·1 = 0.</>
          )}
        </span>
      );
    },
    enter: [{ to: base({ v: [1, 0.5], target: [1, 2], showCombo: true, showSpan: true }) }],
    controls: ["dragV", "s", "t", "solve"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        Yes, you can land on (3.5, 2.5): go 2 along (2, 1) and 1/2 along (−1, 1). Is any point out of reach? No. To reach (x, y),
        take s = (x + y)/3 and t = (2y − x)/3. Those numbers exist for every x and y. The two arrows lay a slanted grid over the
        whole plane, and s and t are simply a point&rsquo;s address on it. All the points a pair can reach are called its{" "}
        <em>span</em>.
      </p>
    ),
    instruction: "Drag T anywhere, then press Solve.",
    notice: (s) => {
      const sol = solve(s);
      return (
        <span data-testid="notice-live">
          Wherever T is, one pair of numbers reaches it.{" "}
          {sol.kind === "unique" && (
            <>
              For T = {pt(s.target)}: {st(sol.s, sol.t)}.
            </>
          )}
        </span>
      );
    },
    enter: [{ to: base({ s: 2, t: 0.5, showCombo: true, showSpan: true, snap: true }) }],
    controls: ["dragTarget", "s", "t", "solve"],
  },
];
