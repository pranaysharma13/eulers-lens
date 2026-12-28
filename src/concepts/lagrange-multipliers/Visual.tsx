"use client";

import { useId, useMemo } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, type PlaneLabel } from "@/components/PlaneLabels";
import { Arrow, AXIS, Caption, Compass, Dot, North, PAPER, TurnArea, Txt, boxOf, fit, isMap, path, stroke, type Px } from "@/components/surface/kit";
import { Surface3D } from "@/components/surface/Surface3D";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame, type PixelFrame } from "@/lib/hooks/usePixelFrame";
import { num } from "@/lib/math/terms";
import { cssVar, type PaletteName } from "@/lib/palette";
import type { Vec3 } from "@/lib/project3d";
import { multiples, surfaceOf, towardCamera, type Point } from "@/lib/surface";
import { A, C0, HILLS, HILL_NAME, REACH, SCALE, SPOT, TOP, atOf, closestOf, feetOf, gradientAt, heightAt, heightOf, meetSteps, meets, placeOf, placeOn, pointText, spotHere, spotsOf, topOf, trailGradientAt, trailScale, trailText, windOf, type LagrangeControl, type LagrangeState } from "./math";

type Props = ConceptViewProps<LagrangeState, LagrangeControl>;
const LINES = multiples(2, 0, TOP);
/** ∇h is drawn at a quarter of its length. */
const GRAD = 1 / 4;

/** "λ = −4", "λ ≈ −0.3333" */
const lambdaText = (v: number) => (num(v).startsWith("≈") ? `λ ${num(v)}` : `λ = ${num(v)}`);

export function captionOf(s: LagrangeState): string {
  if (s.line === "level") {
    const n = meets(s, s.level);
    return `${num(s.level)} m line: ${n === 2 ? "crosses the trail twice" : n === 1 ? "only touches the trail" : "doesn’t reach the trail"}`;
  }
  if (!s.tell) return `Trail ${trailText(s)}`;
  if (s.ghost) return `Highest point of the trail: ${num(heightOf(s))} m`;
  if (s.arrows) {
    const here = spotHere(s);
    return here ? `The arrows line up: ${lambdaText(here.lambda)}` : "The arrows don’t line up";
  }
  return `Your height: ${num(heightOf(s))} m`;
}

// ---------- the graph of your height ----------

function Graph({ state: s, f, panel }: { state: LagrangeState; f: PixelFrame; panel: number }) {
  const straight = s.trail === "line";
  const [left, right, top, bottom] = [f.left + 38, f.right - 16, f.bottom - panel + 26, f.bottom - 21];
  const [a, b] = straight ? feetOf(s) : [0, 360];
  const X = (v: number) => left + ((right - left) * (v - a)) / (b - a);
  const Y = (h: number) => bottom - ((bottom - top) * h) / TOP;
  const now = atOf(s);
  const curve = path(Array.from({ length: 97 }, (_, i) => { const v = a + ((b - a) * i) / 96; return [X(v), Y(heightAt(s.hill, placeOn(s, v)))] as const; }));
  const heading: Point = [s.b, -s.a];
  /** No room for the direction beside the word "closest". */
  const crowded = (x: number) => s.closest && Math.abs(X(0) - x) < 56;
  return (
    <g pointerEvents="none" data-testid="lm-graph">
      <line x1={f.left} x2={f.right} y1={f.bottom - panel} y2={f.bottom - panel} style={{ stroke: AXIS, strokeWidth: 1, opacity: 0.35 }} />
      <Txt x={f.left + 12} y={f.bottom - panel + 12} anchor="start" size={11} color="output">
        height along the trail
      </Txt>
      {[0, 4, 8, 12].map((h) => (
        <g key={h}>
          <line x1={left} x2={right} y1={Y(h)} y2={Y(h)} style={{ stroke: AXIS, strokeWidth: 0.75, opacity: h === 0 ? 0.7 : 0.25 }} />
          <Txt x={left - 6} y={Y(h)} anchor="end" size={11}>
            {`${h} m`}
          </Txt>
        </g>
      ))}
      {straight ? (
        <>
          {!crowded(left) && (
            <Txt x={left} y={bottom + 12} anchor="start" size={11}>
              {windOf([-heading[0], -heading[1]])}
            </Txt>
          )}
          {!crowded(right) && (
            <Txt x={right} y={bottom + 12} anchor="end" size={11}>
              {windOf(heading)}
            </Txt>
          )}
        </>
      ) : (
        ["E", "N", "W", "S", "E"].map((t, i) => (
          <Txt key={i} x={X(i * 90)} y={bottom + 12} size={11}>
            {t}
          </Txt>
        ))
      )}
      <path d={curve} style={stroke("output", 3)} data-testid="lm-curve" />
      {straight && s.closest && (
        <g data-testid="lm-graph-closest">
          <line x1={X(0)} x2={X(0)} y1={Y(heightAt(s.hill, closestOf(s)))} y2={bottom} style={{ stroke: AXIS, strokeWidth: 1, strokeDasharray: "2 3" }} />
          <Dot at={[X(0), Y(heightAt(s.hill, closestOf(s)))]} r={4} color="curve" />
          <Txt x={X(0)} y={bottom + 12} size={11}>
            closest
          </Txt>
        </g>
      )}
      {!straight && s.spots && spotsOf(s).flatMap((q) => (q.at === 0 ? [0, 360] : [q.at]).map((v) => <Dot key={v} at={[X(v), Y(q.h)]} r={4} color="curve" />))}
      <Dot at={[X(now), Y(heightOf(s))]} r={5.5} testId="lm-graph-point" />
    </g>
  );
}

