"use client";

import { useId, useMemo } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, type PlaneLabel } from "@/components/PlaneLabels";
import { Arrow, AXIS, Caption, Compass, Dot, North, PAPER, TurnArea, Txt, boxOf, fit, isMap, path, stroke, type Px } from "@/components/surface/kit";
import { Surface3D } from "@/components/surface/Surface3D";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame, type PixelFrame } from "@/lib/hooks/usePixelFrame";
import { num, plus, tidy } from "@/lib/math/terms";
import { multiples, surfaceOf, towardCamera, type Point } from "@/lib/surface";
import { A, HILLS, HILL_NAME, REACH, SCALE, STEP_MIN, TOP, alongRange, angleOf, dirText, gradientAt, heightAt, heightOf, lapLength, lapTime, placeOf, rateOf, timeOf, velocityOf, type ChainControl, type ChainState } from "./math";

type Props = ConceptViewProps<ChainState, ChainControl>;
const GRAD = 1 / 4;
const VELOCITY = 1 / 2;
/** The small step is far too short to see, so it is drawn this many times as long. */
const STEP_ZOOM = 5;
const LINES = multiples(2, 0, TOP);

export function captionOf(s: ChainState): string {
  if (s.step) {
    const [gx, gy] = gradientAt(s.hill, placeOf(s));
    const [vx, vy] = velocityOf(s);
    return `Change: ${num(gx * vx * STEP_MIN)}${plus(gy * vy * STEP_MIN)} = ${num((gx * vx + gy * vy) * STEP_MIN)} m`;
  }
  if (s.arrows) return `Climb: ${num(rateOf(s))} m per minute`;
  return `Height: ${num(heightOf(s))} m`;
}

// ---------- the graph of your height ----------

function Graph({ state: s, f, panel }: { state: ChainState; f: PixelFrame; panel: number }) {
  const circle = s.path === "circle";
  const [left, right, top, bottom] = [f.left + 34, f.right - 16, f.bottom - panel + 24, f.bottom - 20];
  const [lo, hi] = circle ? [4, TOP] : [0, TOP];
  const [a, b] = circle ? [0, lapLength(s.r) / 2] : alongRange(s.hill, s.dir);
  const X = (v: number) => left + ((right - left) * (v - a)) / (b - a);
  const Y = (h: number) => bottom - ((bottom - top) * (h - lo)) / (hi - lo);
  const end = circle ? lapTime(s) : b;
  const now = circle ? timeOf(s) : s.along;
  const at = (v: number): number => heightOf(circle ? { ...s, turn: (360 * v) / end } : { ...s, along: v });
  const curve = (from: number, to: number) => {
    const n = Math.max(1, Math.ceil(((to - from) / (end - a)) * 96));
    return path(Array.from({ length: n + 1 }, (_, i) => { const v = from + ((to - from) * i) / n; return [X(v), Y(at(v))] as const; }));
  };
  const letters = s.way === 1 ? ["E", "N", "W", "S", "E"] : ["E", "S", "W", "N", "E"];
  const P: Px = [X(now), Y(heightOf(s))];
  // The graph's own slope at this moment, in pixels.
  const rate = circle ? rateOf(s) : rateOf(s) / s.speed;
  const slope = (rate * (Y(1) - Y(0))) / (X(a + 1) - X(a));
  const half = 24 / Math.hypot(1, slope);
  return (
    <g pointerEvents="none" data-testid="cr-graph">
      <line x1={f.left} x2={f.right} y1={f.bottom - panel} y2={f.bottom - panel} style={{ stroke: AXIS, strokeWidth: 1, opacity: 0.35 }} />
      <Txt x={left - 22} y={f.bottom - panel + 11} anchor="start" size={11} color="output">
        your height
      </Txt>
      <Txt x={right} y={f.bottom - panel + 11} anchor="end" size={11} testId="cr-lap">
        {circle ? `one lap: ${num(lapTime(s))} min` : `squares past (2, 1), walking ${dirText(s.dir)}`}
      </Txt>
      {multiples(4, lo, hi).map((h) => (
        <g key={h}>
          <line x1={left} x2={right} y1={Y(h)} y2={Y(h)} style={{ stroke: AXIS, strokeWidth: 0.75, opacity: h === lo ? 0.7 : 0.25 }} />
          <Txt x={left - 6} y={Y(h)} anchor="end" size={11}>
            {`${h} m`}
          </Txt>
        </g>
      ))}
      {circle
        ? letters.map((t, i) => (
            <Txt key={i} x={X((end * i) / 4)} y={bottom + 11} size={11}>
              {t}
            </Txt>
          ))
        : multiples(1, a, b).map((v) => (
            <Txt key={v} x={X(v)} y={bottom + 11} size={11}>
              {num(v)}
            </Txt>
          ))}
      <path d={curve(a, end)} style={{ ...stroke("output", 1.5, "2 4"), strokeOpacity: 0.7 }} />
      {now > a && <path d={curve(a, now)} style={stroke("output", 3)} data-testid="cr-walked" />}
      {s.arrows && <path d={path([[P[0] - half, P[1] - half * slope], [P[0] + half, P[1] + half * slope]])} style={stroke("point", 1.75)} data-testid="cr-tangent" />}
      <Dot at={P} r={5} testId="cr-graph-point" />
    </g>
  );
}

