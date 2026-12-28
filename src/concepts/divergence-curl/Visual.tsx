"use client";

import { useId } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, type PlaneLabel } from "@/components/PlaneLabels";
import { Axes, DragDot, FieldArrows, Wheel, areaBox, planeIn, routeMarks, type Plane } from "@/components/field/kit";
import { AXIS, Caption, Dot, North, Txt, path, stroke, type Px } from "@/components/surface/kit";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { snapTo, type Field, type Piece, type Point } from "@/lib/field";
import { usePixelFrame, type PixelFrame } from "@/lib/hooks/usePixelFrame";
import { change, eq, num } from "@/lib/math/terms";
import { cssVar } from "@/lib/palette";
import { FLOW_NAME, STREAM_Y, boxSides, dyeArea, dyeShape, fieldOf, flowMap, isSpring, isWhirl, matrixOf, spinWord, timeOf, turnedBy, wheelAt, type CurlControl, type CurlState } from "./math";

type Props = ConceptViewProps<CurlState, CurlControl>;

const TRIO: readonly number[] = [0.5, 0, -0.5];
export const nameOf = (s: CurlState) => (isWhirl(s) ? "Whirlpool" : isSpring(s) ? "Spring" : FLOW_NAME[s.flow]);
/** "≈ 171.9° counterclockwise", "0°" */
export const turnText = (deg: number) => (deg === 0 ? "0°" : `${num(Math.abs(deg))}° ${spinWord(deg)}`);
const shortTurn = (deg: number) => (deg === 0 ? "0°" : `${num(Math.abs(deg))}° ${deg > 0 ? "↺" : "↻"}`);

export function captionOf(s: CurlState): string {
  const t = `${num(timeOf(s))} s`;
  if (s.box > 0) return `Total around the box ÷ area ${eq(boxSides(s).ratio)}`;
  if (!s.tell) return "Will it turn as it drifts?";
  if (s.trio) return `Three wheels after ${t}`;
  if (s.wheel && s.dye) return `${nameOf(s)}, after ${t}`;
  if (s.wheel) return `After ${t}: turned ${turnText(turnedBy(s))}`;
  if (s.dye) return `${nameOf(s)}, after ${t}: ${num(dyeArea(s))} m² of dye`;
  return `${nameOf(s)}, after ${t}`;
}

/** The longest arrow in view is about this long, in meters. */
function scaleOf(s: CurlState, plane: Plane): number {
  if (s.flow === "stream") return s.relative ? 0.75 : s.box ? 0.22 : 0.4;
  if (s.flow === "tub") return 0.22;
  const m = matrixOf(s)!;
  const [X, Y] = [Math.max(...plane.x.map(Math.abs)), Math.max(...plane.y.map(Math.abs))];
  const top = Math.max(...[1, -1].map((k) => Math.hypot(m[0] * X + k * m[1] * Y, m[2] * X + k * m[3] * Y)));
  return Math.min(0.22, 0.75 / (top || 1));
}

