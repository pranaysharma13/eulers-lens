import { Formula } from "@/components/Formula";
import { countsOf, effectOfFlag, flaggedTwice, shareTex, shareText, type CondState } from "./math";

const EFFECT = {
  more: "A flag makes being sick more likely than before the test.",
  less: "A flag makes being sick less likely than before the test.",
  same: "A flag changes nothing: being sick and being flagged are independent.",
} as const;

export function Readouts({ state }: { state: CondState }) {
  const c = countsOf(state);
  const effect = effectOfFlag(state);
  const twice = flaggedTwice(state);
  const rows: [string, number, number, number][] = [
    ["Sick", c.hit, c.miss, c.sick],
    ["Healthy", c.wrong, c.clear, c.well],
    ["Together", c.flagged, c.unflagged, c.all],
  ];
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <table className="w-full tabular-nums">
        <caption className="sr-only">People by health and test result</caption>
        <thead>
          <tr className="border-b border-border text-right">
            <td />
            <th scope="col" className="py-1 font-medium">Flagged</th>
            <th scope="col" className="py-1 font-medium">Not flagged</th>
            <th scope="col" className="py-1 font-medium">All</th>
          </tr>
        </thead>
        <tbody className="text-right font-mono">
          {rows.map(([name, ...cells]) => (
            <tr key={name} className="border-b border-border/70 last:border-b-0" data-testid={`ro-${name.toLowerCase()}`}>
              <th scope="row" className="py-1 text-left font-sans font-medium">{name}</th>
              {cells.map((v, i) => (
                <td key={i} className="py-1">{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="overflow-x-auto" data-testid="ro-given">
        {c.flagged > 0 ? (
          <Formula tex={(k) => `P(${k("output", "\\text{sick}")} \\mid \\text{flagged}) = ${shareTex(c.hit, c.flagged, k("output", String(c.hit)), `${k("output", String(c.hit))} + ${k("area", String(c.wrong))}`)}`} />
        ) : (
          <p>Nobody is flagged, so there is no group to count in.</p>
        )}
      </div>
      <p data-testid="ro-before">Sick before the test: {shareText(c.sick, c.all)}</p>
      {c.sick > 0 && <p data-testid="ro-reverse">Flagged, among the sick: {shareText(c.hit, c.sick)}</p>}
      <p data-testid="ro-clear">{c.unflagged > 0 ? `Sick, among those not flagged: ${shareText(c.miss, c.unflagged)}` : "Everyone is flagged."}</p>
      {twice.all > 0 && <p data-testid="ro-twice">Sick, among those flagged by two independent tests: {shareText(twice.sick / 100, twice.all / 100)}</p>}
      {effect && <p data-testid="ro-effect">{EFFECT[effect]}</p>}
    </section>
  );
}
