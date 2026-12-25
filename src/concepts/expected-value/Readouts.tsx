import { Formula } from "@/components/Formula";
import { fraction } from "@/lib/math/exact";
import { FACES, dollars, eText, isSettled, meanOf, outcomeText, rollsOf, runText, sdOf, weightsOf, type EvState } from "./math";

const texMoney = (v: number) => (v < 0 ? `(${v})` : String(v));

export function Readouts({ state }: { state: EvState }) {
  const { view, nets, seed, games } = state;
  if (view === "one" || view === "two") {
    return (
      <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
        <div className="overflow-x-auto">
          {view === "one" ? (
            <Formula tex={(c) => `${c("output", "E")} = \\frac{${FACES.join(" + ")}}{6} = \\frac{21}{6} = ${c("output", "3.5")}`} />
          ) : (
            <Formula tex={(c) => `${c("output", "E")} = 3.5 + 3.5 = ${c("output", "7")}`} />
          )}
        </div>
        <p>{view === "one" ? "Each face weighs 1/6." : "Each of the 36 rolls weighs 1/36. Their totals add up to 252, and 252/36 = 7."}</p>
      </section>
    );
  }
  const mean = meanOf(nets);
  if (!isSettled(nets)) {
    return (
      <section aria-label="Readouts" className="rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
        <p>{eText(mean)} dollars per game</p>
      </section>
    );
  }
  const last = games > 0 ? rollsOf(seed, games)[games - 1] : null;
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <table className="w-full tabular-nums">
        <caption className="pb-2 text-left text-muted">What each face leaves you with, after the $1 ticket</caption>
        <thead>
          <tr className="border-b border-border">
            <th scope="col" className="py-1 text-left font-medium">Result</th>
            <th scope="col" className="py-1 text-right font-medium">Faces</th>
            <th scope="col" className="py-1 text-right font-medium">Probability</th>
          </tr>
        </thead>
        <tbody className="font-mono">
          {weightsOf(nets).map((w) => (
            <tr key={w.result} className="border-b border-border/70 last:border-b-0" data-testid={`ro-result-${w.result}`}>
              <td className="py-1">{dollars(w.result)}</td>
              <td className="py-1 text-right">{nets.flatMap((v, i) => (v === w.result ? [i + 1] : [])).join(", ")}</td>
              <td className="py-1 text-right">
                {w.faces}/6{fraction(w.faces, 6)!.den === 6 ? "" : ` = ${fraction(w.faces, 6)!.text}`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="overflow-x-auto" data-testid="ro-e">
        <Formula
          tex={(c) =>
            `${c("output", "E")} = ${weightsOf(nets)
              .map((w) => `${texMoney(w.result)} \\cdot \\tfrac{${w.faces}}{6}`)
              .join(" + ")} = ${c("output", mean.tex)}`
          }
        />
      </div>
      <p data-testid="ro-sd">Standard deviation = {sdOf(nets).full} {sdOf(nets).full === "1" ? "dollar" : "dollars"}</p>
      {last !== null && (
        <p data-testid="ro-run">
          {runText(state)} Last roll: {last}, so {outcomeText(nets[last - 1])}.
        </p>
      )}
    </section>
  );
}