function Scene({ state: s, update, isEnabled, f }: Props & { f: PixelFrame }) {
  const clip = useId();
  const area = { left: f.left + 8, right: f.right - 8, top: f.top + 30, bottom: f.bottom - 22 };
  const stream = s.flow === "stream";
  const t = timeOf(s);
  const here = wheelAt(s);
  const plane = planeIn(f, area, stream ? (s.box ? [1.3, 1.15] : [2.65, 1.25]) : s.flow === "hill" ? [3.65, 2.6] : [2.4, 1.8], s.relative ? [here[0], 0] : [0, 0]);
  const { at } = plane;
  const base = fieldOf(s);
  const own = s.relative ? base(s.at[0], s.at[1]) : ([0, 0] as Point);
  const field: Field = (x, y) => { const [P, Q] = base(x, y); return [P - own[0], Q - own[1]]; };
  const wheels: readonly Point[] = s.trio ? TRIO.map((y): Point => [s.at[0], y]) : s.wheel ? [s.at] : [];
  const r = Math.max(13, Math.min(20, 0.2 * plane.u));
  const trailOf = (p: Point) => path(Array.from({ length: 73 }, (_, i) => at(flowMap(s, (t * i) / 72)(p))));
  const ghosts = s.trail && !s.dye && s.wheel ? [0, 0.25, 0.5, 0.75].filter((k) => k < s.k - 0.01) : [];
  const contour = (h: number) => path(Array.from({ length: 73 }, (_, i) => { const a = (i * Math.PI) / 36; return at([Math.sqrt(12 - h) * Math.cos(a), Math.sqrt((12 - h) / 2) * Math.sin(a)]); }), true);

  // ---------- the stream's banks, with a mark every half meter ----------
  const [north, south] = [at([0, 1])[1], at([0, -1])[1]];
  const marks: number[] = [];
  if (stream) for (let i = Math.ceil(plane.x[0] * 2); i <= plane.x[1] * 2; i++) marks.push(at([i / 2, 0])[0]);
  const band = north - area.top;

  // ---------- floats, set out in a straight row ----------
  const row = Array.from({ length: 9 }, (_, i) => (i - 4) / 4);
  const rowAt = (y: number) => at(flowMap(s, t)([s.at[0], y]));

  // ---------- the box ----------
  const [bx, by, h] = [s.at[0], s.at[1], s.box];
  const corners: Point[] = [[bx - h / 2, by - h / 2], [bx + h / 2, by - h / 2], [bx + h / 2, by + h / 2], [bx - h / 2, by + h / 2]];
  const walls: Piece[] = h > 0 ? corners.map((p, i) => ({ kind: "leg", a: p, b: corners[(i + 1) % 4] })) : [];

  const inView = ([x, y]: Px) => x > area.left + 8 && x < area.right - 8 && y > area.top && y < area.bottom;
  const labels: PlaneLabel[] = [];
  const label = (q: Px, text: string, color: PlaneLabel["color"], attach: PlaneLabel["attach"], more: Partial<PlaneLabel> = {}) => labels.push({ at: plane.toFrame(q), text, color, attach, gap: 8, size: 13, solid: true, ...more });
  if (h > 0) {
    const w = boxSides(s);
    label(at([bx, by - h / 2]), change(w.south), "area", "s");
    label(at([bx, by + h / 2]), change(w.north), "area", "n");
    label(at([bx + h / 2, by]), "0", "area", "e");
    label(at([bx - h / 2, by]), "0", "area", "w");
  } else if (s.tell && s.trio) wheels.forEach((p) => label([at(wheelAt(s, p))[0] + r, at(p)[1]], shortTurn(turnedBy(s, p)), "output", "e", { size: 12 }));
  else if (s.tell && s.wheel && s.k > 0 && s.dye && inView(at(here))) label([at(here)[0], at(here)[1] - r], `${num(Math.abs(turnedBy(s)))}°`, "output", "n", { size: 12 });

  const canMove = isEnabled("all");
  const grid = (p: Point): Point => (stream ? snapTo(p, 0.25, [2.25, STREAM_Y]) : snapTo(p, 0.25, [2, 1.5]));
  const dye = s.dye ? dyeShape(s).map(at) : [];

  return (
    <>
      <defs>
        <clipPath id={clip}>
          <rect {...areaBox(area)} />
        </clipPath>
      </defs>
      <g pointerEvents="none">
        <g clipPath={`url(#${clip})`}>
          {stream ? (
            <g data-testid="dc-banks">
              <line x1={area.left} x2={area.right} y1={at([0, 0])[1]} y2={at([0, 0])[1]} style={{ stroke: AXIS, strokeWidth: 1, opacity: 0.35, strokeDasharray: "2 5" }} />
              {[[north, -1], [south, 1]].map(([y, side]) => (
                <path key={side} d={`M${area.left} ${y}H${area.right}` + marks.map((x) => `M${x.toFixed(1)} ${y}v${6 * side}`).join("")} style={{ stroke: AXIS, strokeWidth: 1.75, fill: "none" }} />
              ))}
              {band >= 26 && (
                <>
                  <Txt x={area.left + 8} y={north - 15} anchor="start" size={11}>north bank</Txt>
                  <Txt x={area.left + 8} y={south + 16} anchor="start" size={11}>south bank</Txt>
                </>
              )}
            </g>
          ) : (
            <Axes plane={plane} />
          )}
          {s.flow === "hill" && <path d={[0, 2, 4, 6, 8, 10].map(contour).join("")} style={{ ...stroke("curve", 1.25), strokeOpacity: 0.75 }} />}
          {s.dye && <path d={path(dye, true)} style={{ fill: cssVar("area"), fillOpacity: 0.3, stroke: cssVar("area"), strokeWidth: 1.75 }} data-testid="dc-dye" />}
          <FieldArrows field={field} plane={plane} step={stream && s.box ? 0.2 : stream ? 0.25 : 0.5} scale={scaleOf(s, plane)} opacity={0.5} skip={stream ? ([x, y]) => Math.abs(y) >= 1 || (!s.box && Math.round(x * 4) % 2 !== 0) : s.flow === "tub" ? ([x, y]) => Math.hypot(x, y) < 0.4 : s.flow === "hill" ? ([x, y]) => x * x + 2 * y * y >= 12 : undefined} />
          {s.floats && (
            <g data-testid="dc-floats">
              <path d={path(Array.from({ length: 41 }, (_, i) => rowAt((i - 20) / 20)))} style={{ ...stroke("input", 1.75), strokeOpacity: 0.7 }} />
              {row.filter((y) => !s.wheel || y !== s.at[1]).map((y) => (
                <Dot key={y} at={rowAt(y)} color="input" r={4} />
              ))}
            </g>
          )}
          {s.trail && s.k > 0 && !s.relative && wheels.map((p) => <path key={p[1]} d={trailOf(p)} style={{ ...stroke("input", 2), strokeOpacity: 0.7 }} data-testid="dc-trail" />)}
          {ghosts.map((k) => (
            <Wheel key={k} at={at(wheelAt({ ...s, k }))} angle={(turnedBy({ ...s, k }) * Math.PI) / 180} r={r} opacity={0.4} testId="dc-ghost" />
          ))}
          {h > 0 && (
            <g data-testid="dc-box">
              <path d={path(corners.map(at), true)} style={{ ...stroke("input", 2.75), fill: cssVar("area"), fillOpacity: 0.14 }} />
              <path d={routeMarks(walls, plane)} style={stroke("input", 2)} />
            </g>
          )}
          {wheels.map((p) => (
            <Wheel key={p[1]} at={at(wheelAt(s, p))} angle={(turnedBy(s, p) * Math.PI) / 180} r={r} testId="dc-wheel" />
          ))}
          {s.flow === "tub" && <Dot at={at([0, 0])} color="point" r={4} testId="dc-drain" />}
        </g>
        {!stream && <North x={f.right - 16} y={f.top + 38} />}
        <Txt x={(f.left + f.right) / 2} y={f.bottom - 11} size={11}>
          {s.relative ? "arrows: how the water moves past the wheel" : h > 0 ? "each side: speed along it × its length" : s.flow === "tub" ? "the dot is the drain" : s.flow === "hill" ? "uphill arrows, one contour line every 2 m" : "longer arrow: faster water"}
        </Txt>
      </g>
      {f.height > 0 && <PlaneLabels items={labels} view={{ x: [0, 1], y: [(f.bottom - area.bottom) / f.height, 1 - 30 / f.height] }} points={[]} segments={[]} />}
      {canMove && (
        <>
          {s.dye && <DragDot p={s.drop} plane={plane} active snap={(p) => (stream ? snapTo(p, 0.25, [2, 0.5]) : grid(p))} onMove={(q) => update({ drop: q })} color="area" />}
          {s.wheel && <DragDot p={s.at} plane={plane} active snap={grid} onMove={(q) => update({ at: q })} color="output" />}
        </>
      )}
    </>
  );
}

