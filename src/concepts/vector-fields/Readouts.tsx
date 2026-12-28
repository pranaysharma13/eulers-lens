import { Formula } from "@/components/Formula";
import { ValueRow as Row } from "@/components/ValueRow";
import { piFull } from "@/lib/field";
import { num } from "@/lib/math/terms";
import { FIELD_TEX, heightAt, hereOf, isGradient, lengthText, pointText, totalWork, unitOf, workSoFar, type FieldsState } from "./math";

export function Readouts({ state }: { state: FieldsState }) {
  const { p, push, along } = hereOf(state);
  const hill = state.field === "hill";
  const unit = unitOf(state.field);
  const end = state.route === "lap" ? state.from : state.to;
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <dl>
        <Row label="length of the route" color="input" testId="ro-length">
          {lengthText(state)} {hill ? "squares" : "m"}
        </Row>
        <Row label="your place" testId="ro-place">
          {pointText(p)}
        </Row>
        <Row label="arrow there" color="vector" testId="ro-push">
          {pointText(push)}
        </Row>
        <Row label="its part along the route" color="area" testId="ro-along">
          {num(along)}
          {hill ? "" : " N"}
        </Row>
        <Row label={hill ? "height gained so far" : "work so far"} color="area" testId="ro-sofar">
          {num(workSoFar(state))} {unit}
        </Row>
        <Row label={hill ? "height gained, whole route" : "work, whole route"} color="area" testId="ro-total">
          {piFull(totalWork(state))} {unit}
        </Row>
        {hill && (
          <Row label="heights of start and goal" testId="ro-heights">
            {num(heightAt(state.from))} m, {num(heightAt(end))} m
          </Row>
        )}
        <Row label="same total on every route?" testId="ro-free">
          {isGradient(state.field) ? "yes, the arrows are a gradient" : "no"}
        </Row>
      </dl>
      <div className="overflow-x-auto">
        <Formula tex={(c) => `${c("vector", "F")}(x, y) = ${c("vector", FIELD_TEX[state.field])}`} />
      </div>
    </section>
  );
}