// ---------- the hill ----------

function Hill({ state: s, update, isEnabled, f, panel }: Props & { f: PixelFrame; panel: number }) {
  const clip = useId();
  const camera = { yaw: s.yaw, pitch: s.pitch };
  const map = isMap(s);
  const h = HILLS[s.hill];
  const surface = useMemo(() => surfaceOf(HILLS[s.hill], { x0: -REACH, x1: REACH, y0: -REACH, y1: REACH }, { lines: LINES, floor: 0 }), [s.hill]);

  // The foot of the hill. On the map the round hill is cut off in the north and south, so that both hills have the same scale.
  const tilt = Math.min(1, Math.max(0, (s.pitch - 60) / 30));
  const foot = Array.from({ length: 48 }, (_, i): Point => [Math.sqrt(TOP) * Math.cos((i * Math.PI) / 24), Math.sqrt(TOP / A[s.hill]) * Math.sin((i * Math.PI) / 24)]);
  const cap = REACH - (REACH - 2.5) * tilt;
  // Rings further up too: seen at a slant, the hill's outline is a little higher than its summit.
  const rings = tilt < 1 ? [0, 4, 8, 10, 11, 11.7] : [0];
  const box = boxOf(rings.flatMap((z) => foot.map(([x, y]) => [x * Math.sqrt(1 - z / TOP), Math.min(cap, Math.max(-cap, y * Math.sqrt(1 - z / TOP))), z] as const)), SCALE, camera);
  const area = { left: f.left, right: f.right, top: f.top + 30, bottom: f.bottom - panel - (panel ? 3 : 22) };
  const { u, at } = fit(box, { left: area.left + 26, right: area.right - 26, top: area.top + 6, bottom: area.bottom - 6 }, SCALE, camera);
  const on = ([x, y]: Point): Px => at(x, y, h(x, y));

  // ---------- the path, broken where the hill hides it ----------
  const [a, b] = s.path === "line" ? alongRange(s.hill, s.dir) : [0, 360];
  const N = 96;
  const places = Array.from({ length: N + 1 }, (_, i) => placeOf(s.path === "line" ? { ...s, along: a + ((b - a) * i) / N } : { ...s, turn: (360 * i) / N }));
  const seen = (p: Point) => map || towardCamera(gradientAt(s.hill, p), SCALE, camera);
  const runs: { shown: boolean; pts: Px[] }[] = [];
  places.forEach((p, i) => {
    if (i === 0) return;
    const shown = seen(p) && seen(places[i - 1]);
    if (runs.at(-1)?.shown !== shown) runs.push({ shown, pts: [on(places[i - 1])] });
    runs.at(-1)!.pts.push(on(p));
  });

  const p = placeOf(s);
  const P = on(p);
  const g = gradientAt(s.hill, p);
  const v = velocityOf(s);
  const move = ([x, y]: Px, k: number, [dx, dy]: Point): Px => [x + u * k * dx, y - u * k * dy];
  const [G, V] = [move(P, GRAD, g), move(P, VELOCITY, v)];
  const arrows = s.arrows && map;
  const step = s.step && map;
  const D: Px = move(P, STEP_ZOOM * STEP_MIN, [v[0], 0]);
  const E: Px = move(P, STEP_ZOOM * STEP_MIN, v);

  const toFrame = ([x, y]: Px): [number, number] => [(x - f.left) / f.width, (f.bottom - y) / f.height];
  const labels: PlaneLabel[] = [];
  const side = (from: Px, to: Px): PlaneLabel["attach"] => (Math.abs(to[0] - from[0]) > Math.abs(to[1] - from[1]) ? (to[0] > from[0] ? "e" : "w") : to[1] < from[1] ? "n" : "s");
  const label = (q: Px, text: string, color: PlaneLabel["color"], attach: PlaneLabel["attach"]) => labels.push({ at: toFrame(q), text, color, attach, gap: 9, size: 13, solid: true });
  if (step) {
    label([(P[0] + D[0]) / 2, P[1]], `dx = ${num(v[0] * STEP_MIN)}`, "basisI", v[1] > 0 ? "s" : "n");
    label([D[0], (D[1] + E[1]) / 2], `dy = ${num(v[1] * STEP_MIN)}`, "basisJ", v[0] > 0 ? "e" : "w");
  }
  if (arrows) {
    if (Math.hypot(g[0], g[1]) > 0) label(G, "∇h", "vector", side(P, G));
    // An arrow that leaves the map at the top gets its name beside the shaft, so it doesn't run into the caption.
    const top = area.top + 10;
    if (V[1] < top && P[1] > top) label([P[0] + ((V[0] - P[0]) * (P[1] - top)) / (P[1] - V[1]), top], "velocity", "input", V[0] < P[0] ? "w" : "e");
    else label(V, "velocity", "input", side(P, V));
  }
  if (!step) label(P, `${num(heightOf(s))} m`, "point", p[0] >= 0 ? "e" : "w");
  const segments: (readonly [Px, Px])[] = step ? [[P, D], [D, E], [P, E]] : arrows ? [[P, G], [P, V]] : [];

  // Heights beside the contour lines, on the side away from the path's start.
  const c = Math.cos(-1.05);
  const d = Math.sin(-1.05);
  const digits = tilt > 0.3 ? LINES.filter((z) => z > 0 && z < TOP).map((z) => ({ z, q: Math.sqrt((TOP - z) / (c * c + A[s.hill] * d * d)) })) : [];

  return (
    <>
      <defs>
        <clipPath id={clip}>
          <rect x={area.left} y={area.top} width={Math.max(0, area.right - area.left)} height={Math.max(0, area.bottom - area.top)} />
        </clipPath>
      </defs>
      <g pointerEvents="none">
        <g clipPath={`url(#${clip})`}>
          <Surface3D surface={surface} at={at} camera={camera} base={0} testId="cr-hill" />
          {digits.filter(({ z, q }) => Math.abs(at(q * c, q * d, z)[1] - (area.top + area.bottom) / 2) < (area.bottom - area.top) / 2 - 7).map(({ z, q }) => (
            <Txt key={z} x={at(q * c, q * d, z)[0]} y={at(q * c, q * d, z)[1]} size={10} opacity={tilt}>
              {z}
            </Txt>
          ))}
          {runs.map((r, i) => (
            <path key={i} d={path(r.pts)} style={r.shown ? stroke("input", 2.75) : { ...stroke("input", 1.5, "2 4"), strokeOpacity: 0.7 }} />
          ))}
        </g>
        <Compass at={at} camera={camera} z={0} clampX={[f.left + 10, f.right - 10]} reach={[[REACH * 1.05, 0], [0, foot[12][1] * 1.1], [-REACH * 1.05, 0], [0, -foot[12][1] * 1.1]]} />
        {map && <North x={f.right - 16} y={f.top + 40} />}
        {step && (
          <g data-testid="cr-step">
            <Arrow from={P} to={E} color="input" width={2.5} head={9} />
            <Arrow from={P} to={D} color="basisI" width={3.5} />
            <Arrow from={D} to={E} color="basisJ" width={3.5} />
          </g>
        )}
        {arrows && (
          <>
            <Arrow from={P} to={G} color="vector" testId="cr-gradient" />
            <Arrow from={P} to={V} color="input" testId="cr-velocity" />
          </>
        )}
        <circle cx={at(0, 0, TOP)[0]} cy={at(0, 0, TOP)[1]} r={2.5} style={{ fill: AXIS, stroke: PAPER, strokeWidth: 1 }} />
        <Dot at={P} opacity={seen(p) ? 1 : 0.45} testId="cr-point" />
        {map && !panel && (
          <g>
            <path d={`M${f.left + 14} ${f.bottom - 16}v6h${u.toFixed(1)}v-6`} style={{ fill: "none", stroke: AXIS, strokeWidth: 1.25 }} />
            <Txt x={f.left + 14 + u / 2} y={f.bottom - 20} size={10}>
              10 m
            </Txt>
          </g>
        )}
        {!panel && (
          <Txt x={(f.left + f.right) / 2} y={f.bottom - 11} size={11} testId="cr-foot">
            {step ? `the step is drawn ${STEP_ZOOM} times as long` : "one line every 2 m of height"}
          </Txt>
        )}
      </g>
      {f.height > 0 && <PlaneLabels items={labels} view={{ x: [0, 1], y: [(f.bottom - area.bottom) / f.height, 1 - 36 / f.height] }} points={[toFrame(P)]} segments={segments.map(([q, r]) => [toFrame(q), toFrame(r)] as const)} />}
      {isEnabled("spin") && !map && <TurnArea frame={{ left: f.left, top: f.top, width: f.width, height: Math.max(0, f.height - panel) }} camera={camera} onTurn={(cam) => update(cam)} label="Turn the hill with the arrow keys, or use the view buttons" />}
    </>
  );
}

