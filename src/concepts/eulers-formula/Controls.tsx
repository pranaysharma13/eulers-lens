"use client";

import { Button } from "@/components/controls/Button";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { CORNERS_MAX, CORNERS_MIN, N_STOPS, THETA_STEP, VIEWS, stopOf, thetaText, viewIndex, type EulerControl, type EulerState, type View } from "./math";

const PICTURES: readonly { value: View; label: string }[] = [
  { value: "walk", label: "Walk" },
  { value: "helix", label: "Helix" },
  { value: "roots", label: "Roots of 1" },
];

export function Controls({ state, update, isEnabled, play }: ConceptViewProps<EulerState, EulerControl> & { mode: "guided" | "sandbox" }) {
  const { view, n, deg, chain, legs, corners } = state;
  const plane = view === "walk";
  const show = {
    view: isEnabled("view"),
    n: isEnabled("n") && (view === "grow" || (plane && chain)),
    theta: isEnabled("theta") && (plane || view === "helix"),
    chain: isEnabled("chain") && plane,
    legs: isEnabled("legs") && plane,
    turn: isEnabled("turn") && view === "helix",
    corners: isEnabled("corners") && view === "roots" && !state.pick,
    pick: isEnabled("pick") && view === "roots" && state.pick,
    play: isEnabled("play") && plane && chain,
  };
  if (!Object.values(show).some(Boolean)) return null;
  const at = viewIndex(state);
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.view && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Picture">
          {PICTURES.map((p) => (
            <Button key={p.value} aria-pressed={view === p.value} onClick={() => update({ view: p.value })} data-testid={`view-${p.value}`}>
              {p.label}
            </Button>
          ))}
        </div>
      )}
      {show.turn && (
        <div>
          <p className="text-sm font-medium">Look at the helix from</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Look at the helix from">
            {VIEWS.map((v, i) => (
              <Button key={v.id} aria-pressed={at === i} onClick={() => play([{ to: { yaw: v.yaw, pitch: v.pitch }, durationMs: 700 }])} data-testid={`cam-${v.id}`}>
                {v.label}
              </Button>
            ))}
          </div>
        </div>
      )}
      {show.theta && <Slider label="Angle θ" value={deg} min={0} max={360} step={THETA_STEP} onChange={(v) => update({ deg: v })} display={thetaText(deg)} valueText={`θ = ${thetaText(deg)}, ${deg}°`} testId="theta-slider" />}
      {show.n && <Slider label="Steps n" value={stopOf(n)} min={0} max={N_STOPS.length - 1} step={1} onChange={(v) => update({ n: N_STOPS[v] })} display={String(n)} valueText={`n = ${n}`} testId="n-slider" />}
      {show.corners && <Slider label="Power n" value={corners} min={CORNERS_MIN} max={CORNERS_MAX} step={1} onChange={(v) => update({ corners: v })} testId="corners-slider" />}
      {show.play && (
        <div>
          <Button
            onClick={() =>
              play([
                { to: { walked: 0 }, durationMs: 0 },
                { to: { walked: 1 }, durationMs: 2400 },
              ])
            }
            data-testid="play-walk"
          >
            ▶ Walk again
          </Button>
        </div>
      )}
      {show.chain && <Toggle label="Walk in n steps" checked={chain} onChange={(v) => update({ chain: v })} testId="toggle-chain" />}
      {show.legs && <Toggle label="cos θ and sin θ" checked={legs} onChange={(v) => update({ legs: v })} testId="toggle-legs" />}
      {show.pick && (
        <>
          <p className="text-sm text-muted">Select points on the circle. Three or more make a polygon.</p>
          <div>
            <Button onClick={() => update({ picked: [] })} data-testid="clear-picks">
              Clear all
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
