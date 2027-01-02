import { Formula } from "@/components/Formula";
import { ValueRow } from "@/components/ValueRow";
import { limitOf, listText, sumWork, termWork, termsOf, type SeqState } from "./math";

export function Readouts({ state: s }: { state: SeqState }) {
  const limit = limitOf(s);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <div>
        {s.kind === "add" ? (
          <Formula display tex={(c) => `\\begin{aligned} a_n &= ${c("point", "a")} + (n-1)\\,${c("input", "d")} \\\\ ${c("area", "S_n")} &= n \\cdot \\tfrac{${c("point", "a")} + a_n}{2} \\end{aligned}`} />
        ) : (
          <Formula display tex={(c) => `\\begin{aligned} a_n &= ${c("point", "a")}\\,${c("input", "q")}^{n-1} \\\\ ${c("area", "S_n")} &= \\tfrac{${c("point", "a")}\\,${c("input", "q")}^n - ${c("point", "a")}}{${c("input", "q")} - 1} \\;\\; (${c("input", "q")} \\ne 1) \\end{aligned}`} />
        )}
      </div>
      <dl>
        <ValueRow label="The terms" testId="ro-list">
          {listText(termsOf(s))}
        </ValueRow>
        <ValueRow label={`Term ${s.n}`} color="output" testId="ro-term">
          {termWork(s, s.n)}
        </ValueRow>
        <ValueRow label="Sum" color="area" testId="ro-sum">
          {sumWork(s)}
        </ValueRow>
        {limit && (
          <ValueRow label="More and more terms" testId="ro-limit">
            closes in on {limit.full}
          </ValueRow>
        )}
      </dl>
      <p className="text-muted">
        {s.kind === "add" ? "From the first term to term n there are n − 1 steps, not n." : "With a factor between −1 and 1 the terms shrink, and the sums close in on one number. With any other factor they don’t, unless every term is 0."}
      </p>
    </section>
  );
}