function Picture(props: Props) {
  const f = usePixelFrame();
  return (
    <>
      <Scene {...props} f={f} />
      <Caption x={(f.left + f.right) / 2} y={f.top + 16} testId="dc-caption">
        {captionOf(props.state)}
      </Caption>
    </>
  );
}

function labelFor(s: CurlState): string {
  if (s.box > 0) return `The stream with a box of side ${num(s.box)} m, ${num(s.at[1])} m from the middle. ${captionOf(s)}`;
  const things = [s.trio ? "three paddle wheels" : s.wheel ? "a paddle wheel" : "", s.dye ? "a patch of dye" : "", s.floats ? "a row of floats" : ""].filter(Boolean).join(" and ");
  const what = `${nameOf(s)}, drawn as arrows${things ? `, with ${things}` : ""}${s.relative ? ", seen while drifting along" : ""}. ${captionOf(s)}`;
  if (s.trio && s.tell) return `${what}. ${TRIO.map((y) => `${y > 0 ? "North of the middle" : y < 0 ? "South of the middle" : "In the middle"}: ${turnText(turnedBy(s, [0, y]))}`).join(". ")}`;
  return s.wheel && s.dye ? `${what}. The wheel has turned ${turnText(turnedBy(s))}, and the dye covers ${num(dyeArea(s))} m²` : what;
}

export function Visual(props: Props) {
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.76} minHeight={270} maxHeight={520} label={labelFor(props.state)} testId="dc-main">
      <Picture {...props} />
    </MafsFrame>
  );
}
