import { Formula } from "@/components/Formula";
import { ValueRow as Row } from "@/components/ValueRow";
import { crossesItself } from "@/lib/field";
import { num } from "@/lib/math/terms";
import { FIELD_TEX, areaOf, curlOf, lengthAround, towerOf, totalAround, totalSoFar, type GreenState } from "./math";

export function Readouts({ state: s }: { state: GreenState }) {
  const signed = areaOf(s);
  const curl = curlOf(s.field);
  const moved = towerOf(s).some((v) => v !== 0);
  const crossed = crossesItself(s.pts);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <dl>
        <Row label="length of the walk" color="input" testId="ro-length">
          {num(lengthAround(s))} squares
        </Row>
        {s.s < 1 && (
          <Row label="total so far" color="area" testId="ro-sofar">
            {num(totalSoFar(s))}
          </Row>
        )}
        <Row label="total around the edge" color="area" testId="ro-total">
          {num(totalAround(s))}
        </Row>
        <Row label="curl, the same everywhere" color="output" testId="ro-curl">
          {num(curl)}
        </Row>
        <Row label={crossed || signed < 0 ? "area, clockwise parts negative" : "area inside"} testId="ro-area">
          {num(signed)} squares
        </Row>
        <Row label="curl × area" color="area" testId="ro-inside">
          {num(curl * signed)}
        </Row>
        <Row label="in square meters" testId="ro-meters">
          {num(100 * signed)} m²
        </Row>
      </dl>
      <div className="overflow-x-auto">
        <Formula tex={(c) => (moved ? `${c("vector", "F")} = ${c("vector", FIELD_TEX.half)}\\text{, seen from the tower}` : `${c("vector", "F")}(x, y) = ${c("vector", FIELD_TEX[s.field])}`)} />
      </div>
    </section>
  );
}
