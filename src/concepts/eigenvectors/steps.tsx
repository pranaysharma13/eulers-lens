import { Formula } from "@/components/Formula";
import type { GuidedStep } from "@/lib/concepts/types";
import { fmt, rel } from "@/lib/format";
import { caseNote, eigenVectorsText } from "./Readouts";
import { apply, eigen2x2, isEigenDirection, stretchOf, turnDeg, unitAt, type EigenControl, type EigenState } from "./math";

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

const SYM = { a: 2, b: 1, c: 1, d: 2 };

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
  const turn = turnDeg(s, v);
  return (
    <>
      Right now Av turns {rel(turn)} {n(turn)}° away from v&rsquo;s line.
    </>
  );
}

export const steps: readonly Step[] = [
  {
    id: "most-turn",
    title: "Most vectors get knocked off their line",
    body: (
      <p>
        Here A = [[2, 1], [1, 2]]. The unit vector v sits on the circle, and the dashed line is v&rsquo;s own line through the
        origin. Compare v with its image Av.
      </p>
    ),
    instruction: "Drag v around the circle.",
    notice: (s) => <span data-testid="notice-live">Av usually points off v&rsquo;s line. {status(s)}</span>,
    enter: [{ to: base({}) }],
    controls: ["dragV"],
  },
  {
    id: "along-1-1",
    title: "Along (1, 1): stretched by 3",
    body: <p>Point v along (1, 1). Then Av = A(1, 1)/√2 = (3, 3)/√2 = 3v.</p>,
    instruction: "Watch v turn to 45°, then drag it away and back.",
    notice: (s) => <span data-testid="notice-live">Along (1, 1), Av stays on v&rsquo;s line, stretched by 3. {status(s)}</span>,
    enter: [
      { to: base({}), holdMs: 300 },
      { to: { theta: Math.PI / 4 }, durationMs: 1200 },
    ],
    controls: ["dragV"],
  },
  {
    id: "along-1-m1",
    title: "Along (1, −1): λ = 1",
    body: <p>Now point v along (1, −1). Then Av = (2 − 1, 1 − 2)/√2 = (1, −1)/√2 = v.</p>,
    instruction: "Watch v turn clockwise to −45° (the readout gives the same angle as 315°), then drag it.",
    notice: (s) => (
      <span data-testid="notice-live">λ = 1 means Av = 1·v: this direction doesn&rsquo;t change at all. {status(s)}</span>
    ),
    enter: [
      { to: base({ theta: Math.PI / 4 }), holdMs: 300 },
      { to: { theta: -Math.PI / 4 }, durationMs: 1200 },
    ],
    controls: ["dragV"],
  },
  {
    id: "finding",
    title: "Finding eigenvalues",
    body: (
      <>
        <p>
          Av = λv means (A − λI)v = 0 for some v ≠ 0. That happens exactly when A − λI squashes the plane, so its determinant is 0:
        </p>
        <Formula display tex="\det(A - \lambda I) = (2 - \lambda)^2 - 1 = \lambda^2 - 4\lambda + 3 = 0" />
        <p>
          So λ = 3 or λ = 1. Each λ has an eigen-line: the directions v with Av = λv.
        </p>
      </>
    ),
    instruction: "Drag v, or press Sweep, and watch Av line up with v on the eigen-lines (labelled λ).",
    notice: (s) => {
      const e = eigen2x2(s);
      return (
        <span data-testid="notice-live">
          λ² − 4λ + 3 = 0 ⇒ λ = 3, 1. The eigen-lines: {eigenVectorsText(e).join("; ")}. {status(s)}
        </span>
      );
    },
    enter: [{ to: base({ ...SYM, showEigenLines: true }) }],
    controls: ["dragV", "sweep"],
  },
  {
    id: "reflection",
    title: "Reflection: λ = −1",
    body: (
      <p>
        A = [[1, 0], [0, −1]] mirrors the plane in the x-axis. Vectors along the x-axis stay put (λ = 1). Vectors along the y-axis
        are flipped to point the other way (λ = −1).
      </p>
    ),
    instruction: "Drag v to the x-axis and to the y-axis.",
    notice: (s) => (
      <span data-testid="notice-live">
        λ = −1 flips v but keeps it on its line, so it still counts as an eigenvector. {status(s)}
      </span>
    ),
    enter: [{ to: base({ a: 1, b: 0, c: 0, d: -1, theta: Math.PI / 2, showEigenLines: true }) }],
    controls: ["dragV"],
  },
  {
    id: "shear",
    title: "Shear: only one eigen-direction",
    body: (
      <p>
        A = [[1, 1], [0, 1]] slides points sideways. Its characteristic equation is (1 − λ)² = 0, so λ = 1 is repeated, but only
        one line keeps its direction.
      </p>
    ),
    instruction: "Press Sweep and watch for the moments when Av lines up with v.",
    notice: (s) => (
      <span data-testid="notice-live">
        Only one eigen-direction: the x-axis, with λ = 1. Every other v is pushed off its line. {status(s)}
      </span>
    ),
    enter: [{ to: base({ a: 1, b: 1, c: 0, d: 1, theta: Math.PI / 3, showEigenLines: true }) }],
    controls: ["dragV", "sweep"],
  },
  {
    id: "rotation",
    title: "Rotation: no real eigenvectors",
    body: (
      <p>
        A = [[0, −1], [1, 0]] rotates every vector by 90°. Its characteristic equation is λ² + 1 = 0, which has no real solution:
        λ = ±i.
      </p>
    ),
    instruction: "Watch v sweep once around the circle.",
    notice: (s) => {
      const e = eigen2x2(s);
      const Av = apply(s, unitAt(s.theta));
      return (
        <span data-testid="notice-live">
          Every vector turns, so there are no real eigenvectors (λ² + 1 = 0). {caseNote(e)}{" "}
          {Av[0] === 0 && Av[1] === 0 ? "" : status(s)}
        </span>
      );
    },
    enter: [
      { to: base({ a: 0, b: -1, c: 1, d: 0, theta: 0, showEigenLines: true }), holdMs: 300 },
      { to: { theta: 2 * Math.PI, sweeping: true }, durationMs: 8000 },
      { to: { sweeping: false }, durationMs: 0 },
    ],
    controls: ["dragV", "sweep"],
  },
];
