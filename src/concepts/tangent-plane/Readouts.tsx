import { Formula } from "@/components/Formula";
import { ValueRow as Row } from "@/components/ValueRow";
import { num, pair } from "@/lib/math/terms";
import { SURFACES, estimateOf, gradientAt, heightAt, planeText, type TangentState } from "./math";

export function Readouts({ state }: { state: TangentState }) {
  const { surface: id, p, dx, dy } = state;
  const { unit, tex } = SURFACES[id];
  const g = gradientAt(id, p);
  const e = estimateOf(state);
  const garden = id === "garden";
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <dl>
        <Row label={garden ? `area, ${num(p[0])} × ${num(p[1])} m` : `height at ${pair(p[0], p[1])}`} testId="ro-height">
          {num(heightAt(id, p))} {unit}
        </Row>
        <Row label="∂z/∂x" color="basisI" testId="ro-dx">
          {g ? num(g[0]) : "doesn’t exist"}
        </Row>
        <Row label="∂z/∂y" color="basisJ" testId="ro-dy">
          {g ? num(g[1]) : "doesn’t exist"}
        </Row>
        <Row label="tangent plane" color="vector" testId="ro-plane">
          {g ? planeText(id, p) : "none"}
        </Row>
        <Row label={`plane’s change, step ${pair(dx, dy)}`} color="vector" testId="ro-estimate">
          {e.estimate === null ? "none" : `${num(e.estimate)} ${unit}`}
        </Row>
        <Row label="real change" testId="ro-exact">
          {num(e.exact)} {unit}
        </Row>
        <Row label="left over" testId="ro-error">
          {e.error === null ? "none" : `${num(e.error)} ${unit}`}
        </Row>
      </dl>
      {!g && <p className="text-muted">The point is on a crease. East and west, or north and south, have different slopes here, so no plane fits.</p>}
      <div className="overflow-x-auto">
        <Formula tex={`z = ${tex}`} />
      </div>
    </section>
  );
}
