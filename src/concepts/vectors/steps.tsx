import type { GuidedStep } from "@/lib/concepts/types";
import { fmt, rel } from "@/lib/format";
import { add, cross, scale } from "@/lib/math/linear2d";
import { lengthText } from "./Readouts";
import { solve, type Vec, type VectorsControl, type VectorsState } from "./math";

type Step = GuidedStep<VectorsState, VectorsControl, keyof VectorsState>;

const n = (x: number) => fmt(x).text;
const pt = ([x, y]: Vec) => `(${n(x)}, ${n(y)})`;
/** "(4, 2)" with "=" or "≈" in front, from the shared rule. */
const eqPt = (p: Vec) => `${rel(p[0], p[1])} ${pt(p)}`;

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<VectorsState>): VectorsState => ({
  u: [3, 4],
  v: [1, 2],
  c: 1,
  s: 1,
  t: 1,
  target: [3.5, 2.5],
  showComponents: false,
  showScaled: false,
  showSum: false,
  showCombo: false,
  showSpan: false,
  snap: false,
  ...over,
});

const U4: Vec = [2, 1];
const V4: Vec = [-1, 1];

export const steps: readonly Step[] = [
  {
    id: "arrow",
    title: "A vector is an arrow",
    body: (
      <p>
        A vector u = (x, y) is an arrow from the origin: go x to the right and y up. Its length comes from the right
        triangle made by its components: |u| = √(x² + y²).
      </p>
    ),
    instruction: "Drag the tip of u.",
    notice: (s) => (
      <span data-testid="notice-live">
        Length = √(x² + y²). Now u = {pt(s.u)} and |u| = {lengthText(s.u)}.
      </span>
    ),
    enter: [{ to: base({ showComponents: true }) }],
    controls: ["dragU"],
  },
  {
    id: "scale",
    title: "Stretching and flipping: c·u",
    body: <p>Multiplying by a number c multiplies both components: c·(x, y) = (c·x, c·y). The arrow stays on the same line.</p>,
    instruction: "Watch c go from 1 to 2 and then to −1. Then move the c slider, including c = 0.",
    notice: (s) => (
      <span data-testid="notice-live">
        Positive c stretches, negative c flips, and c = 0 gives the zero vector. Now c {rel(s.c)} {n(s.c)} and c·u {eqPt(scale(s.c, s.u))}.
      </span>
    ),
    enter: [
      { to: base({ u: U4, showScaled: true, c: 1 }), holdMs: 400 },
      { to: { c: 2 }, durationMs: 1200, holdMs: 500 },
      { to: { c: -1 }, durationMs: 1800 },
    ],
    controls: ["c", "dragU"],
  },
  {
    id: "add",
    title: "Adding tip to tail",
    body: (
      <p>
        To add u + v, put the tail of v on the tip of u. The result goes from the origin to the new tip. The components simply add.
      </p>
    ),
    instruction: "Drag the tips of u and v.",
    notice: (s) => (
      <span data-testid="notice-live">
        Components add, and going the other way round the parallelogram (v first, then u) lands on the same tip: u + v = v + u{" "}
        {eqPt(add(s.u, s.v))}.
      </span>
    ),
    enter: [{ to: base({ u: [3, 1], v: [1, 2], showSum: true }) }],
    controls: ["dragU", "dragV"],
  },
  {
    id: "combination",
    title: "Linear combinations: s·u + t·v",
    body: (
      <p>
        Stretch u by s and v by t, then add them tip to tail. Can you reach the target T by choosing s and t?
      </p>
    ),
    instruction: "Move the s and t sliders until s·u + t·v lands on T, or press Solve.",
    notice: (s) => {
      const sol = solve(s);
      return (
        <span data-testid="notice-live">
          {sol.kind === "unique" ? (
            <>
              The exact answer is s {rel(sol.s)} {n(sol.s)} and t {rel(sol.t)} {n(sol.t)}. Right now s {rel(s.s)} {n(s.s)} and t {rel(s.t)}{" "}
              {n(s.t)}.
            </>
          ) : (
            "u and v are parallel here, so only targets on their line can be reached."
          )}
        </span>
      );
    },
    enter: [{ to: base({ u: U4, v: V4, s: 1, t: 1, target: [3.5, 2.5], showCombo: true }) }],
    controls: ["s", "t", "solve"],
  },
  {
    id: "span",
    title: "The span: every point you can reach",
    body: (
      <p>
        The faint grid shows the combinations with whole-number s and t. In between, any s and t are allowed, so the
        combinations of u and v fill the whole plane. That set is called the span of u and v.
      </p>
    ),
    instruction: "Drag T anywhere, then press Solve.",
    notice: (s) => {
      const sol = solve(s);
      return (
        <span data-testid="notice-live">
          {sol.kind === "unique" ? (
            <>
              With two non-parallel vectors, every point is reachable. For T = {pt(s.target)} the exact answer is s {rel(sol.s)} {n(sol.s)} and t{" "}
              {rel(sol.t)} {n(sol.t)}.
            </>
          ) : (
            "u and v are parallel here, so the span is only a line."
          )}
        </span>
      );
    },
    enter: [{ to: base({ u: U4, v: V4, s: 1, t: 1, target: [-2, 3], showCombo: true, showSpan: true }) }],
    controls: ["dragTarget", "s", "t", "solve"],
  },
  {
    id: "parallel",
    title: "When u and v are parallel",
    body: (
      <p>
        Here v = 0.5·u, so v points along u. Every combination s·u + t·v = (s + 0.5t)·u is a multiple of u, so it stays on one
        line through the origin.
      </p>
    ),
    instruction: "Try to reach T with the sliders, then drag v off the line.",
    notice: (s) => {
      const d = cross(s.u, s.v);
      const sol = solve(s);
      return (
        <span data-testid="notice-live">
          {sol.kind === "unique" ? (
            <>Now u and v are not parallel (det[u v] {rel(d)} {n(d)} ≠ 0), so T can be reached again.</>
          ) : (
            <>
              u and v are parallel: det[u v] = u₁v₂ − u₂v₁ = 0. Their combinations stay on one line, so{" "}
              {sol.kind === "line-off" || (sol.kind === "origin" && !sol.reachable) ? "this target can’t be reached" : "T, which is on that line, can be reached"}. As
              the columns of a matrix, such a pair gives det = 0.
            </>
          )}
        </span>
      );
    },
    enter: [{ to: base({ u: U4, v: [1, 0.5], s: 1, t: 1, target: [1, 2], showCombo: true, showSpan: true }) }],
    controls: ["dragV", "s", "t"],
  },
];
