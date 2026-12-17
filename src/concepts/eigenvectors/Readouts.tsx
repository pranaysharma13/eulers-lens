import { Formula } from "@/components/Formula";
import { Readout } from "@/components/Readout";
import { fmt, rel, texNum, texRel } from "@/lib/format";
import {
  apply,
  eigen2x2,
  exactEigen,
  isEigenDirection,
  stretchOf,
  turnDeg,
  unitAt,
  type Eigen2x2,
  type EigenState,
  type Vec,
} from "./math";

const n = (x: number) => fmt(x).text;
const pt = ([x, y]: Vec) => `(${n(x)}, ${n(y)})`;

export function caseNote(e: Eigen2x2): string {
  switch (e.kind) {
    case "two-real":
      return "D > 0: two different real eigenvalues, each with its own eigen-line.";
    case "repeated-all":
      return "D = 0 and A = kI: every nonzero vector is an eigenvector (every line through the origin stays put).";
    case "repeated-one":
      return "D = 0 but A ≠ kI: one repeated eigenvalue with a single eigen-line.";
    case "complex":
      return "D < 0: the eigenvalues are complex, so no real direction stays on its line.";
  }
}

/** "λ = 3 on (1, 1)" style list of eigen-directions (b, λ − a), or the reason there are none. */
export function eigenVectorsText(e: Eigen2x2): string[] {
  if (e.kind === "two-real") return [0, 1].map((i) => `λ ${rel(e.values[i])} ${n(e.values[i])} on the line through ${pt(e.vectors[i])}`);
  if (e.kind === "repeated-one") return [`λ ${rel(e.value)} ${n(e.value)} on the line through ${pt(e.vector)}`];
  if (e.kind === "repeated-all") return [`λ ${rel(e.value)} ${n(e.value)} on every line through the origin`];
  return ["no real eigenvectors"];
}

export function Readouts({ state }: { state: EigenState }) {
  const v = unitAt(state.theta);
  const Av = apply(state, v);
  const e = eigen2x2(state);
  const ex = exactEigen(state);
  const onLine = isEigenDirection(state, v);
  const lam = stretchOf(state, v);
  const turn = turnDeg(state, v);
  const deg = (state.theta * 180) / Math.PI;

  return (
    <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4" data-testid="readouts">
      <Formula
        display
        tex={`A = \\begin{bmatrix} ${texNum(state.a)} & ${texNum(state.b)} \\\\ ${texNum(state.c)} & ${texNum(state.d)} \\end{bmatrix}`}
      />
      <div className="text-sm" data-testid="ro-v">
        <Formula tex={(k) => `${k("vector", "v")} ${texRel(v[0], v[1])} ${k("vector", `(${texNum(v[0])},\\ ${texNum(v[1])})`)}`} />
        <span className="text-xs text-muted">
          {" "}
          (angle {rel(deg)} {n(deg)}°)
        </span>
      </div>
      <div className="text-sm" data-testid="ro-av">
        <Formula tex={(k) => `${k("output", "A")}${k("vector", "v")} ${texRel(Av[0], Av[1])} ${k("output", `(${texNum(Av[0])},\\ ${texNum(Av[1])})`)}`} />
      </div>
      <p className="text-sm" data-testid="ro-status">
        {onLine ? (
          <>
            ✓ Av stays on v&rsquo;s line: Av = λv with λ {rel(lam)} {n(lam)}, so v is an eigenvector.
          </>
        ) : (
          <>
            Av is knocked off v&rsquo;s line: it turns by {rel(turn)} {n(turn)}° from v.
          </>
        )}
      </p>
      <dl className="divide-y divide-border">
        <Readout label="tr A = a + d" value={e.tr} testId="ro-tr" />
        <Readout label="det A = ad − bc" value={e.det} testId="ro-det" />
        <Readout label="D = (tr A)² − 4 det A" value={e.tr * e.tr - 4 * e.det} testId="ro-disc" />
      </dl>
      <div className="overflow-x-auto text-sm" data-testid="ro-char">
        <Formula tex={(k) => `\\det(A - ${k("eigen", "\\lambda")} I) = ${k("eigen", "\\lambda")}^2 - (\\operatorname{tr} A)\\,${k("eigen", "\\lambda")} + \\det A = 0`} />
        {ex.ok && (
          <div className="mt-1">
            <Formula tex={(k) => ex.charTex.split("\\lambda").join(k("eigen", "\\lambda"))} />
          </div>
        )}
      </div>
      <div className="overflow-x-auto text-sm" data-testid="ro-values">
        {ex.ok ? <Formula tex={(k) => ex.valuesTex.replace("\\lambda =", `${k("eigen", "\\lambda")} =`)} /> : <span>{caseNote(e)}</span>}
      </div>
      <ul className="list-disc pl-5 text-sm" data-testid="ro-vectors">
        {eigenVectorsText(e).map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <p className="text-xs text-muted" data-testid="ro-case">
        {caseNote(e)}
      </p>
      <p className="text-xs text-muted">≈ marks a value rounded to 4 significant figures.</p>
    </section>
  );
}
