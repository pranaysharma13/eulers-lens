"use client";

import { Button } from "@/components/controls/Button";
import { Group } from "@/components/controls/Group";
import { Slider } from "@/components/controls/Slider";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { num, tidy } from "@/lib/math/terms";
import { CLOCK_RANGE, GRID, LEAD_RANGE, LIMIT_RANGE, ROAD, SLOW_START, STRAIGHT, T_STEP, WITH_JAM, biggest, clock, km, type MeanControl, type MeanState } from "./math";

const TRIPS = [
  { id: "slow", label: "Slow, then fast", places: SLOW_START },
  { id: "jam", label: "Traffic jam", places: WITH_JAM },
  { id: "steady", label: "Steady", places: STRAIGHT },
] as const;
const QUARTERS = [
  { key: "p1", label: "Place after a quarter of the time" },
  { key: "p2", label: "Place after half of the time" },
  { key: "p3", label: "Place after three quarters" },
] as const;

export function Controls({ state, update, isEnabled, play, mode }: ConceptViewProps<MeanState, MeanControl> & { mode: "guided" | "sandbox" }) {
  const story = mode === "guided";
  const s = state;
  const can = {
    view: !story && isEnabled("view"),
    trip: isEnabled("trip"),
    clock: isEnabled("clock"),
    t: isEnabled("t"),
    slide: story && isEnabled("slide"),
    break: story && isEnabled("break"),
    lead: story && isEnabled("lead"),
    limit: story && isEnabled("limit"),
  };
  if (!Object.values(can).some(Boolean)) return null;
  const max = s.look === "beside" ? biggest(s) : null;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {can.view && (
        <Group label="Picture">
          <Button aria-pressed={s.view === "trip"} onClick={() => update({ view: "trip" })} data-testid="view-trip">
            The trip
          </Button>
          <Button aria-pressed={s.view === "gap"} onClick={() => update({ view: "gap" })} data-testid="view-gap">
            Beside a steady car
          </Button>
        </Group>
      )}
      {can.trip && (
        <>
          <Group label="Trip">
            {TRIPS.map((o) => (
              <Button key={o.id} aria-pressed={s.p1 === o.places.p1 && s.p2 === o.places.p2 && s.p3 === o.places.p3} onClick={() => update(o.places)} data-testid={`trip-${o.id}`}>
                {o.label}
              </Button>
            ))}
          </Group>
          {/* A car that never drives backward: each place stays between its neighbors. */}
          {QUARTERS.map(({ key, label }, i) => {
            const lo = i === 0 ? 0 : s[QUARTERS[i - 1].key];
            const hi = i === 2 ? ROAD : s[QUARTERS[i + 1].key];
            return <Slider key={key} label={label} value={s[key]} min={0} max={ROAD} step={GRID} onChange={(v) => update({ [key]: Math.min(hi, Math.max(lo, v)) })} display={km(s[key])} testId={`${key}-slider`} />;
          })}
        </>
      )}
      {can.break && (
        <Group label="What is broken?">
          <Button aria-pressed={s.trip === "corner"} onClick={() => update({ trip: "corner" })} data-testid="break-corner">
            A corner
          </Button>
          <Button aria-pressed={s.trip === "skip"} onClick={() => update({ trip: "skip" })} data-testid="break-skip">
            A gap in the road
          </Button>
        </Group>
      )}
      {can.clock && <Slider label="Second photo at" value={Math.round(s.T)} min={CLOCK_RANGE[0]} max={CLOCK_RANGE[1]} step={1} onChange={(T) => update((p) => ({ ...p, T, t: Math.round(((p.t / p.T) * T) / T_STEP) * T_STEP }))} display={clock(60 * s.T)} testId="clock-slider" />}
      {can.t && (
        <>
          <Slider label="Moment" value={Math.round(s.t / T_STEP) * T_STEP} min={0} max={60 * s.T} step={T_STEP} onChange={(t) => update({ t })} display={clock(s.t)} testId="t-slider" />
          {max && (
            <div>
              <Button onClick={() => play([{ to: { t: max.u * 60 * s.T }, durationMs: 700 }])} data-testid="to-biggest">
                Go to the biggest gap
              </Button>
            </div>
          )}
        </>
      )}
      {can.slide && <Slider label="Slide the line" value={Math.round(s.slide * 100)} min={0} max={100} step={1} onChange={(v) => update({ slide: tidy(v / 100) })} display={`${Math.round(s.slide * 100)}% of the way`} testId="slide-slider" />}
      {can.lead && <Slider label="Distance between the cars" value={Math.round(s.lead * 2) / 2} min={LEAD_RANGE[0]} max={LEAD_RANGE[1]} step={0.5} onChange={(lead) => update({ lead })} display={km(s.lead)} testId="lead-slider" />}
      {can.limit && <Slider label="Speed limit" value={Math.round(s.limit)} min={LIMIT_RANGE[0]} max={LIMIT_RANGE[1]} step={5} onChange={(limit) => update({ limit })} display={`${num(s.limit)} km/h`} testId="limit-slider" />}
    </section>
  );
}
