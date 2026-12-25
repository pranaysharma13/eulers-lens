import { Formula, type ColorFn } from "@/components/Formula";
import { Readout } from "@/components/Readout";
import { SmallMatrix } from "@/components/SmallMatrix";
import { texNum, texRel } from "@/lib/format";
import { BOX_MATRIX, SHAPES, boxPieces, det, imageOf, sameMatrix, shoelace, type DetState } from "./math";

const p = (x: number) => (x < 0 ? `(${texNum(x)})` : texNum(x));

/** det A = ad − bc with the entries substituted, color-linked to the columns. */
export function detTex(k: ColorFn, s: DetState): string {
  const D = det(s);
  return `\\det A = ${k("basisI", "a")}${k("basisJ", "d")} - ${k("basisJ", "b")}${k("basisI", "c")} = ${p(s.a)} \\cdot ${p(s.d)} - ${p(s.b)} \\cdot ${p(s.c)} ${texRel(D)} ${texNum(D)}`;
}

/** The box picture's sum for BOX_MATRIX: (a + b)(c + d) − ac − bd − 2bc. */
export function boxTex(k: ColorFn): string {
  const { a, b, c, d } = BOX_MATRIX;
  const { box } = boxPieces(BOX_MATRIX);
  return `(a+b)(c+d) - ${k("basisI", "ac")} - ${k("basisJ", "bd")} - ${k("curve", "2bc")} = ${box} - ${a * c} - ${b * d} - ${2 * b * c} = ${box - a * c - b * d - 2 * b * c} = ad - bc`;
}

export function orientationText(D: number): string {
  if (D > 0) return "counterclockwise, the same as î → ĵ (orientation kept)";
  if (D < 0) return "clockwise, the reverse of î → ĵ (orientation flipped)";
  return "none: the plane is flattened";
}

export function Readouts({ state }: { state: DetState }) {
  const { a, b, c, d } = state;
  const D = det(state);
  const allZero = a === 0 && b === 0 && c === 0 && d === 0;
  const shape = state.shape === "none" ? null : SHAPES[state.shape];
  const shapeArea = shape ? Math.abs(shoelace(shape.points)) : 0;
  const imageArea = shape ? Math.abs(shoelace(imageOf(state, shape.points))) : 0;
  const ratio = shape ? imageArea / shapeArea : 0;
  const boxShown = state.showBox && sameMatrix(state, BOX_MATRIX);

  return (
    <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4" data-testid="readouts">
      <Formula
        display
        tex={(k) =>
          `A = \\begin{bmatrix} ${k("basisI", texNum(a))} & ${k("basisJ", texNum(b))} \\\\ ${k("basisI", texNum(c))} & ${k("basisJ", texNum(d))} \\end{bmatrix}`
        }
      />
      <div className="overflow-x-auto text-sm" data-testid="ro-det-tex">
        <Formula tex={(k) => detTex(k, state)} />
      </div>
      <dl className="divide-y divide-border">
        <Readout label="det A" value={D} testId="ro-det" />
        <Readout label="area of the unit square's image = |det A|" value={Math.abs(D)} color="area" testId="ro-area" />
        {shape && (
          <>
            <Readout label={`area of the ${state.shape}`} value={shapeArea} color="area" testId="ro-shape-area" />
            <Readout label="area of its image (from its corners)" value={imageArea} color="area" testId="ro-image-area" />
            <Readout label="image area ÷ shape area" value={ratio} testId="ro-ratio" />
          </>
        )}
      </dl>
      {shape && (
        <p className="text-xs text-muted" data-testid="ro-ratio-note">
          The ratio {Math.abs(ratio - Math.abs(D)) <= 1e-9 * Math.max(1, Math.abs(D)) ? "equals" : "differs from"} |det A|: every area
          is scaled by the same factor.
        </p>
      )}
      {state.showOrientation && (
        <p className="text-sm" data-testid="ro-orientation">
          Turn from A·î to A·ĵ: {orientationText(D)}.
        </p>
      )}
      {D < 0 && (
        <p className="text-sm" data-testid="note-flipped">
          det A &lt; 0: orientation is flipped (the plane is mirrored).
        </p>
      )}
      {D === 0 && (
        <p className="text-sm" data-testid="note-squashed">
          det A = 0: the columns are parallel{allZero ? " (both zero)" : ""}, so the plane is squashed onto{" "}
          {allZero ? "a single point" : "a line"}. Every area becomes 0, and the transformation can&rsquo;t be undone.
        </p>
      )}
      {boxShown && (
        <div className="overflow-x-auto rounded-md bg-bg px-3 py-2 text-sm" data-testid="ro-box">
          <Formula tex={boxTex} />
          <p className="mt-1 text-xs text-muted">
            The dashed box is 4 × 3. Removing the two triangles ac/2, the two triangles bd/2 and the two rectangles bc leaves the
            parallelogram. This picture fits this arrangement of columns; the formula det A = ad − bc holds for every matrix.
          </p>
        </div>
      )}
      {state.showBox && !boxShown && (
        <p className="text-xs text-muted" data-testid="ro-box-hidden">
          The box picture is drawn only for A = <SmallMatrix r1={[3, 1]} r2={[1, 2]} /> (the &ldquo;Box picture&rdquo; preset).
        </p>
      )}
      <p className="text-xs text-muted">≈ marks a value rounded to 4 significant figures.</p>
    </section>
  );
}

