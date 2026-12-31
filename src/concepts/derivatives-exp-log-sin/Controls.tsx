"use client";

import { Button } from "@/components/controls/Button";
import { Group } from "@/components/controls/Group";
import { Slider } from "@/components/controls/Slider";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { num, tidy } from "@/lib/math/terms";
import { A_RANGE, B_E, B_RANGE, H_STOPS, X_REACH, aOf, aText, baseOf, stopOf, xOf, type SlopesControl, type SlopesState, type View } from "./math";

const VIEWS: readonly { id: View; label: string }[] = [
  { id: "power", label: "Any base" },
  { id: "mirror", label: "eˣ and ln x" },
  { id: "circle", label: "Circle" },
];
const BASES: readonly { b: number; label: string }[] = [
  { b: 200, label: "2" },
  { b: B_E, label: "e" },
  { b: 300, label: "3" },
  { b: 1000, label: "10" },
];

export function Controls({ state, update, isEnabled, mode }: ConceptViewProps<SlopesState, SlopesControl> & { mode: "guided" | "sandbox" }) {
  const story = mode === "guided";
  const { view } = state;
  const can = {
    view: !story && isEnabled("view"),
    base: view === "power" && isEnabled("base"),
    h: story && view === "power" && isEnabled("h"),
    x: view === "power" && isEnabled("x"),
    a: view === "mirror" && isEnabled("a"),
    deg: view === "circle" && isEnabled("deg"),
  };
  if (!Object.values(can).some(Boolean)) return null;
  const base = baseOf(state);
  const b = Math.round(state.b);
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {can.view && (
        <Group label="Picture">
          {VIEWS.map((v) => (
            <Button key={v.id} aria-pressed={view === v.id} onClick={() => update({ view: v.id })} data-testid={`view-${v.id}`}>
              {v.label}
            </Button>
          ))}
        </Group>
      )}
      {can.base && (
        <>
          <Slider label="Base b" value={b} min={B_RANGE[0]} max={B_RANGE[1]} step={1} onChange={(v) => update({ b: v })} display={base.text} valueText={`base ${base.text}`} testId="base-slider" />
          <div className="flex flex-wrap gap-2" role="group" aria-label={`Base, now ${base.text}`}>
            <Button onClick={() => update({ b: b - 1 })} disabled={b <= B_RANGE[0]} data-testid="base-down">
              − 0.01
            </Button>
            <Button onClick={() => update({ b: b + 1 })} disabled={b >= B_RANGE[1]} data-testid="base-up">
              + 0.01
            </Button>
            {/* In the story, finding e is the reader's job. */}
            {BASES.filter((o) => !story || o.b !== B_E).map((o) => (
              <Button key={o.label} aria-pressed={state.b === o.b} onClick={() => update({ b: o.b })} data-testid={`base-${o.label}`}>
                {o.label}
              </Button>
            ))}
          </div>
        </>
      )}
      {can.h && <Slider label="Step h" value={stopOf(H_STOPS, state.h)} min={0} max={H_STOPS.length - 1} step={1} onChange={(i) => update({ h: H_STOPS[i] })} display={num(state.h)} valueText={`h = ${num(state.h)}`} testId="h-slider" />}
      {can.x && <Slider label="Point x" value={xOf(state)} min={-X_REACH} max={X_REACH} step={0.1} onChange={(x) => update({ x: tidy(x) })} display={num(xOf(state))} testId="x-slider" />}
      {can.a && <Slider label="Point on ln x" value={Math.round(state.a)} min={A_RANGE[0]} max={A_RANGE[1]} step={1} onChange={(a) => update({ a })} display={aText(state) === "e" ? "x = e ≈ 2.718" : `x = ${num(aOf(state))}`.replace("= ≈", "≈")} valueText={`x = ${aText(state)}`} testId="a-slider" />}
      {can.deg && <Slider label="Angle θ" value={Math.round(state.deg)} min={0} max={360} step={1} onChange={(deg) => update({ deg })} display={`${num(state.deg)}°`} valueText={`${num(state.deg)} degrees`} testId="deg-slider" />}
    </section>
  );
}
