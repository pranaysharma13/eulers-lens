import { Formula } from "@/components/Formula";
import { SmallMatrix } from "@/components/SmallMatrix";
import { Predict } from "@/components/story/Predict";
import type { GuidedStep } from "@/lib/concepts/types";
import { fmt, rel } from "@/lib/format";
import { isEigenDirection, stretchOf, turnDeg, unitAt, type EigenControl, type EigenState } from "./math";

type Step = GuidedStep<EigenState, EigenControl, keyof EigenState>;

const n = (x: number) => fmt(x).text;

/** Every first keyframe sets every field; steps override what they need. */
const base = (over: Partial<EigenState>): EigenState => ({
  a: 2,
  b: 1,
  c: 1,
  d: 2,
  theta: Math.PI / 6,
  sweeping: false,
  showGrid: false,
  showLine: true,
  showEigenLines: false,
  magnet: true,
  snap: false,
  ...over,
});

/** Live line: "Av = λv with λ = 3" on an eigen-line, otherwise how far Av turns from v. */
function status(s: EigenState) {
  const v = unitAt(s.theta);
  if (isEigenDirection(s, v)) {
    const lam = stretchOf(s, v);
    return (
      <>
        Right now Av = λv with λ {rel(lam)} {n(lam)}.
      </>
    );
  }
  const turn = Math.abs(turnDeg(s, v));
  return (
    <>
      Right now Av points {rel(turn)} {n(turn)}° away from v.
    </>
  );
}