// ---------- the hill ----------

function Hill({ state: s, update, isEnabled, f, panel }: Props & { f: PixelFrame; panel: number }) {
  const clip = useId();
  const camera = { yaw: s.yaw, pitch: s.pitch };
  const map = isMap(s);
  const h = HILLS[s.hill];
  const straight = s.trail === "line";
  const surface = useMemo(() => surfaceOf(HILLS[s.hill], { x0: -REACH, x1: REACH, y0: -REACH, y1: REACH }, { lines: LINES, floor: 0 }), [s.hill]);

  // ---------- the picture's place in the frame ----------
  const tilt = Math.min(1, Math.max(0, (s.pitch - 60) / 30));
  const flat = Math.sqrt(1 / A[s.hill]);
  const ring = (z: number, n = 48): Point[] => Array.from({ length: n + 1 }, (_, i) => [Math.sqrt(TOP - z) * Math.cos((2 * i * Math.PI) / n), Math.sqrt(TOP - z) * flat * Math.sin((2 * i * Math.PI) / n)]);
  // Rings further up too: seen at a slant, the hill's outline is a little higher than its summit.
  const box = boxOf((tilt < 1 ? [0, 4, 8, 10, 11, 11.7] : [0]).flatMap((z) => ring(z).map(([x, y]) => [x, y, z] as const)), SCALE, camera);
  const area = { left: f.left, right: f.right, top: f.top + 30, bottom: f.bottom - panel - (panel ? 3 : 22) };
  const { u, at } = fit(box, { left: area.left + 26, right: area.right - 26, top: area.top + 6, bottom: area.bottom - 6 }, SCALE, camera);
  const on = ([x, y]: Point): Px => at(x, y, Math.max(0, h(x, y)));
  const lift = ([x, y]: Point): Vec3 => [x, y, Math.max(0, h(x, y))];

  // ---------- lines on the hill ----------
  const [a, b] = straight ? feetOf(s) : [0, 360];
  const trail = Array.from({ length: 97 }, (_, i) => lift(placeOn(s, a + ((b - a) * i) / 96)));
  const p = placeOf(s);
  const z = s.line === "level" ? s.level : s.line === "under" ? heightOf(s) : null;
  const curves: { id: string; pts: Vec3[]; color: PaletteName; width: number }[] = [];
  if (z !== null && z >= 0 && z < TOP) curves.push({ id: "line", pts: ring(z, 96).map(([x, y]): Vec3 => [x, y, z]), color: "output", width: 3 });
  curves.push({ id: "trail", pts: trail, color: "input", width: 3.25 });

  const P = on(p);
  const g = gradientAt(s.hill, p);
  const k = trailGradientAt(s, p);
  const seen = (q: Point) => map || towardCamera(gradientAt(s.hill, q), SCALE, camera);
  const move = ([x, y]: Px, by: number, [dx, dy]: Point): Px => [x + u * by * dx, y - u * by * dy];
  const arrows = s.arrows && map;
  // Two arrows that point the same way are drawn side by side.
  const [gl, kl] = [Math.hypot(...g), Math.hypot(...k)];
  const together = gl > 0 && g[0] * k[0] + g[1] * k[1] > 0.97 * gl * kl;
  const Q: Px = together ? [P[0] + (6 * k[1]) / kl, P[1] + (6 * k[0]) / kl] : P;
  const [G, K] = [move(P, GRAD, g), move(Q, trailScale(k).by, k)];

  // ---------- labels ----------
  const toFrame = ([x, y]: Px): [number, number] => [(x - f.left) / f.width, (f.bottom - y) / f.height];
  const labels: PlaneLabel[] = [];
  const label = (q: Px, text: string, color: PlaneLabel["color"], attach: PlaneLabel["attach"], more: Partial<PlaneLabel> = {}) => labels.push({ at: toFrame(q), text, color, attach, gap: 9, size: 13, solid: true, ...more });
  const side = (from: Px, to: Px): PlaneLabel["attach"] => (Math.abs(to[0] - from[0]) > Math.abs(to[1] - from[1]) ? (to[0] > from[0] ? "e" : "w") : to[1] < from[1] ? "n" : "s");
  const near = closestOf(s);
  const N = on(near);
  const spots = s.spots ? spotsOf(s) : [];
  if (arrows) {
    if (gl > 0) label(G, "∇h", "vector", side(P, G));
    label(K, "∇g", "input", side(Q, K));
  }
  for (const q of spots) label(on(q.p), `${num(q.h)} m`, "point", q.p[0] < 0 ? "w" : q.p[1] > 0 ? "ne" : q.p[1] < 0 ? "se" : "e");
  const ghostTop: Point = [2, 1];
  if (s.ghost && s.c !== C0) label(on(ghostTop), "6 m before", "curve", "w", { size: 12, optional: true });
  const apart = Math.hypot(P[0] - N[0], P[1] - N[1]) > 3;
  if (s.tell && !spots.some((q) => q.at === atOf(s)) && s.line !== "level") label(P, `${num(heightOf(s))} m`, "point", "e");
  if (straight && s.closest) label(N, apart || (s.tell && !spotHere(s)) ? "closest" : s.tell ? "also the closest" : "closest to the summit", "curve", s.tell ? "w" : "ne", { size: 12, optional: true });
  if (straight && !s.arrows && !s.ghost) label(at(...trail[84]), trailText(s), "input", "se", { optional: true });

  // Heights beside the contour lines, in the southwest, where the story's trail doesn't go.
  const [c, d] = [Math.cos(-2.1), Math.sin(-2.1)];
  const digits = tilt > 0.3 ? LINES.filter((v) => v > 0 && v < TOP).map((v) => ({ v, q: Math.sqrt((TOP - v) / (c * c + A[s.hill] * d * d)) })) : [];
  const S0 = at(0, 0, TOP);
  const crossings = s.line === "level" ? meetSteps(s, s.level).map((t) => on(placeOn(s, t))) : [];
  const old = s.ghost ? Array.from({ length: 65 }, (_, i) => on(placeOn({ ...s, c: C0 }, feetOf({ ...s, c: C0 })[0] + ((feetOf({ ...s, c: C0 })[1] - feetOf({ ...s, c: C0 })[0]) * i) / 64))) : [];

  return (
    <>
      <defs>
        <clipPath id={clip}>
          <rect x={area.left} y={area.top} width={Math.max(0, area.right - area.left)} height={Math.max(0, area.bottom - area.top)} />
        </clipPath>
      </defs>
      <g pointerEvents="none">
        <g clipPath={`url(#${clip})`}>
          <Surface3D surface={surface} at={at} camera={camera} curves={curves.map((q) => ({ id: q.id, pts: q.pts, style: { stroke: cssVar(q.color), strokeWidth: q.width } }))} testId="lm-hill" />
          {digits.map(({ v, q }) => (
            <Txt key={v} x={at(q * c, q * d, v)[0]} y={at(q * c, q * d, v)[1]} size={10} opacity={tilt}>
              {v}
            </Txt>
          ))}
          {old.length > 0 && <path d={path(old)} style={stroke("input", 1.75, "4 5")} data-testid="lm-ghost" />}
        </g>
        <Compass at={at} camera={camera} z={0} clampX={[f.left + 10, f.right - 10]} reach={[[REACH * 1.05, 0], [0, REACH * flat * 1.1], [-REACH * 1.05, 0], [0, -REACH * flat * 1.1]]} />
        {map && <North x={f.right - 16} y={f.top + 40} />}
        {straight && s.closest && map && <path d={path([S0, N])} style={{ stroke: AXIS, strokeWidth: 1.5, strokeDasharray: "3 4", fill: "none" }} data-testid="lm-shortest" />}
        <circle cx={S0[0]} cy={S0[1]} r={2.5} style={{ fill: AXIS, stroke: PAPER, strokeWidth: 1 }} />
        {straight && s.closest && <Dot at={N} r={4.5} color="curve" opacity={seen(near) ? 1 : 0.45} testId="lm-closest" />}
        {s.ghost && <Dot at={on(ghostTop)} r={4} color="curve" testId="lm-ghost-top" />}
        {arrows && (
          <>
            <Arrow from={P} to={G} color="vector" testId="lm-gradient" />
            <Arrow from={Q} to={K} color="input" testId="lm-trail-gradient" />
          </>
        )}
        {spots.map((q) => (
          <Dot key={q.at} at={on(q.p)} r={4.5} color="curve" testId="lm-spot" />
        ))}
        {crossings.map((q, i) => (
          <Dot key={i} at={q} r={5} testId="lm-crossing" />
        ))}
        {s.line !== "level" && <Dot at={P} opacity={seen(p) ? 1 : 0.45} testId="lm-point" />}
        {!panel && (
          <Txt x={(f.left + f.right) / 2} y={f.bottom - 11} size={11} testId="lm-foot">
            {arrows ? "arrows are drawn shorter than they are" : "one line every 2 m of height"}
          </Txt>
        )}
      </g>
      {f.height > 0 && <PlaneLabels items={labels} view={{ x: [0, 1], y: [(f.bottom - area.bottom) / f.height, 1 - 32 / f.height] }} points={[P, ...(straight && s.closest ? [N] : []), S0, ...(map ? [] : [at(REACH * 1.05, 0, 0), at(0, REACH * flat * 1.1, 0)])].map(toFrame)} segments={[...(arrows ? [[P, G], [Q, K]] : []), ...(map ? [[at(...trail[0]), at(...trail[96])]] : [])].filter(() => straight || arrows).map(([q, r]) => [toFrame(q as Px), toFrame(r as Px)] as const)} />}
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
      <Caption x={(f.left + f.right) / 2} y={f.top + 16} testId="lm-caption">
        {captionOf(props.state)}
      </Caption>
      {props.state.graph && <Graph state={props.state} f={f} panel={panel} />}
    </>
  );
}

