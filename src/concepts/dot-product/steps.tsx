import { Formula } from "@/components/Formula";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { SWING, angleBetween, dotText, lengthOf, shadowOf, verdict, type DotControl, type DotState, type Vec } from "./math";

type Step = GuidedStep<DotState, DotControl, keyof DotState>;

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<DotState>): DotState => ({
  u: [3, 1],
  v: [1, 2],
  same: false,
  showProjection: false,
  showAngle: false,
  snap: true,
  ...over,
});

const p = ([x, y]: Vec) => `(${fmt(x).text}, ${fmt(y).text})`;
const now = (s: DotState) => `Right now u = ${p(s.u)}, v = ${p(s.v)} and u·v = ${dotText(s.u, s.v)}.`;
const angleNow = (s: DotState) => {
  const a = angleBetween(s.u, s.v);
  return a.kind === "undefined" ? "there is no angle (an arrow has length 0)" : `θ ${a.exact ? "= " : ""}${a.text}`;
};
const VERDICT = { agree: "they agree", perpendicular: "they are at right angles", oppose: "they point apart", zero: "one arrow is zero" } as const;

export const steps: readonly Step[] = [
  {
    id: "multiply-add",
    title: "Multiply matching parts, then add",
    body: (
      <>
        <p>
          Two arrows start at the origin: u goes to (3, 1) and v goes to (1, 2). Their <em>dot product</em>, written
          u·v, multiplies the two x parts, multiplies the two y parts, and adds the results: 3·1 + 1·2 = 5. Two arrows go
          in and one number comes out. What does that number tell you about the arrows?
        </p>
        <Formula display tex={(c) => `${c("basisI", "u")}\\cdot${c("basisJ", "v")} = ${c("basisI", "u_1")}${c("basisJ", "v_1")} + ${c("basisI", "u_2")}${c("basisJ", "v_2")}`} />
      </>
    ),
    instruction: "Drag the tips of u and v and watch the number in the corner.",
    notice: (s) => <span data-testid="notice-live">For (3, 1) and (1, 2): 3·1 + 1·2 = 5. {now(s)}</span>,
    enter: [{ to: base({}) }],
    controls: ["dragU", "dragV"],
  },
  {
    id: "predict",
    title: "Guess first",
    body: (
      <>
        <p>
          Keep u = (3, 1) where it is. Now let v swing once all the way around the origin, keeping its length. The dot
          product changes as v turns. What do you expect it to do?
        </p>
        <Predict
          options={["Stay positive the whole way", "Shrink and grow, but never go below 0", "Go positive, through 0, negative and back"]}
          testId="predict-swing"
        />
      </>
    ),
    instruction: "Pick your guess, then go on to the next step.",
    notice: <span data-testid="notice-live">Nothing moves in this step. v = (1.5, 0.5) points the same way as u, and u·v = 4.5 + 0.5 = 5.</span>,
    enter: [{ to: base({ v: [1.5, 0.5] }) }],
    controls: [],
  },
  {
    id: "swing",
    title: "Agree, right angle, oppose",
    body: (
      <p>
        Here is the swing. When v points the same way as u, the dot product is at its largest, 5. A quarter turn later the
        arrows are square to each other and it is exactly 0. Pointing the opposite way it reaches −5, its most negative.
        So the sign tells you whether two arrows agree, meet at a right angle, or point apart.
      </p>
    ),
    instruction: "Watch v swing. Swing it again with the button, or drag v yourself.",
    notice: (s) => (
      <span data-testid="notice-live">
        At the four stops u·v is 5, 0, −5 and 0. Right now {angleNow(s)}, u·v = {dotText(s.u, s.v)}, so {VERDICT[verdict(s.u, s.v)]}.
      </span>
    ),
    enter: [{ to: base({ v: [1.5, 0.5], showAngle: true }), durationMs: 400, holdMs: 300 }, ...SWING.slice(1)],
    controls: ["sweep", "dragV"],
  },
  {
    id: "zero",
    title: "Zero means a right angle",
    body: (
      <p>
        Try u = (2, 1) and v = (−1, 2). The dot product is 2·(−1) + 1·2 = −2 + 2 = 0, and the small square where the arrows
        meet marks an angle of exactly 90°. This always works: two arrows that are not zero are perpendicular exactly when their
        dot product is 0. Two multiplications and one addition settle a question about angles, with no protractor.
      </p>
    ),
    instruction: "Drag either tip off the right angle, then find another right angle.",
    notice: (s) => (
      <span data-testid="notice-live">
        (2, 1)·(−1, 2) = 0. {now(s)} {verdict(s.u, s.v) === "perpendicular" ? "That is a right angle." : `That is not 0, so ${angleNow(s)}.`}
      </span>
    ),
    enter: [{ to: base({ u: [2, 1], v: [-1, 2], showAngle: true }) }],
    controls: ["dragU", "dragV"],
  },
  {
    id: "self",
    title: "An arrow with itself",
    body: (
      <>
        <p>
          What if both arrows are the same? For u = (3, 1), u·u = 3·3 + 1·1 = 10. That is the Pythagorean theorem in
          disguise: the length of u is √(3² + 1²) = √10, so u·u is the length squared. The dot product knows about
          lengths as well as directions.
        </p>
        <Formula display tex={(c) => `${c("basisI", "u")}\\cdot${c("basisI", "u")} = |${c("basisI", "u")}|^2`} />
      </>
    ),
    instruction: "Drag u. Both arrows are now the same arrow.",
    notice: (s) => {
      const L = lengthOf(s.u);
      const len = L.exact ? `${L.radical} = ${L.simplified}` : `${L.radical} ≈ ${fmt(L.value).text}`;
      return (
        <span data-testid="notice-live">
          (3, 1)·(3, 1) = 10 = (√10)². Right now u = {p(s.u)}, u·u = {dotText(s.u, s.u)} and |u| = {len}.
        </span>
      );
    },
    enter: [{ to: base({ same: true }) }],
    controls: ["dragU"],
  },
  {
    id: "shadow",
    title: "The shadow of one arrow on another",
    body: (
      <p>
        From the tip of u, drop a line that meets v&rsquo;s line (dashed) at a right angle. The part of v&rsquo;s line
        from the origin to that foot is the <em>shadow</em> of u. For u = (3, 1) its length is u·v / |v| = 5/√5 = √5 ≈
        2.236, and the shadow ends exactly at (1, 2), the tip of v. Turn that around: u·v = shadow length × |v| = √5 · √5
        = 5.
      </p>
    ),
    instruction: "Drag u and watch the shadow slide along v's line.",
    notice: (s) => {
      const sh = shadowOf(s.u, s.v);
      return (
        <span data-testid="notice-live">
          For (3, 1) on (1, 2) the shadow is the arrow (1, 2), length √5 ≈ 2.236.{" "}
          {sh.kind === "shadow" ? `Right now the shadow length is ${sh.length.full} and u·v = ${dotText(s.u, s.v)}.` : "Right now v is zero, so there is no shadow."}
        </span>
      );
    },
    enter: [{ to: base({ showProjection: true }) }],
    controls: ["dragU", "dragV"],
  },
  {
    id: "behind",
    title: "A shadow that falls behind",
    body: (
      <p>
        Now point v to (−2, 1). The dot product is 3·(−2) + 1·1 = −5. The shadow of u still lands on v&rsquo;s line, but
        on the far side of the origin, pointing away from v. That is what a negative dot product means: the shadow falls
        backwards, and the angle between the arrows is more than 90°.
      </p>
    ),
    instruction: "Drag v around and see when the shadow flips to the other side.",
    notice: (s) => {
      const sh = shadowOf(s.u, s.v);
      return (
        <span data-testid="notice-live">
          For (3, 1) and (−2, 1): u·v = −5 and the shadow is the arrow (2, −1), length −√5 ≈ −2.236 measured along v.{" "}
          {sh.kind === "shadow" ? `Right now u·v = ${dotText(s.u, s.v)} and ${angleNow(s)}.` : "Right now v is zero, so there is no shadow."}
        </span>
      );
    },
    enter: [{ to: base({ v: [-2, 1], showProjection: true, showAngle: true }) }],
    controls: ["dragV"],
  },
  {
    id: "answer",
    title: "Back to the question: the exact angle",
    body: (
      <>
        <p>
          The shadow of u has length |u| cos θ, where θ is the angle between the arrows (cosine from the unit circle). So
          u·v = |u| |v| cos θ. For (3, 1) and (1, 2): 5 = √10 · √5 · cos θ, so cos θ = 5/√50 = √2/2, and θ is exactly
          45°. For (3, 1) and (−2, 1) the same steps give cos θ = −√2/2, so θ = 135°.
        </p>
        <Formula
          display
          tex={(c) => `${c("basisI", "u")}\\cdot${c("basisJ", "v")} = |${c("basisI", "u")}|\\,|${c("basisJ", "v")}|\\,${c("input", "\\cos\\theta")}`}
        />
      </>
    ),
    instruction: "Watch v swing from 135° to 45°, then drag either arrow.",
    notice: (s) => (
      <span data-testid="notice-live">
        (3, 1) and (1, 2) meet at exactly 45°; (3, 1) and (−2, 1) at exactly 135°. Right now u·v = {dotText(s.u, s.v)} and {angleNow(s)}.
      </span>
    ),
    enter: [{ to: base({ v: [-2, 1], showAngle: true }), holdMs: 900 }, { to: { v: [1, 2] }, durationMs: 1300 }],
    controls: ["dragU", "dragV"],
  },
];
