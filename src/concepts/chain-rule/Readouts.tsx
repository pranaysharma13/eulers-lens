import { Formula } from "@/components/Formula";
import { ValueRow as Row } from "@/components/ValueRow";
import { num, pair } from "@/lib/math/terms";
import { A, circleRange, gradientAt, heightOf, placeOf, rateOf, slopeOf, timeOf, velocityOf, type ChainState } from "./math";

const point = ([x, y]: readonly [number, number]) => pair(x, y);

export function Readouts({ state }: { state: ChainState }) {
  const p = placeOf(state);
  const [high, low] = circleRange(state.hill, state.r);
  const circle = state.path === "circle";
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <dl>
        <Row label="your place" testId="ro-place">
          {point(p)}
        </Row>
        <Row label="your height" color="output" testId="ro-height">
          {num(heightOf(state))} m
        </Row>
        <Row label="gradient ∇h" color="vector" testId="ro-gradient">
          {point(gradientAt(state.hill, p))}
        </Row>
        <Row label="velocity" color="input" testId="ro-velocity">
          {point(velocityOf(state))}
        </Row>
        <Row label="climb per minute, ∇h · velocity" testId="ro-rate">
          {num(rateOf(state))} m
        </Row>
        <Row label="climb per square" testId="ro-slope">
          {num(slopeOf(state))} m
        </Row>
        {circle && (
          <Row label="time since the start" testId="ro-time">
            {num(timeOf(state))} min
          </Row>
        )}
        {circle && (
          <Row label="highest and lowest on the circle" testId="ro-range">
            {high === low ? `${num(high)} m, level` : `${num(high)} m and ${num(low)} m`}
          </Row>
        )}
      </dl>
      {state.arrows && state.pitch === 90 && <p className="text-muted">On the map, ∇h is drawn at a quarter of its length and the velocity at half.</p>}
      <div className="overflow-x-auto">
        <Formula tex={(c) => `h = 12 - x^2 - ${A[state.hill] === 1 ? "" : A[state.hill]}y^2,\\quad ${c("vector", "\\nabla h")} = (-2x, -${2 * A[state.hill]}y)`} />
      </div>
    </section>
  );
}