function labelFor(s: LagrangeState): string {
  const trail = s.trail === "line" ? `the straight trail ${trailText(s)}` : `a round trail of radius ${num(s.r)} around (1, 0)`;
  const start = `${HILL_NAME[s.hill]}, ${isMap(s) ? "as a contour map" : "in 3D"}, with ${trail}.`;
  if (s.line === "level") return `${start} ${captionOf(s)}`;
  const you = `You are at ${pointText(placeOf(s))}`;
  if (!s.tell) return `${start} ${you}. The trail comes closest to the summit at ${pointText(closestOf(s))}`;
  const here = spotHere(s);
  const top = topOf(s);
  return `${start} ${you}, at height ${num(heightOf(s))} meters${here ? `: ${SPOT[here.kind]}. The arrows line up there, ${lambdaText(here.lambda)}` : ". The arrows of hill and trail don’t line up there"}. The highest point of the trail is at ${pointText(top.p)}, ${num(top.h)} meters`;
}

export function Visual(props: Props) {
  const tall = props.state.graph;
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={tall ? 1.05 : 0.76} minHeight={tall ? 340 : 270} maxHeight={tall ? 640 : 520} label={labelFor(props.state)} testId="lm-main">
      <Picture {...props} />
    </MafsFrame>
  );
}