function Picture(props: Props) {
  const f = usePixelFrame();
  const panel = props.state.graph ? Math.max(92, Math.min(170, f.height * 0.36)) : 0;
  return (
    <>
      <Hill {...props} f={f} panel={panel} />
      <Caption x={(f.left + f.right) / 2} y={f.top + 16} testId="cr-caption">
        {captionOf(props.state)}
      </Caption>
      {props.state.graph && <Graph state={props.state} f={f} panel={panel} />}
    </>
  );
}

function labelFor(s: ChainState): string {
  const p = placeOf(s);
  const where = s.path === "circle" ? `You walk ${s.way === 1 ? "counterclockwise" : "clockwise"} on a circle of radius ${num(s.r)} around the summit and are now at ${dirText(tidy(angleOf(s)))}` : `You walk straight on (direction: ${dirText(s.dir)}) through (2, 1) and are now ${num(Math.abs(s.along))} squares ${s.along < 0 ? "before" : "past"} it`;
  return `${HILL_NAME[s.hill]}, ${isMap(s) ? "as a contour map" : "in 3D"}. ${where}, at height ${num(heightAt(s.hill, p))} meters. You climb ${num(rateOf(s))} meters per minute`;
}

export function Visual(props: Props) {
  const tall = props.state.graph;
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={tall ? 1.05 : 0.76} minHeight={tall ? 340 : 270} maxHeight={tall ? 640 : 520} label={labelFor(props.state)} testId="cr-main">
      <Picture {...props} />
    </MafsFrame>
  );
}
