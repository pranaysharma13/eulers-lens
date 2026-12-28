import { Formula } from "@/components/Formula";
import { ValueRow as Row } from "@/components/ValueRow";
import { num } from "@/lib/math/terms";
import { KIND, bendOf, formulaText, gradientAt, heightAt, kindAt, pointText, secondAt, testText, toward, type CriticalState } from "./math";

export function Readouts({ state }: { state: CriticalState }) {
  const { p } = state;
  const s = secondAt(state, p);
  const kind = kindAt(state, p);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <dl>
        <Row label="ground" testId="ro-ground">
          {formulaText(state)}
        </Row>
        <Row label={`height at ${pointText(p)}`} testId="ro-height">
          {num(heightAt(state, p))} m
        </Row>
        <Row label="gradient" color="vector" testId="ro-gradient">
          {pointText(gradientAt(state, p))}
        </Row>
        <Row label="bend along x, f_xx" color="basisI" testId="ro-xx">
          {num(s.xx)}
        </Row>
        <Row label="bend along y, f_yy" color="basisJ" testId="ro-yy">
          {num(s.yy)}
        </Row>
        <Row label="mixed, f_xy" testId="ro-xy">
          {num(s.xy)}
        </Row>
        {state.cut === "one" && (
          <Row label={`bend ${toward(state.dir)}`} color="input" testId="ro-bend">
            {num(bendOf(s, state.dir))}
          </Row>
        )}
        <Row label="this place is" testId="ro-kind">
          {KIND[kind]}
        </Row>
      </dl>
      <p className="font-mono text-sm tabular-nums" data-testid="ro-test">
        {kind === "slope" ? "The gradient isn’t 0 here, so the test doesn’t apply." : testText(s)}
      </p>
      <div className="overflow-x-auto">
        <Formula tex={(c) => `D = ${c("basisI", "f_{xx}")}\\, ${c("basisJ", "f_{yy}")} - f_{xy}^2`} />
      </div>
    </section>
  );
}
