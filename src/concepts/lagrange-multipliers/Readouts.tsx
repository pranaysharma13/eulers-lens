import { Formula } from "@/components/Formula";
import { ValueRow as Row } from "@/components/ValueRow";
import { num } from "@/lib/math/terms";
import { A, closestOf, gradientAt, heightAt, heightOf, placeOf, pointText, spotHere, topOf, trailGradientAt, trailScale, trailText, type LagrangeState } from "./math";

export function Readouts({ state }: { state: LagrangeState }) {
  const p = placeOf(state);
  const top = topOf(state);
  const here = spotHere(state);
  const straight = state.trail === "line";
  const near = closestOf(state);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <dl>
        <Row label="trail" color="input" testId="ro-trail">
          {straight ? trailText(state) : `(x − 1)² + y² = ${num(state.r * state.r)}`}
        </Row>
        <Row label="your place" testId="ro-place">
          {pointText(p)}
        </Row>
        <Row label="your height" color="output" testId="ro-height">
          {num(heightOf(state))} m
        </Row>
        <Row label="∇h" color="vector" testId="ro-gradient">
          {pointText(gradientAt(state.hill, p))}
        </Row>
        <Row label="∇g" color="input" testId="ro-trail-gradient">
          {pointText(trailGradientAt(state, p))}
        </Row>
        <Row label="do they line up here?" testId="ro-lambda-here">
          {here ? `yes, λ ${num(here.lambda).startsWith("≈") ? "" : "= "}${num(here.lambda)}` : "no"}
        </Row>
        {straight && (
          <Row label="closest to the summit" testId="ro-closest">
            {pointText(near)}, {num(heightAt(state.hill, near))} m
          </Row>
        )}
        <Row label="highest point" testId="ro-top">
          {pointText(top.p)}, {num(top.h)} m
        </Row>
        <Row label="λ at the highest point" testId="ro-lambda">
          {num(top.lambda)}
        </Row>
      </dl>
      {state.arrows && state.pitch === 90 && <p className="text-muted">{`On the map, ∇h is drawn at a quarter of its length, and ∇g at ${trailScale(trailGradientAt(state, p)).text}.`}</p>}
      <div className="overflow-x-auto">
        <Formula tex={(c) => `h = 12 - x^2 - ${A[state.hill] === 1 ? "" : A[state.hill]}y^2,\\quad ${c("vector", "\\nabla h")} = \\lambda\\,${c("input", "\\nabla g")}`} />
      </div>
    </section>
  );
}
