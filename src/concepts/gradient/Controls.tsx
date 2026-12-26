"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/controls/Button";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { DIR_STEP, HILL_NAME, VIEWS, X_MAX, Y_MAX, dirText, isMap, num, snapPoint, steepestDir, summitDir, viewIndex, type GradientControl, type GradientState, type HillId } from "./math";

const HILLS: readonly HillId[] = ["oval", "round"];
const CUTS = [
  { id: "none", label: "No cut" },
  { id: "x", label: "East to west" },
  { id: "y", label: "North to south" },
] as const;

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-sm font-medium">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={label}>
        {children}
      </div>
    </div>
  );
}

export function Controls({ state, update, isEnabled, play, mode }: ConceptViewProps<GradientState, GradientControl> & { mode: "guided" | "sandbox" }) {
  const { hill, p, cut, turn, dir } = state;
  const sandbox = mode === "sandbox";
  const map = isMap(state);
  const top = summitDir(p);
  const best = steepestDir(hill, p);
  const show = {
    hill: isEnabled("hill"),
    view: isEnabled("view"),
    cut: isEnabled("cut"),
    x: isEnabled("x"),
    y: isEnabled("y"),
    turn: isEnabled("turn") && map,
    gradient: isEnabled("gradient") && map && !turn,
    path: isEnabled("path") && !turn && cut === "none",
  };
  if (!Object.values(show).some(Boolean)) return null;
  const at = viewIndex(state);
  const views = VIEWS.filter((v) => sandbox || v.id === "map" || v.id === "three");
  const look = (v: { yaw: number; pitch: number }, more: Partial<GradientState> = {}) => play([{ to: { yaw: v.yaw, pitch: v.pitch, ...more }, durationMs: 1400 }]);
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.hill && (
        <Group label="Hill">
          {HILLS.map((h) => (
            <Button key={h} aria-pressed={hill === h} onClick={() => update({ hill: h })} data-testid={`hill-${h}`}>
              {HILL_NAME[h]}
            </Button>
          ))}
        </Group>
      )}
      {show.view && (
        <Group label="Look at it as">
          {views.map((v) => (
            <Button key={v.id} aria-pressed={at >= 0 && VIEWS[at].id === v.id} onClick={() => look(v, v.id === "map" ? { cut: "none" } : {})} data-testid={`view-${v.id}`}>
              {v.label}
            </Button>
          ))}
        </Group>
      )}
      {show.cut && (
        <Group label="Cut the hill open through your point">
          {CUTS.map((c) => (
            <Button
              key={c.id}
              aria-pressed={cut === c.id}
              onClick={() => (c.id === "none" ? look(VIEWS[0], { cut: "none" }) : look(c.id === "x" ? VIEWS[2] : VIEWS[3], { cut: c.id, sliced: 1 }))}
              data-testid={`cut-${c.id}`}
            >
              {c.label}
            </Button>
          ))}
        </Group>
      )}
      {show.x && <Slider label="Your place, x (east)" value={p[0]} min={-X_MAX} max={X_MAX} step={0.5} onChange={(v) => update((s) => ({ ...s, p: snapPoint(s.hill, [v, s.p[1]]) }))} valueText={`x = ${num(p[0])}`} testId="x-slider" />}
      {show.y && <Slider label="Your place, y (north)" value={p[1]} min={-Y_MAX[hill]} max={Y_MAX[hill]} step={0.5} onChange={(v) => update((s) => ({ ...s, p: snapPoint(s.hill, [s.p[0], v]) }))} valueText={`y = ${num(p[1])}`} testId="y-slider" />}
      {show.turn && sandbox && <Toggle label="Turn on the spot" checked={turn} onChange={(v) => update({ turn: v })} testId="toggle-turn" />}
      {show.turn && turn && (
        <>
          <Slider label="Direction" value={dir} min={0} max={360} step={DIR_STEP} onChange={(v) => update({ dir: v })} display={dirText(dir)} valueText={`Direction ${dirText(dir)}, ${num(dir)} degrees counterclockwise from east`} testId="dir-slider" />
          <div className="flex flex-wrap gap-2">
            {top !== null && (
              <Button aria-pressed={dir === top} onClick={() => update({ dir: top })} data-testid="dir-summit">
                To the summit
              </Button>
            )}
            {best !== null && (
              <Button aria-pressed={dir === best} onClick={() => update({ dir: best })} data-testid="dir-steepest">
                Steepest way up
              </Button>
            )}
          </div>
        </>
      )}
      {show.gradient && <Toggle label="Gradient arrow" checked={state.gradient} onChange={(v) => update({ gradient: v })} testId="toggle-gradient" />}
      {show.gradient && state.gradient && <Toggle label="Its two parts" checked={state.parts} onChange={(v) => update({ parts: v })} testId="toggle-parts" />}
      {show.path && sandbox && <Toggle label="Steepest path to the summit" checked={state.path} onChange={(v) => update({ path: v, walked: 1, straight: v })} testId="toggle-path" />}
      {show.path && state.path && (
        <div>
          <Button
            onClick={() =>
              play([
                { to: { walked: 0 }, durationMs: 0 },
                { to: { walked: 1 }, durationMs: 4000 },
              ])
            }
            data-testid="play-path"
          >
            ▶ Walk it again
          </Button>
        </div>
      )}
    </section>
  );
}
