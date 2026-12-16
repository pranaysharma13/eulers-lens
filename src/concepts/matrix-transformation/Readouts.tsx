import { Formula } from "@/components/Formula";
import { Readout } from "@/components/Readout";
import { fmt, texNum } from "@/lib/format";
import { apply, det, type MatrixState } from "./math";


export function Readouts({ state }: { state: MatrixState }) {
  const { a, b, c, d } = state;
  const D = det(state);
  const [x, y] = state.sample;
  const Av = apply(state, state.sample);
  const allZero = a === 0 && b === 0 && c === 0 && d === 0;
  // Never show a rounded value as exact: use ≈ when either component of A·v is rounded.
  const avRounded = fmt(Av[0]).approx || fmt(Av[1]).approx;
  const t = fmt(state.progress, 2);

  return (
    <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4" data-testid="readouts">
      <Formula
        display
        tex={(k) =>
          `A = \\begin{bmatrix} ${k("basisI", texNum(a))} & ${k("basisJ", texNum(b))} \\\\ ${k("basisI", texNum(c))} & ${k("basisJ", texNum(d))} \\end{bmatrix}`
        }
      />
      <p className="text-xs text-muted">
        Column 1 = A·î = ({fmt(a).text}, {fmt(c).text}). Column 2 = A·ĵ = ({fmt(b).text}, {fmt(d).text}).
      </p>
      <dl className="divide-y divide-border">
        <Readout label="det A = ad − bc" value={D} testId="ro-det" />
        <Readout label="area of the unit square's image = |det A|" value={Math.abs(D)} color="area" testId="ro-area" />
      </dl>
      {D < 0 && (
        <p className="text-sm" data-testid="note-flipped">
          det A &lt; 0: orientation is flipped (the plane is mirrored).
        </p>
      )}
      {D === 0 && (
        <p className="text-sm" data-testid="note-squashed">
          det A = 0: the plane is squashed onto {allZero ? "a single point" : "a line"}, so the transformation can&rsquo;t be undone.
        </p>
      )}
      {state.showSample && (
        <div className="text-sm" data-testid="ro-av">
          <Formula
            tex={(k) =>
              `A${k("vector", "v")} = ${texNum(x)}\\,${k("basisI", "\\text{col}_1")} ${y < 0 ? "-" : "+"} ${texNum(Math.abs(y))}\\,${k("basisJ", "\\text{col}_2")} ${avRounded ? "\\approx" : "="} ${k("vector", `(${texNum(Av[0])},\\ ${texNum(Av[1])})`)}`
            }
          />
          <span className="sr-only">
            A·v {avRounded ? "≈" : "="} ({fmt(Av[0]).text}, {fmt(Av[1]).text})
          </span>
        </div>
      )}
      {state.progress < 1 && (
        <p className="rounded-md bg-bg px-2 py-1 text-xs text-muted" data-testid="morph-caption">
          The picture shows the in-between matrix (1 − t)·I + t·A at t {t.approx ? "≈" : "="} {t.text}, a blend of entries,
          not A itself. The numbers above describe A.
        </p>
      )}
    </section>
  );
}
