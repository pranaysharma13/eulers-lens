"use client";

import { Button } from "@/components/controls/Button";
import { Group } from "@/components/controls/Group";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { WHIRL } from "@/lib/field";
import { num } from "@/lib/math/terms";
import { nameOf } from "./Visual";
import { FLOW_NAME, PLACES, SPRING, STREAM_Y, isSpring, isWhirl, setMatrix, spanOf, timeOf, type CurlControl, type CurlState, type FlowId } from "./math";

const FLOWS: readonly FlowId[] = ["linear", "stream", "tub", "hill"];
const LETTERS = ["a", "b", "c", "d"] as const;
/** The whole clock runs in this time. */
const RUN_MS = 4500;

export function Controls({ state: s, update, isEnabled, play, mode }: ConceptViewProps<CurlState, CurlControl> & { mode: "guided" | "sandbox" }) {
  const all = mode === "sandbox";
  const on = (c: CurlControl) => !all && isEnabled(c);
  if (!all && !(["clock", "view", "box", "place", "circle", "spread"] as const).some(on)) return null;
  const run = (to: Partial<CurlState>, end = 1) => play([{ to: { ...to, k: 0 }, durationMs: 0, holdMs: 200 }, { to: { k: end }, durationMs: RUN_MS * Math.max(0.5, end) }]);
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {all && (
        <Group label="Flow">
          {FLOWS.map((id) => (
            <Button key={id} aria-pressed={s.flow === id} onClick={() => update({ flow: id, ...PLACES[id] })} data-testid={`flow-${id}`}>
              {FLOW_NAME[id]}
            </Button>
          ))}
        </Group>
      )}
      {all && s.flow === "linear" && (
        <>
          <p className="text-sm text-muted">The arrow at (x, y) is (ax + by, cx + dy).</p>
          {LETTERS.map((l) => (
            <Slider key={l} label={l} value={s[l]} min={-2} max={2} step={1} onChange={(v) => update({ [l]: v })} testId={`${l}-slider`} />
          ))}
        </>
      )}
      {on("circle") && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Flow">
          <Button aria-pressed={isWhirl(s)} onClick={() => run({ flow: "linear", ...setMatrix(WHIRL) })} data-testid="to-whirl">
            Whirlpool
          </Button>
          <Button aria-pressed={s.flow === "tub"} onClick={() => run({ flow: "tub" })} data-testid="to-tub">
            Bathtub drain
          </Button>
        </div>
      )}
      {on("spread") && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Flow">
          <Button aria-pressed={isSpring(s)} onClick={() => run({ flow: "linear", ...setMatrix(SPRING), drop: [0.25, 0.25] }, 0.5)} data-testid="to-spring">
            Spring
          </Button>
          <Button aria-pressed={s.flow === "stream"} onClick={() => run({ flow: "stream", drop: [-1.5, 0.25] }, 0.4)} data-testid="to-stream">
            Stream
          </Button>
        </div>
      )}
      {on("view") && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Seen from">
          <Button aria-pressed={!s.relative} onClick={() => update({ relative: false })} data-testid="view-bank">
            From the bank
          </Button>
          <Button aria-pressed={s.relative} onClick={() => update({ relative: true })} data-testid="view-wheel">
            Drifting along
          </Button>
        </div>
      )}
      {on("box") && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Side of the box">
          {[0.4, 0.2].map((h) => (
            <Button key={h} aria-pressed={s.box === h} onClick={() => update({ box: h })} data-testid={`box-${h * 10}`}>
              {`${num(h)} m`}
            </Button>
          ))}
        </div>
      )}
      {on("place") && <Slider label="Distance from the middle, to the north" value={s.at[1]} min={-STREAM_Y} max={STREAM_Y} step={0.25} onChange={(v) => update({ at: [s.at[0], v] })} display={`${num(s.at[1])} m`} valueText={`${num(Math.abs(s.at[1]))} m ${s.at[1] < 0 ? "south" : "north"} of the middle`} testId="place-slider" />}
      {(all || on("clock")) && <Slider label="Time" value={s.k} min={0} max={1} step={0.01} onChange={(v) => update({ k: v })} display={`${num(timeOf(s))} s`} valueText={`${num(timeOf(s))} of ${num(spanOf(s))} seconds`} testId="clock-slider" />}
      {all && (
        <>
          <div>
            <Button onClick={() => run({})} data-testid="play-flow">
              Let it flow
            </Button>
          </div>
          <Toggle label="Paddle wheel" checked={s.wheel} onChange={(v) => update({ wheel: v })} testId="toggle-wheel" />
          {s.flow !== "tub" && <Toggle label="Patch of dye, 1 m² at the start" checked={s.dye} onChange={(v) => update({ dye: v })} testId="toggle-dye" />}
          <p className="text-sm text-muted">{s.flow === "tub" ? "Drag the dot to choose where the wheel starts." : `Drag the dots to choose where the wheel and the dye start in the ${nameOf(s).toLowerCase()}.`}</p>
        </>
      )}
    </section>
  );
}
