"use client";

import { Button } from "@/components/controls/Button";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { LIMITS, num, timeText, type Second, type SineControl, type SineState, type Span } from "./math";

const SECONDS: readonly { value: Second; label: string }[] = [
  { value: "off", label: "Off" },
  { value: "compare", label: "Compare" },
  { value: "add", label: "Add" },
];
const SPANS: readonly Span[] = [8, 16, 40];

export function Controls({ state, update, isEnabled, mode }: ConceptViewProps<SineState, SineControl> & { mode: "guided" | "sandbox" }) {
  const { t, A, c, T, t0, second, A2, T2, t02, span, wheel } = state;
  const two = second !== "off";
  const show = {
    time: isEnabled("time"),
    amplitude: isEnabled("amplitude"),
    center: isEnabled("center"),
    period: isEnabled("period"),
    shift: isEnabled("shift"),
    second: isEnabled("second"),
    shape2: two && isEnabled("second-shape"),
    shift2: two && isEnabled("second-shift"),
    view: mode === "sandbox",
  };
  if (!Object.values(show).some(Boolean)) return null;
  // In the story the ride always starts at the bottom, a quarter of a period before the center line.
  const minutes = (v: number) => `${num(v)} minutes`;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.time && <Slider label="Time" value={Math.round(t * 3)} min={0} max={span * 3} step={1} onChange={(k) => update({ t: k / 3 })} display={timeText(t)} testId="time-slider" />}
      {show.amplitude && <Slider label="Amplitude A, in m" value={A} min={LIMITS.A[0]} max={LIMITS.A[1]} step={1} onChange={(v) => update({ A: v })} valueText={`${num(A)} meters`} testId="amplitude-slider" />}
      {show.center && <Slider label="Center line c, in m" value={c} min={LIMITS.c[0]} max={LIMITS.c[1]} step={1} onChange={(v) => update({ c: v })} valueText={`${num(c)} meters`} testId="center-slider" />}
      {show.period && <Slider label="Period T, in minutes" value={T} min={LIMITS.T[0]} max={LIMITS.T[1]} step={1} onChange={(v) => update(mode === "guided" ? { T: v, t0: v / 4 } : { T: v })} valueText={minutes(T)} testId="period-slider" />}
      {show.shift && <Slider label="Shift t₀, in minutes" value={t0} min={LIMITS.t0[0]} max={LIMITS.t0[1]} step={0.5} onChange={(v) => update({ t0: v })} valueText={minutes(t0)} testId="shift-slider" />}
      {show.second && (
        <div>
          <p className="text-sm font-medium">Second wave</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Second wave">
            {SECONDS.map((o) => (
              <Button key={o.value} aria-pressed={second === o.value} onClick={() => update({ second: o.value })} data-testid={`second-${o.value}`}>
                {o.label}
              </Button>
            ))}
          </div>
        </div>
      )}
      {show.shape2 && (
        <>
          <Slider label="Second amplitude, in m" value={A2} min={LIMITS.A[0]} max={LIMITS.A[1]} step={1} onChange={(v) => update({ A2: v })} valueText={`${num(A2)} meters`} testId="amplitude2-slider" />
          <Slider label="Second period, in minutes" value={T2} min={LIMITS.T[0]} max={LIMITS.T[1]} step={1} onChange={(v) => update({ T2: v })} valueText={minutes(T2)} testId="period2-slider" />
        </>
      )}
      {show.shift2 && <Slider label="Second shift, in minutes" value={t02} min={LIMITS.t0[0]} max={LIMITS.t0[1]} step={0.5} onChange={(v) => update({ t02: v })} valueText={minutes(t02)} testId="shift2-slider" />}
      {show.view && (
        <>
          <div>
            <p className="text-sm font-medium">Minutes shown</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Minutes shown">
              {SPANS.map((m) => (
                <Button key={m} aria-pressed={span === m} onClick={() => update({ span: m })} data-testid={`span-${m}`}>
                  {m}
                </Button>
              ))}
            </div>
          </div>
          <Toggle label="Show the wheel" checked={wheel} onChange={(v) => update({ wheel: v })} testId="toggle-wheel" />
        </>
      )}
    </section>
  );
}
