"use client";

import { Circle, Line, MovablePoint, Plot, Point, Polygon, Text } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { cssVar, type PaletteName } from "@/lib/palette";
import { HALF, R_DEG, WAVE_S, WAVE_X0, degOf, pointText, radText, trig, viewFor, type UCControl, type UCState } from "./math";

type Vec = [number, number];
type Attach = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

/**
 * Mafs's Text puts an "n" label below the point and an "s" label above it (y grows downward in SVG),
 * and both need about 16 px to clear the point. Labels here use compass directions as you would read
 * them ("n" = above), so they are flipped and given room.
 */
function mafsAttach(attach: Attach | undefined, dist: number): { attach: Attach | undefined; dist: number } {
  if (!attach) return { attach, dist };
  const flipped = attach.replace("n", "S").replace("s", "n").replace("S", "s") as Attach;
  return { attach: flipped, dist: /[ns]/.test(attach) ? Math.max(dist, 16) : dist };
}

function Label({ at, text, color, attach, dist = 8, size = 14 }: { at: Vec; text: string; color: PaletteName; attach?: Attach; dist?: number; size?: number }) {
  return (
    <Text x={at[0]} y={at[1]} attach={mafsAttach(attach, dist).attach} attachDistance={mafsAttach(attach, dist).dist} color={cssVar(color)} size={size} svgTextProps={{ pointerEvents: "none" }}>
      {text}
    </Text>
  );
}

const clampY = (y: number) => Math.max(-HALF + 0.02, Math.min(HALF - 0.02, y));
const WAVE_TICKS: readonly [number, string][] = [
  [Math.PI / 2, "π/2"],
  [Math.PI, "π"],
  [(3 * Math.PI) / 2, "3π/2"],
  [2 * Math.PI, "2π"],
];

