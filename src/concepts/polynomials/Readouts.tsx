import { Formula } from "@/components/Formula";
import { ValueRow } from "@/components/ValueRow";
import { once, num } from "@/lib/math/terms";
import { coefsOf, ends, factored, meetings, polyText, timesWord, type PolyState } from "./math";

const FACTORS = ["r_1", "r_2", "r_3", "r_4"];

export function Readouts({ state: s }: { state: PolyState }) {
  const c = coefsOf(s);
  const { count, xs } = meetings(s);
  const e = ends(s);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <div>
        <Formula display tex={(k) => `p(x) = ${k("output", "a")}\\,${FACTORS.slice(0, s.n).map((r) => `(x - ${k("input", r)})`).join("")}`} />
      </div>
      <dl>
        <ValueRow label="As a product" testId="ro-factored">
          {factored(s)}
        </ValueRow>
        <ValueRow label="Multiplied out" testId="ro-expanded">
          {polyText(c)}
        </ValueRow>
        <ValueRow label="Height at x = 0" color="point" testId="ro-zero">
          {num(c[0])}
        </ValueRow>
        <ValueRow label="Far out" testId="ro-ends">
          left end {e.left}, right end {e.right}
        </ValueRow>
        <ValueRow label={s.level === 0 ? "Meets the axis" : `Meets the level ${num(s.level)}`} color="output" testId="ro-count">
          {timesWord(count)}
        </ValueRow>
        {xs.length > 0 && (
          <ValueRow label="at x =" color="output" testId="ro-places">
            {once(xs.map(num).join(", "))}
          </ValueRow>
        )}
      </dl>
      <p className="text-muted">Two roots in one place cancel each other&rsquo;s sign change, so the curve only touches there. A level line meets a curve of degree {s.n} at most {s.n === 1 ? "once" : timesWord(s.n)}.</p>
    </section>
  );
}