export const steps: readonly Step[] = [
  {
    id: "most-turn",
    title: "Most arrows get turned",
    body: (
      <p>
        The matrix here is A = <SmallMatrix r1={[2, 1]} r2={[1, 2]} />. Pick any arrow v of length 1, so its tip sits on the dashed circle. The matrix
        sends it to a new arrow, Av. The thin dashed line is v&rsquo;s own line, and Av has left it: the matrix has turned v as
        well as stretched it. Move v and Av swings around too, usually somewhere off the line.
      </p>
    ),
    instruction: "Drag v around the circle and compare Av with v’s line.",
    notice: (s) => <span data-testid="notice-live">Almost everywhere, Av leaves v&rsquo;s line. {status(s)}</span>,
    enter: [{ to: base({}) }],
    controls: ["dragV"],
  },
  {
    id: "along-1-1",
    title: "One that doesn’t turn",
    body: (
      <p>
        Now point v along (1, 1). The matrix sends (1, 1) to 1·(2, 1) + 1·(1, 2) = (3, 3), which is just 3·(1, 1). So Av is three
        times as long as v, and it points the same way. An arrow that stays on its own line is called an <em>eigenvector</em>, and
        its stretch factor is its <em>eigenvalue</em>, written λ (&ldquo;lambda&rdquo;). Here λ = 3.
      </p>
    ),
    instruction: "Watch v turn to 45°. Then drag it a little to each side.",
    notice: (s) => <span data-testid="notice-live">Along (1, 1) the matrix only stretches. {status(s)}</span>,
    enter: [
      { to: base({}), holdMs: 300 },
      { to: { theta: Math.PI / 4 }, durationMs: 1200 },
    ],
    controls: ["dragV"],
  },
  {
    id: "predict",
    title: "Guess first: how many lines?",
    body: (
      <>
        <p>
          The line through (1, 1) stays put: every arrow on it lands on the same line. Are there more lines like that? Imagine v
          going once around the circle, with this same matrix. How many lines through the origin does the matrix keep?
        </p>
        <Predict options={["One", "Two", "Every line"]} testId="predict-lines" />
      </>
    ),
    instruction: "Pick an answer, then go on to watch v turn.",
    notice: "One line is certain: the one through (1, 1), stretched by 3.",
    enter: [{ to: base({ theta: Math.PI / 4 }) }],
    controls: [],
  },
  {
    id: "along-1-m1",
    title: "A second line, not stretched at all",
    body: (
      <p>
        There are exactly two. The other goes through (1, −1). The matrix sends (1, −1) to (2, 1) − (1, 2) = (1, −1), so nothing
        happens to it at all: λ = 1. These two lines are the skeleton of the matrix. Along one it stretches by 3, along the other
        by 1, and every other arrow is a mix of the two, pulled towards the stronger one.
      </p>
    ),
    instruction: "Press Sweep and count: Av lines up four times, twice on each line.",
    notice: (s) => <span data-testid="notice-live">Two lines are kept, one with λ = 3 and one with λ = 1. {status(s)}</span>,
    enter: [
      { to: base({ theta: Math.PI / 4 }), holdMs: 300 },
      { to: { theta: -Math.PI / 4 }, durationMs: 1800 },
      { to: { showEigenLines: true }, durationMs: 0 },
    ],
    controls: ["dragV", "sweep"],
  },
  {
    id: "finding",
    title: "Find them without looking",
    body: (
      <>
        <p>
          You want Av = λv. Move everything to one side: (A − λI)v = 0, where I is the matrix that changes nothing. So A − λI must
          send a nonzero arrow to zero. Only a matrix that flattens the plane does that, so its determinant is 0:
        </p>
        <Formula
          display
          tex={(k) =>
            `\\begin{aligned} (2 - ${k("eigen", "\\lambda")})^2 - 1 &= ${k("eigen", "\\lambda")}^2 - 4${k("eigen", "\\lambda")} + 3 \\\\[2pt] &= (${k("eigen", "\\lambda")} - 3)(${k("eigen", "\\lambda")} - 1) = 0 \\end{aligned}`
          }
        />
        <p>That gives λ = 3 and λ = 1, the two you saw. And a quadratic has at most two solutions.</p>
      </>
    ),
    instruction: "Drag v onto each solid line and check its λ.",
    notice: (s) => <span data-testid="notice-live">First find λ from the determinant, then the line that belongs to it. {status(s)}</span>,
    enter: [{ to: base({ showEigenLines: true }) }],
    controls: ["dragV", "sweep"],
  },
  {
    id: "flipped",
    title: "Flipped still counts",
    body: (
      <p>
        Take the mirror <SmallMatrix r1={[1, 0]} r2={[0, -1]} />, which turns the picture upside down across the x-axis. An arrow along the x-axis is left
        alone, so λ = 1. An arrow along the y-axis ends up pointing the opposite way. Was it turned? It is still on its own line,
        just backwards, so it counts: Av = −1·v, and λ = −1. A negative eigenvalue means a flip along the line.
      </p>
    ),
    instruction: "Drag v from the y-axis to the x-axis.",
    notice: (s) => <span data-testid="notice-live">What matters is the line, not which way the arrow points. {status(s)}</span>,
    enter: [{ to: base({ a: 1, b: 0, c: 0, d: -1, theta: Math.PI / 2, showEigenLines: true }) }],
    controls: ["dragV"],
  },
  {
    id: "shear",
    title: "Down to one line",
    body: (
      <p>
        Must there always be two lines? Try the shear <SmallMatrix r1={[1, 1]} r2={[0, 1]} />, which slides everything sideways: the higher up, the
        further. Only arrows with no height stay on their line, and those lie along the x-axis. The equation agrees:
        (1 − λ)² = 0 has just one solution, λ = 1. One line is left. Can a matrix lose that one too?
      </p>
    ),
    instruction: "Press Sweep and watch for Av lining up with v.",
    notice: (s) => <span data-testid="notice-live">Only the x-axis is kept, with λ = 1. {status(s)}</span>,
    enter: [{ to: base({ a: 1, b: 1, c: 0, d: 1, theta: Math.PI / 3, showEigenLines: true }) }],
    controls: ["dragV", "sweep"],
  },
  {
    id: "answer",
    title: "Back to the question",
    body: (
      <p>
        No, not every matrix keeps an arrow on its line. The quarter turn <SmallMatrix r1={[0, -1]} r2={[1, 0]} /> moves every arrow 90° away. The
        equation knows it as well: λ² + 1 = 0 has no real solution, because a square is never −1. So a matrix can keep two lines,
        one line or none. If it only scales, like 2I, it keeps every line. Those kept lines tell you what a matrix really does.
      </p>
    ),
    instruction: "Watch v go once around. Av never catches its line.",
    notice: (s) => <span data-testid="notice-live">Every arrow turns by 90°, so there are no real eigenvectors. {status(s)}</span>,
    enter: [
      { to: base({ a: 0, b: -1, c: 1, d: 0, theta: 0, showEigenLines: true }), holdMs: 300 },
      { to: { theta: 2 * Math.PI, sweeping: true }, durationMs: 8000 },
      { to: { sweeping: false }, durationMs: 0 },
    ],
    controls: ["dragV", "sweep"],
  },
];