export function Visual({ state, update, isEnabled }: ConceptViewProps<UCState, UCControl>) {
  const { deg } = state;
  const t = trig(deg);
  const rad = deg / R_DEG;
  // At 360° (the end of a sweep) the point is back at (1, 0); trig() already wraps the angle.
  const P: Vec = [t.cos.value, t.sin.value];
  const view = viewFor(state.showWave);
  const ratio = (view.y[1] - view.y[0]) / (view.x[1] - view.x[0]);
  const angleText = state.units === "rad" ? `θ = ${radText(deg).exact}` : `θ = ${deg}°`;
  const label = `The unit circle with the point at ${deg}°, ${pointText(t)}`;
  const tracedTo = Math.max(state.traced, deg) / R_DEG;
  const qx = P[0] >= 0 ? 1 : -1;
  const qy = P[1] >= 0 ? 1 : -1;

  return (
    <MafsFrame viewBox={view} ratio={ratio} maxHeight={560} minHeight={state.showWave ? 180 : 240} preserveAspectRatio="contain" label={label} testId="uc-main">
      {/* Axes of the circle panel */}
      <Line.Segment point1={[-HALF + 0.05, 0]} point2={[HALF - 0.05, 0]} color="var(--mafs-origin-color)" weight={1} opacity={0.6} />
      <Line.Segment point1={[0, -HALF + 0.05]} point2={[0, HALF - 0.05]} color="var(--mafs-origin-color)" weight={1} opacity={0.6} />
      <Label at={[1, 0]} text="1" color="curve" attach="se" size={12} />
      <Label at={[-1, 0]} text="−1" color="curve" attach="sw" size={12} />
      <Label at={[0, 1]} text="1" color="curve" attach="nw" size={12} />
      <Label at={[0, -1]} text="−1" color="curve" attach="sw" size={12} />

      <Circle center={[0, 0]} radius={1} color={cssVar("curve")} fillOpacity={0} weight={2} />

      {/* The walked arc from 0 to θ, and the angle mark */}
      {deg > 0 && <Plot.Parametric xy={(s) => [Math.cos(s), Math.sin(s)]} domain={[0, rad]} color={cssVar("area")} weight={5} opacity={0.55} />}
      {deg > 0 && <Plot.Parametric xy={(s) => [0.2 * Math.cos(s), 0.2 * Math.sin(s)]} domain={[0, rad]} color={cssVar("area")} weight={1.5} />}
      <Label at={[0.3 * Math.cos(rad / 2 || 0.3), 0.3 * Math.sin(rad / 2 || 0.3)]} text={angleText} color="area" attach={rad / 2 > Math.PI / 2 && rad / 2 < (3 * Math.PI) / 2 ? "w" : "e"} size={12} />

      {state.showRadian && (
        <>
          <Plot.Parametric xy={(s) => [1.14 * Math.cos(s), 1.14 * Math.sin(s)]} domain={[0, 1]} color={cssVar("point")} weight={2} style="dashed" />
          <Label at={[1.14 * Math.cos(1), 1.14 * Math.sin(1)]} text="1 rad" color="point" attach="ne" size={12} />
        </>
      )}

      {state.showMirror && (
        <>
          <Polygon points={[[0, 0], P, [P[0], -P[1]]]} color={cssVar("curve")} fillOpacity={0.12} weight={0} />
          <Line.Segment point1={P} point2={[P[0], -P[1]]} color={cssVar("output")} style="dashed" weight={2} />
          <Line.Segment point1={[0, 0]} point2={[P[0], -P[1]]} color={cssVar("curve")} weight={2} />
          <Point x={P[0]} y={-P[1]} color={cssVar("point")} />
          <Label at={[P[0], -P[1]]} text={`at −${deg}°`} color="point" attach="se" size={12} />
        </>
      )}

      {state.showTriangle && (
        <>
          {Math.abs(P[0]) > 1e-9 && <Line.Segment point1={[0, 0]} point2={[P[0], 0]} color={cssVar("input")} weight={4} />}
          {Math.abs(P[1]) > 1e-9 && <Line.Segment point1={[P[0], 0]} point2={P} color={cssVar("output")} weight={4} />}
          {Math.abs(P[0]) > 0.12 && <Label at={[P[0] / 2, 0]} text="cos θ" color="input" attach={qy > 0 ? "s" : "n"} size={13} />}
          {Math.abs(P[1]) > 0.12 && <Label at={[P[0], P[1] / 2]} text="sin θ" color="output" attach={qx > 0 ? "e" : "w"} size={13} />}
        </>
      )}
      <Line.Segment point1={[0, 0]} point2={P} color={cssVar("point")} weight={2} />

      {state.showTan &&
        (t.tan === "undefined" ? (
          <Label at={[1, 0.2]} text="tan θ undefined" color="slope" attach="e" size={12} />
        ) : (
          <>
            <Line.Segment point1={[1, 0]} point2={[1, clampY(t.tan.value)]} color={cssVar("slope")} weight={3} />
            <Line.Segment
              point1={[0, 0]}
              point2={Math.abs(t.tan.value) <= HALF ? [1, t.tan.value] : [HALF / Math.abs(t.tan.value), Math.sign(t.tan.value) * HALF]}
              color={cssVar("slope")}
              style="dashed"
              weight={1.5}
            />
            {Math.abs(t.tan.value) <= HALF - 0.1 && <Label at={[1, t.tan.value]} text="tan θ" color="slope" attach="e" size={12} />}
          </>
        ))}

      {state.showWave && (
        <>
          <Line.Segment point1={[WAVE_X0, 0]} point2={[WAVE_X0 + 2 * Math.PI * WAVE_S, 0]} color="var(--mafs-origin-color)" weight={1} opacity={0.6} />
          <Line.Segment point1={[WAVE_X0, -1.2]} point2={[WAVE_X0, 1.2]} color="var(--mafs-origin-color)" weight={1} opacity={0.6} />
          {WAVE_TICKS.map(([v, s]) => (
            <Label key={s} at={[WAVE_X0 + v * WAVE_S, 0]} text={s} color="curve" attach="s" size={11} dist={6} />
          ))}
          <Label at={[WAVE_X0 + 2 * Math.PI * WAVE_S, 0]} text="θ" color="area" attach="e" size={12} />
          <Plot.Parametric xy={(s) => [WAVE_X0 + s * WAVE_S, Math.sin(s)]} domain={[0, 2 * Math.PI]} color={cssVar("output")} weight={1.5} opacity={0.3} />
          {tracedTo > 0 && <Plot.Parametric xy={(s) => [WAVE_X0 + s * WAVE_S, Math.sin(s)]} domain={[0, tracedTo]} color={cssVar("output")} weight={3} />}
          <Line.Segment point1={P} point2={[WAVE_X0 + rad * WAVE_S, P[1]]} color={cssVar("output")} style="dashed" weight={1.5} opacity={0.8} />
          <Point x={WAVE_X0 + rad * WAVE_S} y={P[1]} color={cssVar("output")} />
          <Label at={[WAVE_X0, 1.2]} text="sin θ" color="output" attach="e" size={12} />
        </>
      )}

      {/* Above or below the point (outward), but extending toward the middle, so long coordinates never leave the stage on a phone. */}
      <Label at={P} text={pointText(t)} color="point" attach={qy > 0 ? (qx > 0 ? "nw" : "ne") : qx > 0 ? "sw" : "se"} dist={12} size={13} />
      {isEnabled("drag") ? (
        <MovablePoint
          point={P}
          color={cssVar("point")}
          constrain={(v) => {
            const d = degOf(v, state.snap15 ? 15 : 1);
            const tt = trig(d);
            return [tt.cos.value, tt.sin.value];
          }}
          onMove={(v) => update({ deg: degOf(v, state.snap15 ? 15 : 1), sweep: false })}
        />
      ) : (
        <Point x={P[0]} y={P[1]} color={cssVar("point")} />
      )}
    </MafsFrame>
  );
}
