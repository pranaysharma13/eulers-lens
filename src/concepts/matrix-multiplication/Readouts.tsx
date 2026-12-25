import { Formula } from "@/components/Formula";
import { detN, exactTex, inverse, otherName, productN, productName, sameN, mulN, toN, type Mat, type MMState } from "./math";
import { entryText, matTex, productTex } from "./tex";

function InverseLine({ name, m }: { name: "A" | "B"; m: Mat }) {
  const inv = inverse(m);
  if (!inv) {
    return (
      <p data-testid={`ro-inv-${name}`}>
        det {name} = 0, so {name} has no inverse: it squashes the plane onto a line or a point, and nothing can spread it out again.
      </p>
    );
  }
  return (
    <div className="overflow-x-auto" data-testid={`ro-inv-${name}`}>
      <Formula tex={`${name}^{-1} = \\begin{bmatrix} ${inv.tex.a} & ${inv.tex.b} \\\\ ${inv.tex.c} & ${inv.tex.d} \\end{bmatrix}`} />
    </div>
  );
}

export function Readouts({ state }: { state: MMState }) {
  const P = productN(state);
  const dA = detN(toN(state.A));
  const dB = detN(toN(state.B));
  const dP = detN(P);
  const other = state.swap ? mulN(toN(state.A), toN(state.B)) : mulN(toN(state.B), toN(state.A));
  const commute = sameN(P, other);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <div className="overflow-x-auto" data-testid="ro-product">
        <Formula display tex={(c) => productTex(c, state)} />
      </div>
      <p className="text-xs text-muted">
        {productName(state)} means {state.swap ? "A" : "B"} acts first, then {state.swap ? "B" : "A"}. Its columns are where î and ĵ end up.
      </p>
      <p data-testid="ro-entry">{entryText(state, state.entry)}</p>
      <div className="overflow-x-auto" data-testid="ro-det">
        <Formula
          tex={(c) =>
            `${c("area", `\\det(${productName(state)})`)} = ${c("area", exactTex(dP, 8))} = \\det A\\cdot\\det B = ${exactTex(dA, 4)}\\cdot${exactTex(dB, 4)}`
          }
        />
      </div>
      <p data-testid="ro-order">
        {commute
          ? `${otherName(state)} is the same matrix here, so the order doesn't matter for this pair.`
          : `${otherName(state)} is a different matrix:`}
      </p>
      {!commute && (
        <div className="overflow-x-auto" data-testid="ro-other">
          <Formula tex={(c) => `${otherName(state)} = ${matTex(c, other, 4)}`} />
        </div>
      )}
      <InverseLine name="A" m={state.A} />
      <InverseLine name="B" m={state.B} />
    </section>
  );
}
