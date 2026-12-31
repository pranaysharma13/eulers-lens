"use client";

import { Button } from "@/components/controls/Button";
import { Group } from "@/components/controls/Group";
import { Select } from "@/components/controls/Select";
import { Slider } from "@/components/controls/Slider";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { DX_STOPS, FNS, FN_IDS, H_STOPS, INNER, INNER_IDS, LOST_RANGE, OUTER, OUTER_IDS, RISE_RANGE, X_RANGE, days, stopOf, type RulesControl, type RulesState, type View } from "./math";
import { num, tidy } from "@/lib/math/terms";

const VIEWS: readonly { id: View; label: string }[] = [
  { id: "cafe", label: "Café" },
  { id: "functions", label: "Two functions" },
  { id: "chain", label: "Chain" },
];
const cents = (v: number) => `${num(tidy(v * 100))}¢`;

export function Controls({ state, update, isEnabled, mode }: ConceptViewProps<RulesState, RulesControl> & { mode: "guided" | "sandbox" }) {
  const story = mode === "guided";
  const { view } = state;
  const cafe = view === "cafe" || view === "cafe-chain";
  const can = {
    view: !story && isEnabled("view"),
    rise: cafe && isEnabled("rise"),
    lost: view === "cafe" && isEnabled("lost"),
    h: cafe && isEnabled("h"),
    n: view === "powers" && isEnabled("n"),
    fns: view === "functions" && isEnabled("fns"),
    chain: view === "chain" && isEnabled("chain"),
    x: !cafe && isEnabled("x"),
    dx: !cafe && isEnabled("dx"),
  };
  if (!Object.values(can).some(Boolean)) return null;
  const [lo, hi] = X_RANGE[view];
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
      {can.rise && <Slider label="Price goes up, per day" value={state.rise} min={RISE_RANGE[0]} max={RISE_RANGE[1]} step={0.01} onChange={(v) => update({ rise: tidy(v) })} display={cents(state.rise)} valueText={`${cents(state.rise)} per day`} testId="rise-slider" />}
      {can.lost && <Slider label="Cups lost, per day" value={state.lost} min={LOST_RANGE[0]} max={LOST_RANGE[1]} step={1} onChange={(lost) => update({ lost })} testId="lost-slider" />}
      {can.h && <Slider label="Look ahead by" value={stopOf(H_STOPS, state.h)} min={0} max={H_STOPS.length - 1} step={1} onChange={(i) => update({ h: H_STOPS[i] })} display={days(state.h)} valueText={days(state.h)} testId="h-slider" />}
      {can.n && (
        <Group label="Shape">
          <Button aria-pressed={state.n === 2} onClick={() => update({ n: 2 })} data-testid="n-2">
            Square
          </Button>
          <Button aria-pressed={state.n === 3} onClick={() => update({ n: 3 })} data-testid="n-3">
            Cube
          </Button>
        </Group>
      )}
      {can.fns && (
        <div className="grid grid-cols-2 gap-3">
          <Select label="Width f" value={state.f} options={FN_IDS.map((id) => ({ value: id, label: FNS[id].label }))} onChange={(f) => update({ f })} testId="f-select" />
          <Select label="Height g" value={state.g} options={FN_IDS.map((id) => ({ value: id, label: FNS[id].label }))} onChange={(g) => update({ g })} testId="g-select" />
        </div>
      )}
      {can.chain && (
        <div className="grid grid-cols-2 gap-3">
          <Select label="First u =" value={state.inner} options={INNER_IDS.map((id) => ({ value: id, label: INNER[id].label }))} onChange={(inner) => update({ inner })} testId="inner-select" />
          <Select label="Then y =" value={state.outer} options={OUTER_IDS.map((id) => ({ value: id, label: OUTER[id].label }))} onChange={(outer) => update({ outer })} testId="outer-select" />
        </div>
      )}
      {can.x && <Slider label="x" value={state.x} min={lo} max={hi} step={0.1} onChange={(v) => update({ x: tidy(v) })} display={num(state.x)} testId="x-slider" />}
      {can.dx && <Slider label="Step dx" value={stopOf(DX_STOPS, state.dx)} min={0} max={DX_STOPS.length - 1} step={1} onChange={(i) => update({ dx: DX_STOPS[i] })} display={num(state.dx)} valueText={`dx = ${num(state.dx)}`} testId="dx-slider" />}
    </section>
  );
}
