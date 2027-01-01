"use client";

import { Button } from "@/components/controls/Button";
import { Group } from "@/components/controls/Group";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { num } from "@/lib/math/terms";
import { DOOR_STEP, HOUR, J_MAX, PEOPLE, STRIPS, angleText, filmOf, fresh, placeText, type Scene, type UndoControl, type UndoState } from "./math";

const SCENES: readonly { id: Scene; label: string }[] = [
  { id: "tap", label: "Tap" },
  { id: "hump", label: "Sine hump" },
  { id: "crowd", label: "Crowd" },
  { id: "cosine", label: "x · cos x" },
];

export function Controls({ state, update, isEnabled, mode }: ConceptViewProps<UndoState, UndoControl> & { mode: "guided" | "sandbox" }) {
  const story = mode === "guided";
  const s = state;
  const isFilm = s.scene === "tap" || s.scene === "hump";
  const m = filmOf(s);
  const can = {
    scene: !story && isEnabled("scene"),
    u: isFilm && isEnabled("u"),
    strips: !story && isFilm && isEnabled("strips"),
    k: isFilm && isEnabled("k") && (story || s.strips),
    person: story && isEnabled("person"),
    T: s.scene === "crowd" && isEnabled("T"),
    j: s.scene === "cosine" && isEnabled("j"),
    q: story && isEnabled("q"),
  };
  if (!Object.values(can).some(Boolean)) return null;
  const at = Math.round((s.u / m.uMax) * m.stops);
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {can.scene && (
        <Group label="Picture">
          {SCENES.map((o) => (
            <Button key={o.id} aria-pressed={s.scene === o.id} onClick={() => update(fresh(o.id))} data-testid={`scene-${o.id}`}>
              {o.label}
            </Button>
          ))}
        </Group>
      )}
      {can.u && (
        <Slider
          label={s.scene === "hump" ? "End b" : s.look === "real" ? "Minute" : "Film minute"}
          value={at}
          min={0}
          max={m.stops}
          step={1}
          onChange={(i) => update({ u: m.stop(Math.round(i)) })}
          display={placeText(s)}
          testId="u-slider"
        />
      )}
      {can.strips && <Toggle label="Matching strips" checked={s.strips} onChange={(strips) => update({ strips })} testId="toggle-strips" />}
      {can.k && <Slider label="Strip" value={s.k + 1} min={1} max={STRIPS} step={1} onChange={(v) => update({ k: Math.round(v) - 1 })} display={`${s.k + 1} of ${STRIPS}`} testId="k-slider" />}
      {can.person && <Slider label="Person" value={s.person} min={1} max={PEOPLE} step={1} onChange={(person) => update({ person })} display={`number ${s.person}`} testId="person-slider" />}
      {can.T && <Slider label="Doors open after" value={Math.round(s.T / DOOR_STEP) * DOOR_STEP} min={DOOR_STEP} max={HOUR} step={DOOR_STEP} onChange={(T) => update({ T })} display={`${num(s.T)} min`} testId="T-slider" />}
      {can.j && <Slider label="End b" value={Math.round(s.j)} min={0} max={story ? 6 : J_MAX} step={1} onChange={(j) => update({ j })} display={angleText(s.j)} testId="j-slider" />}
      {can.q && <Slider label="Row at x" value={Math.round(s.q)} min={0} max={6} step={1} onChange={(q) => update({ q })} display={angleText(s.q)} testId="q-slider" />}
    </section>
  );
}
