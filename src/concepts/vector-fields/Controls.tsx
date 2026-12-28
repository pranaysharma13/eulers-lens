"use client";

import { Button } from "@/components/controls/Button";
import { Group } from "@/components/controls/Group";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { num } from "@/lib/math/terms";
import { FIELD_IDS, FIELD_NAME, ROUTE_NAME, ROUTE_SAID, hereOf, pointText, type FieldId, type FieldsControl, type FieldsState, type RouteId } from "./math";

const STORY_ROUTES: readonly { id: RouteId; name: string }[] = [
  { id: "ccw", name: "North half" },
  { id: "straight", name: "Middle" },
  { id: "cw", name: "South half" },
];
const ROUTES: readonly RouteId[] = ["straight", "corner", "ccw", "cw", "lap"];
/** How long a boat takes for the whole route in the picture. */
const TRIP_MS = 4000;

export function Controls({ state, update, isEnabled, play, mode }: ConceptViewProps<FieldsState, FieldsControl> & { mode: "guided" | "sandbox" }) {
  const all = mode === "sandbox";
  const show = {
    leaves: isEnabled("leaves") && !all,
    routes: isEnabled("routes") && !all,
    corner: isEnabled("corner") && !all,
    stairs: isEnabled("stairs") && !all,
    place: isEnabled("place"),
  };
  if (!all && !Object.values(show).some(Boolean)) return null;
  const go = () => play([{ to: { s: 0 }, durationMs: 0, holdMs: 200 }, { to: { s: 1 }, durationMs: TRIP_MS }]);
  const water = state.field !== "hill";
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {all && (
        <Group label="Field">
          {FIELD_IDS.map((id: FieldId) => (
            <Button key={id} aria-pressed={state.field === id} onClick={() => update({ field: id })} data-testid={`field-${id}`}>
              {FIELD_NAME[id]}
            </Button>
          ))}
        </Group>
      )}
      {all && (
        <Group label="Route">
          {ROUTES.map((id) => (
            <Button key={id} aria-pressed={state.route === id} aria-label={ROUTE_SAID[id]} onClick={() => update({ route: id })} data-testid={`route-${id}`}>
              {ROUTE_NAME[id]}
            </Button>
          ))}
        </Group>
      )}
      {show.leaves && <Slider label="Laps of the leaves" value={state.laps} min={0} max={1} step={0.01} onChange={(v) => update({ laps: v })} valueText={`${num(state.laps)} laps`} testId="laps-slider" />}
      {show.routes && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Route">
          {STORY_ROUTES.map(({ id, name }) => (
            <Button key={id} aria-pressed={state.route === id} onClick={() => play([{ to: { route: id, s: 0 }, durationMs: 0 }, { to: { s: 1 }, durationMs: 2500 }])} data-testid={`route-${id}`}>
              {name}
            </Button>
          ))}
        </div>
      )}
      {show.stairs && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Field">
          {(["whirl", "hill"] as const).map((id) => (
            <Button key={id} aria-pressed={state.field === id} onClick={() => play([{ to: { field: id, from: id === "hill" ? [2, 0] : [1, 0], s: 0 }, durationMs: 0, holdMs: 200 }, { to: { s: 1 }, durationMs: 3500 }])} data-testid={`stairs-${id}`}>
              {id === "hill" ? "On the hill" : "In the whirlpool"}
            </Button>
          ))}
        </div>
      )}
      {show.corner && (
        <>
          <Slider label="Corner, east–west" value={state.corner[0]} min={-2.5} max={2.5} step={0.5} onChange={(v) => update({ corner: [v, state.corner[1]] })} valueText={`Corner at ${pointText(state.corner)}`} testId="corner-x" />
          <Slider label="Corner, south–north" value={state.corner[1]} min={water ? -1.5 : -2} max={water ? 1.5 : 2} step={0.5} onChange={(v) => update({ corner: [state.corner[0], v] })} valueText={`Corner at ${pointText(state.corner)}`} testId="corner-y" />
        </>
      )}
      {show.place && <Slider label="Part of the route done" value={state.s} min={0} max={1} step={0.01} onChange={(v) => update({ s: v })} display={`${num(state.s * 100)}%`} valueText={`${num(state.s * 100)}% of the route, at ${pointText(hereOf(state).p)}`} testId="place-slider" />}
      {all && (
        <>
          <div>
            <Button onClick={go} data-testid="play-route">
              Travel the route
            </Button>
          </div>
          {state.route === "corner" && state.field === "whirl" && <Toggle label="Triangles between the route and the middle" checked={state.wedges} onChange={(v) => update({ wedges: v })} testId="toggle-wedges" />}
          <p className="text-sm text-muted">Drag the start{state.route === "lap" ? "" : ", the goal"}{state.route === "corner" ? " and the corner" : ""} on the map.</p>
        </>
      )}
    </section>
  );
}
