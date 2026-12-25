"use client";

import { Button } from "@/components/controls/Button";
import { Select } from "@/components/controls/Select";
import { Slider } from "@/components/controls/Slider";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { GRID, MU, SIGMA, boundRange, cm, type NormalControl, type NormalState, type NormalView, type Side } from "./math";

const VIEWS: readonly { value: NormalView; label: string }[] = [
  { value: "curve", label: "Heights under the curve" },
  { value: "flips", label: "Coin flips under their curve" },
  { value: "crowd", label: "One tall person in a crowd" },
];
const SIDES: readonly { value: Side; label: string }[] = [
  { value: "above", label: "Above" },
  { value: "below", label: "Below" },
  { value: "between", label: "Between" },
];
const FLIPS = [10, 30, 100] as const;
const CUTS = [190, 200, 210] as const;

/** Changing the kind of region keeps the bound you were using. */
function toSide(s: NormalState, side: Side): NormalState {
  if (side === s.side) return s;
  if (side === "between") return s.side === "above" ? { ...s, side, hi: s.lo + 10 } : { ...s, side, lo: s.hi - 10 };
  if (s.side === "between") return { ...s, side };
  return side === "above" ? { ...s, side, lo: s.hi } : { ...s, side, hi: s.lo };
}

export function Controls({ state, update, isEnabled, mode }: ConceptViewProps<NormalState, NormalControl> & { mode: "guided" | "sandbox" }) {
  const { view, mu, sigma, side, lo, hi, lock } = state;
  const curve = view === "curve";
  const show = {
    view: isEnabled("view"),
    flips: view === "flips" && isEnabled("flips"),
    shape: curve && isEnabled("shape"),
    side: curve && isEnabled("side"),
    // In the story you drag the bounds in the picture; Explore has sliders for them too.
    bounds: curve && mode === "sandbox" && isEnabled("bounds"),
    sds: curve && isEnabled("sds"),
    cut: view === "crowd" && isEnabled("cut"),
  };
  if (!Object.values(show).some(Boolean)) return null;
  const range = boundRange(state);
  const isWithin = (z: number) => side === "between" && (lock !== null ? lock === z : Math.abs(lo - (mu - z * sigma)) < 1e-9 && Math.abs(hi - (mu + z * sigma)) < 1e-9);
  const within = (z: number) => update((s) => (mode === "guided" ? { ...s, side: "between", lock: z } : { ...s, side: "between", lo: s.mu - z * s.sigma, hi: s.mu + z * s.sigma }));
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.view && <Select<NormalView> label="Picture" value={view} options={VIEWS} onChange={(v) => update({ view: v })} testId="view-select" />}
      {show.flips && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Number of flips">
          {FLIPS.map((n) => (
            <Button key={n} aria-pressed={state.n === n} onClick={() => update({ n })} data-testid={`flips-${n}`}>
              {n} flips
            </Button>
          ))}
        </div>
      )}
      {show.shape && (
        <>
          <Slider label="Mean μ, in cm" value={mu} min={MU[0]} max={MU[1]} step={1} onChange={(v) => update({ mu: v })} valueText={`${cm(mu)} centimeters`} testId="mean-slider" />
          <Slider label="Standard deviation σ, in cm" value={sigma} min={SIGMA[0]} max={SIGMA[1]} step={1} onChange={(v) => update({ sigma: v })} valueText={`${cm(sigma)} centimeters`} testId="sd-slider" />
        </>
      )}
      {show.side && (
        <div>
          <p className="text-sm font-medium">Shade the heights</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Shade the heights">
            {SIDES.map((o) => (
              <Button key={o.value} aria-pressed={side === o.value} onClick={() => update((s) => toSide(s, o.value))} data-testid={`side-${o.value}`}>
                {o.label}
              </Button>
            ))}
          </div>
        </div>
      )}
      {show.bounds && side !== "below" && <Slider label={side === "between" ? "Lower bound, in cm" : "Bound, in cm"} value={lo} min={range[0]} max={range[1]} step={GRID} onChange={(v) => update({ lo: v })} valueText={`${cm(lo)} centimeters`} testId="lo-slider" />}
      {show.bounds && side !== "above" && <Slider label={side === "between" ? "Upper bound, in cm" : "Bound, in cm"} value={hi} min={range[0]} max={range[1]} step={GRID} onChange={(v) => update({ hi: v })} valueText={`${cm(hi)} centimeters`} testId="hi-slider" />}
      {show.sds && (
        <div>
          <p className="text-sm font-medium">Within this many SDs of the mean</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Within this many standard deviations of the mean">
            {[1, 2, 3].map((z) => (
              <Button key={z} aria-pressed={isWithin(z)} onClick={() => within(z)} data-testid={`within-${z}`}>
                {z}
              </Button>
            ))}
          </div>
        </div>
      )}
      {show.cut && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Taller than">
          {CUTS.map((c) => (
            <Button key={c} aria-pressed={state.cut === c} onClick={() => update({ cut: c })} data-testid={`cut-${c}`}>
              Over {c} cm
            </Button>
          ))}
        </div>
      )}
    </section>
  );
}
