"use client";

import { MovablePoint } from "mafs";
import { useId, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, type PlaneLabel } from "@/components/PlaneLabels";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame } from "@/lib/hooks/usePixelFrame";
import { cssVar, type PaletteName } from "@/lib/palette";
import { bounds, edge, faces, layers, ring, see, visible, type Knife } from "./hill";
import {
  A,
  DIR_STEP,
  HILL_NAME,
  PITCH_MAX,
  TOP,
  atSummit,
  cutFormula,
  dirText,
  gradientOf,
  height,
  isMap,
  lengthOf,
  num,
  pathAt,
  pathFormula,
  plainText,
  pointText,
  rad,
  slopeToward,
  slopeValue,
  snapPoint,
  steepestDir,
  type GradientControl,
  type GradientState,
  type Point,
} from "./math";

type Props = ConceptViewProps<GradientState, GradientControl>;
type Px = readonly [number, number];

const AXIS = "var(--mafs-origin-color)";
const GROUND = "var(--el-surface)";
/** The gradient arrow is drawn at a quarter of its length, so it fits the map. */
const ARROW_SCALE = 1 / 4;
/** Length of the direction arrow on the screen, in pixels. */
const DIAL = 44;

const path = (pts: readonly Px[], close = false) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("") + (close ? "Z" : "");
const stroke = (color: PaletteName, width: number, dash?: string) => ({ fill: "none", stroke: cssVar(color), strokeWidth: width, strokeLinejoin: "round" as const, strokeLinecap: "round" as const, strokeDasharray: dash });

/** The hillside between a layer and the next one, from its left end to its right end on the screen. */
function slope(lower: readonly Px[], upper: readonly Px[] | undefined): string {
  if (!upper) return "";
  const ends = (pts: readonly Px[]) => [pts.reduce((m, q) => (q[0] < m[0] ? q : m)), pts.reduce((m, q) => (q[0] > m[0] ? q : m))];
  const [[l0, r0], [l1, r1]] = [ends(lower), ends(upper)];
  return path([l0, l1, r1, r0], true);
}

function Txt({ x, y, color, anchor = "middle", size = 12, opacity, children }: { x: number; y: number; color?: PaletteName; anchor?: "start" | "middle" | "end"; size?: number; opacity?: number; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={size} textAnchor={anchor} dominantBaseline="central" className="mafs-shadow" opacity={opacity} style={{ fill: color ? cssVar(color) : AXIS }}>
      {children}
    </text>
  );
}

function Arrow({ from, to, color, width = 3.5, head = 11, testId }: { from: Px; to: Px; color: PaletteName; width?: number; head?: number; testId?: string }) {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (len < 1) return null;
  const [ux, uy] = [(to[0] - from[0]) / len, (to[1] - from[1]) / len];
  const h = Math.min(head, len * 0.7);
  const b: Px = [to[0] - ux * h, to[1] - uy * h];
  return (
    <g data-testid={testId}>
      <path d={path([from, b])} style={stroke(color, width)} />
      <path d={path([to, [b[0] - uy * h * 0.5, b[1] + ux * h * 0.5], [b[0] + uy * h * 0.5, b[1] - ux * h * 0.5]], true)} style={{ fill: cssVar(color), stroke: "none" }} />
    </g>
  );
}

export function captionOf(s: GradientState): string {
  const name = HILL_NAME[s.hill];
  if (s.cut !== "none") {
    if (s.sliced < 1) return `${name}, cut open`;
    return s.cut === "x" ? `Along y = ${num(s.p[1])}: h = ${cutFormula(s.hill, "x", s.p)}` : `Along x = ${num(s.p[0])}: h = ${cutFormula(s.hill, "y", s.p)}`;
  }
  if (s.turn && isMap(s)) return `Toward ${/[a-z]/.test(dirText(s.dir)) ? "the " : ""}${dirText(s.dir)}: slope ${plainText(slopeValue(s.hill, s.p, s.dir))}`;
  if (s.path) return s.walked === 1 && pathFormula(s.hill, s.p) ? `The steepest path up: ${pathFormula(s.hill, s.p)}` : "Always the steepest way up";
  if (!isMap(s)) return `${name}, ${TOP} m high`;
  if (atSummit(s.p)) return "At the summit the gradient is 0";
  if (s.gradient) return `Gradient ${pointText(gradientOf(s.hill, s.p))}, length ${plainText(lengthOf(s.hill, s.p))}`;
  return `You are at ${pointText(s.p)}, ${num(height(s.hill, s.p))} m up`;
}

function Picture({ state, update, isEnabled }: Props) {
  const { hill, p, cut, sliced, turn, dir, straight, zoom } = state;
  const a = A[hill];
  const camera = { yaw: state.yaw, pitch: state.pitch };
  const f = usePixelFrame();
  const id = useId();
  const map = isMap(state);
  const wave = turn && map;
  const drag = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);
  /** 0 in 3D, 1 on the map: the grid and its numbers fade in as the hill tilts. */
  const flat = Math.max(0, (state.pitch - 60) / 30) * (state.yaw === 0 || state.pitch < 90 ? 1 : 0);

  // ---------- the picture's place in the frame ----------
  const panel = wave ? Math.max(92, Math.min(170, f.height * 0.36)) : 0;
  const [left, right, top, bottom] = [f.left + 28, f.right - 14, f.top + 32, f.bottom - panel - (wave ? 6 : 32)];
  const box = bounds(a, camera);
  const [near, u0] = [{ x0: -0.75, x1: 3.45, y0: -2.05, y1: 0.75 }, Math.min((right - left) / (box.x1 - box.x0), (bottom - top) / (box.y1 - box.y0))];
  const u1 = Math.min((right - left) / (near.x1 - near.x0), (bottom - top) / (near.y1 - near.y0));
  const mix = (v0: number, v1: number) => v0 + (v1 - v0) * zoom;
  const u = mix(u0, u1);
  const [mx, my] = [mix((box.x0 + box.x1) / 2, (near.x0 + near.x1) / 2), mix((box.y0 + box.y1) / 2, (near.y0 + near.y1) / 2)];
  const [cx, cy] = [(left + right) / 2, (top + bottom) / 2];
  const at = (q: Point, h: number): Px => {
    const [x, y] = see(camera, q, h);
    return [cx + u * (x - mx), cy + u * (y - my)];
  };
  const onHill = (q: Point): Px => at(q, height(hill, q));
  // Mafs works in the frame's own units (0 to 1). On the map the height doesn't change a point's place.
  const toFrame = ([x, y]: Px): [number, number] => [(x - f.left) / f.width, (f.bottom - y) / f.height];
  const toPx = ([x, y]: Point): Px => [f.left + x * f.width, f.bottom - y * f.height];
  const toMap = (q: Point): Point => {
    const [x, y] = toPx(q);
    return [(x - cx) / u + mx, -((y - cy) / u + my)];
  };

  // ---------- the hill, whole or cut open ----------
  const color: PaletteName = cut === "x" ? "basisI" : "basisJ";
  const knife: Knife | null =
    cut === "none" ? null : cut === "x" ? { axis: "y", at: -Math.sqrt(TOP / a) + sliced * (p[1] + Math.sqrt(TOP / a)) } : { axis: "x", at: Math.sqrt(TOP) + sliced * (p[0] - Math.sqrt(TOP)) };
  const open = knife !== null && faces(knife, camera);
  const cutEdge = knife ? edge(a, knife).map(([x, y, h]) => at([x, y], h)) : [];
  const face = knife && cutEdge.length > 0 && (
    <path d={path(cutEdge, true)} style={{ fill: `color-mix(in srgb, ${cssVar(color)} 20%, var(--el-surface))`, stroke: cssVar(color), strokeWidth: 2.75, strokeLinejoin: "round" }} data-testid="gr-face" />
  );
  const P = onHill(p);
  const seen = knife ? open && sliced === 1 : map || visible(a, p, camera);
  const [gx, gy] = gradientOf(hill, p);

  const rings = layers(a, knife).map((l) => ({ ...l, pts: l.pts.map((q) => at(q, l.h)) }));
  // Seen almost from the side, the layers are thin lines, so the ground between them has to be filled in.
  const low = state.pitch < 25;

  // ---------- lines on the surface ----------
  const onSurface = (pts: readonly Point[]) => {
    // One run of points per stretch, so the dashes don't start over at every piece.
    const [solid, hidden]: [Px[][], Px[][]] = [[], []];
    let was: boolean | null = null;
    for (let i = 0; i + 1 < pts.length; i++) {
      const front = map || visible(a, pts[i], camera);
      const runs = front ? solid : hidden;
      if (front !== was) runs.push([onHill(pts[i])]);
      runs[runs.length - 1].push(onHill(pts[i + 1]));
      was = front;
    }
    return { solid: solid.map((run) => path(run)).join(""), hidden: hidden.map((run) => path(run)).join("") };
  };
  const PIECES = 48;
  const walkedPath = state.path ? onSurface(Array.from({ length: PIECES + 1 }, (_, i) => pathAt(hill, p, (state.walked * i) / PIECES))) : null;
  const now = pathAt(hill, p, state.walked);
  const line = straight ? onSurface(Array.from({ length: PIECES + 1 }, (_, i) => [p[0] * (1 - i / PIECES), p[1] * (1 - i / PIECES)] as const)) : null;

  // ---------- labels ----------
  const labels: PlaneLabel[] = [];
  const segments: [Px, Px][] = [];
  const points: Px[] = [P];
  const label = (q: Px, text: string, c: PaletteName, attach: PlaneLabel["attach"], more: Partial<PlaneLabel> = {}) => labels.push({ at: toFrame(q), text, color: c, attach, gap: 11, size: 13, solid: map, ...more });
  const tip: Px = [P[0] + u * gx * ARROW_SCALE, P[1] - u * gy * ARROW_SCALE];
  const dialTip: Px = [P[0] + DIAL * Math.cos(rad(dir)), P[1] - DIAL * Math.sin(rad(dir))];
  const showGradient = state.gradient && map && !wave;
  if (cut !== "none") {
    if (sliced === 1 && open) label(P, `slope ${num(cut === "x" ? gx : gy)}`, color, "ne", { gap: 14, size: 14 });
  } else {
    if (showGradient && !atSummit(p)) {
      segments.push([P, tip]);
      if (state.parts) {
        if (gx !== 0) label([(P[0] + tip[0]) / 2, P[1]], `∂h/∂x = ${num(gx)}`, "basisI", gy < 0 ? "n" : "s", { gap: 6 });
        if (gy !== 0) label([tip[0], (P[1] + tip[1]) / 2], `∂h/∂y = ${num(gy)}`, "basisJ", gx < 0 ? "w" : "e", { gap: 6 });
      }
      label(tip, "∇h", "vector", gx < 0 ? "sw" : "se", { gap: 8, size: 15 });
    }
    if (state.square && map && !atSummit(p)) {
      const n = Math.hypot(gx, gy);
      const t = 1.15;
      const ends = [1, -1].map((k) => [P[0] + ((k * t * gy) / n) * u, P[1] + ((k * t * gx) / n) * u] as const);
      segments.push([ends[0], ends[1]]);
      label(ends[0][0] > ends[1][0] ? ends[0] : ends[1], "slope 0", "input", "e", { gap: 6 });
    }
    if (state.path && state.walked === 1 && !state.gradient && map && pathFormula(hill, p)) label(onHill(pathAt(hill, p, 0.42)), pathFormula(hill, p), "vector", "se", { gap: 9, size: 15 });
    if (!wave) label(P, `${pointText(p)}, ${num(height(hill, p))} m`, "point", p[0] < 0 ? "nw" : "ne", { optional: true });
    if (straight && map && !wave) label(onHill([p[0] / 2, p[1] / 2]), "straight", "curve", "n", { gap: 8, optional: true });
    if (!atSummit(p) && !(state.path && !map)) label(at([0, 0], TOP), map && !wave ? "summit" : `summit, ${TOP} m`, "curve", map ? "s" : "n", { gap: 9, size: 12, optional: true });
  }

  // ---------- the curve of all slopes ----------
  const reach = zoom > 0.5 ? 6.6 : 9.4;
  const g = { l: f.left + 40, r: f.right - 20, t: bottom + 14, b: f.bottom - 26 };
  const GX = (d: number) => g.l + (d / 360) * (g.r - g.l);
  const GY = (v: number) => (g.t + g.b) / 2 - (v / reach) * ((g.b - g.t) / 2);
  const best = steepestDir(hill, p);

  // ---------- turning the hill ----------
  const live = isEnabled("spin") && !map;
  const down = (e: PointerEvent<SVGRectElement>) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, yaw: state.yaw, pitch: state.pitch };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<SVGRectElement>) => {
    const d = drag.current;
    if (!d) return;
    // A finger turns the picture sideways only: moving it up or down scrolls the page.
    update({ yaw: d.yaw + (e.clientX - d.x) * 0.4, pitch: e.pointerType === "touch" ? d.pitch : Math.min(PITCH_MAX, d.pitch + (e.clientY - d.y) * 0.4) });
  };
  const stop = () => {
    drag.current = null;
  };
  const key = (e: KeyboardEvent<SVGRectElement>) => {
    const by = ({ ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] } as Record<string, Point>)[e.key];
    if (!by || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    update((s) => ({ ...s, yaw: s.yaw + by[0], pitch: Math.min(PITCH_MAX, s.pitch + by[1]) }));
  };

  // The unit grid, clipped to the map.
  const [gridX, gridY] = [[-3, -2, -1, 0, 1, 2, 3], hill === "oval" ? [-2, -1, 0, 1, 2] : [-3, -2, -1, 0, 1, 2, 3]];
  const inX = (x: number) => x >= left - 1 && x <= right + 1;
  const inY = (y: number) => y >= top - 1 && y <= bottom + 1;
  const thin = 1 - 0.55 * Math.min(1, flat);

  return (
    <>
      <text x={(f.left + f.right) / 2} y={f.top + 16} fontSize={14} fontWeight={600} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-fg)" }} data-testid="gr-caption">
        {captionOf(state)}
      </text>
      <defs>
        <clipPath id={id}>
          <rect x={left - 12} y={top - 2} width={right - left + 24} height={Math.max(0, bottom - top + 4)} />
        </clipPath>
      </defs>
      <g pointerEvents="none">
        <g clipPath={zoom > 0 ? `url(#${id})` : undefined} data-testid="gr-hill" data-yaw={state.yaw.toFixed(2)} data-pitch={state.pitch.toFixed(2)}>
          {knife && <path d={path(ring(a, 0).map((q) => at(q, 0)), true)} style={{ fill: "none", stroke: AXIS, strokeWidth: 1.25, strokeDasharray: "3 4" }} />}
          {!open && face}
          {rings.map(({ h, line: contour, pts }, i) => {
            const fill = `color-mix(in srgb, ${cssVar("curve")} ${((20 - (h / TOP) * 13) * thin).toFixed(1)}%, ${GROUND})`;
            return (
              <g key={h}>
                <path d={path(pts, true)} style={{ fill, stroke: contour ? cssVar("curve") : "none", strokeWidth: contour ? 1.4 : 0, strokeLinejoin: "round" }} data-contour={contour ? h : undefined} />
                {low && <path d={slope(pts, rings[i + 1]?.pts)} style={{ fill, stroke: fill, strokeWidth: 0.75 }} />}
              </g>
            );
          })}
          {open && face}
          {flat > 0 && !knife && (
            <g opacity={flat * 0.5}>
              {gridX.map((x) => (
                <line key={`x${x}`} x1={at([x, 0], 0)[0]} x2={at([x, 0], 0)[0]} y1={top - 2} y2={bottom + 2} style={{ stroke: "var(--el-border)", strokeWidth: x === 0 ? 1.75 : 1 }} />
              ))}
              {gridY.map((y) => (
                <line key={`y${y}`} y1={at([0, y], 0)[1]} y2={at([0, y], 0)[1]} x1={left - 12} x2={right + 12} style={{ stroke: "var(--el-border)", strokeWidth: y === 0 ? 1.75 : 1 }} />
              ))}
            </g>
          )}
          {map && !wave && [0, 4, 8].map((h) => <Txt key={h} x={at([0, 0], 0)[0]} y={at([0, -Math.sqrt((TOP - h) / a)], h)[1]} size={11}>{`${h} m`}</Txt>)}
          {line && <path d={line.hidden} style={{ ...stroke("curve", 2, "2 5"), strokeOpacity: 0.5 }} />}
          {line && <path d={line.solid} style={stroke("curve", 2, "6 5")} data-testid="gr-straight" />}
          {walkedPath && <path d={walkedPath.hidden} style={{ ...stroke("vector", 3, "2 6"), strokeOpacity: 0.6 }} />}
          {walkedPath && <path d={walkedPath.solid} style={stroke("vector", 4)} data-testid="gr-path" />}
          <circle cx={at([0, 0], TOP)[0]} cy={at([0, 0], TOP)[1]} r={knife ? 0 : 3.5} style={{ fill: cssVar("curve"), stroke: GROUND, strokeWidth: 1 }} />
        </g>
        {!map &&
          flat < 1 &&
          (
            [
              ["E", [Math.sqrt(TOP) + 0.3, 0]],
              ["N", [0, Math.sqrt(TOP / a) + 0.35]],
              ["W", [-Math.sqrt(TOP) - 0.3, 0]],
              ["S", [0, -Math.sqrt(TOP / a) - 0.35]],
            ] as const
          ).map(([t, q]) => {
            // Hidden behind the hill, or lined up with it: leave the letter out.
            const [x, y] = at(q, 0);
            const away = project2(camera, q);
            return away < -0.25 && state.pitch < 45 ? null : (
              <Txt key={t} x={Math.min(f.right - 8, Math.max(f.left + 10, x))} y={y + (state.pitch < 12 ? 10 : 0)} size={11} opacity={1 - Math.min(1, flat)}>
                {t}
              </Txt>
            );
          })}
        {flat > 0 && !wave && (
          <g opacity={flat}>
            {gridX.filter((x) => inX(at([x, 0], 0)[0])).map((x) => (
              <Txt key={x} x={at([x, 0], 0)[0]} y={bottom + 10} size={11}>
                {num(x)}
              </Txt>
            ))}
            {gridY.filter((y) => inY(at([0, y], 0)[1])).map((y) => (
              <Txt key={y} x={left - 15} y={at([0, y], 0)[1]} size={11}>
                {num(y)}
              </Txt>
            ))}
            <path d={`M${f.right - 16} ${top + 20}v-15m-4 5l4 -5l4 5`} style={{ fill: "none", stroke: AXIS, strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" }} />
            <Txt x={f.right - 16} y={top + 28} size={11}>
              N
            </Txt>
          </g>
        )}
        {!wave && (
          <Txt x={(f.left + f.right) / 2} y={f.bottom - 10} size={11}>
            {showGradient && !atSummit(p) ? "arrows drawn at a quarter of their length" : flat > 0.5 ? "one square is 10 m wide, one line every 2 m" : "heights drawn 3 times too tall, one line every 2 m"}
          </Txt>
        )}

        {/* ---------- at the point ---------- */}
        {cut !== "none" && sliced === 1 && open && (
          <path
            d={path([-1.1, 1.1].map((d) => (cut === "x" ? at([p[0] + d, p[1]], height(hill, p) + d * gx) : at([p[0], p[1] + d], height(hill, p) + d * gy))))}
            style={stroke("curve", 2.25, "6 5")}
            data-testid="gr-tangent"
          />
        )}
        {showGradient && !atSummit(p) && (
          <>
            {state.parts && gx !== 0 && <Arrow from={P} to={[tip[0], P[1]]} color="basisI" width={3} />}
            {state.parts && gy !== 0 && <Arrow from={[tip[0], P[1]]} to={tip} color="basisJ" width={3} />}
            <Arrow from={P} to={tip} color="vector" testId="gr-arrow" />
          </>
        )}
        {state.square && map && !atSummit(p) && <Square P={P} g={[gx, gy]} u={u} />}
        {state.path && state.walked > 0 && (map || visible(a, now, camera)) && <circle cx={onHill(now)[0]} cy={onHill(now)[1]} r={5} style={{ fill: cssVar("vector"), stroke: GROUND, strokeWidth: 1.5 }} />}
        {wave && (
          <>
            <circle cx={P[0]} cy={P[1]} r={DIAL} style={{ fill: "none", stroke: AXIS, strokeWidth: 1.25, strokeDasharray: "2 5" }} />
            <Arrow from={P} to={dialTip} color="input" testId="gr-dir" />
          </>
        )}
        {!(map && isEnabled("p")) && (seen || !knife) && (
          <circle cx={P[0]} cy={P[1]} r={6} style={{ fill: cssVar("point"), stroke: GROUND, strokeWidth: 1.5, opacity: seen ? 1 : 0.4 }} data-testid="gr-point" />
        )}

        {/* ---------- the curve of all slopes ---------- */}
        {wave && (
          <g data-testid="gr-wave">
            <line x1={g.l} x2={g.r} y1={GY(0)} y2={GY(0)} style={{ stroke: AXIS, strokeWidth: 1.25 }} />
            <Txt x={g.l - 6} y={GY(0)} anchor="end" size={11}>
              0
            </Txt>
            <Txt x={f.left + 10} y={g.t + 2} anchor="start" size={11}>
              up
            </Txt>
            <Txt x={f.left + 10} y={g.b - 2} anchor="start" size={11}>
              down
            </Txt>
            {["E", "N", "W", "S", "E"].map((t, i) => (
              <Txt key={i} x={GX(90 * i)} y={f.bottom - 11} size={11}>
                {t}
              </Txt>
            ))}
            <path d={path(Array.from({ length: 121 }, (_, i) => [GX(3 * i), GY(slopeToward(hill, p, 3 * i))] as const))} style={stroke("vector", 2.75)} />
            <line x1={GX(dir)} x2={GX(dir)} y1={GY(0)} y2={GY(slopeToward(hill, p, dir))} style={stroke("input", 2)} />
            {best !== null && <circle cx={GX(best)} cy={GY(slopeToward(hill, p, best))} r={4} style={{ fill: cssVar("vector"), stroke: GROUND, strokeWidth: 1 }} />}
            <circle cx={GX(dir)} cy={GY(slopeToward(hill, p, dir))} r={5.5} style={{ fill: cssVar("input"), stroke: GROUND, strokeWidth: 1.5 }} />
          </g>
        )}
      </g>
      {f.height > 0 && <PlaneLabels items={labels} view={{ x: [0, 1], y: [panel / (f.height || 1), 1 - 28 / f.height] }} points={points.map(toFrame)} segments={segments.map(([q, r]) => [toFrame(q), toFrame(r)] as const)} />}
      {live && (
        <rect
          x={f.left}
          y={f.top}
          width={f.width}
          height={f.height}
          fill="transparent"
          stroke="none"
          tabIndex={0}
          role="application"
          aria-label="Turn the hill with the arrow keys, or use the view buttons"
          style={{ cursor: "grab" }}
          className="focus-visible:-outline-offset-4"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={stop}
          onPointerCancel={stop}
          onKeyDown={key}
          data-testid="turn-area"
        />
      )}
      {wave && isEnabled("turn") && (
        <MovablePoint
          point={toFrame(dialTip)}
          color={cssVar("input")}
          constrain={(q) => {
            const [x, y] = toPx(q);
            const d = (Math.round((Math.atan2(P[1] - y, x - P[0]) * 180) / Math.PI / DIR_STEP) * DIR_STEP + 360) % 360;
            return toFrame([P[0] + DIAL * Math.cos(rad(d)), P[1] - DIAL * Math.sin(rad(d))]);
          }}
          onMove={(q) => {
            const [x, y] = toPx(q);
            update({ dir: (Math.round((Math.atan2(P[1] - y, x - P[0]) * 180) / Math.PI / DIR_STEP) * DIR_STEP + 360) % 360 });
          }}
        />
      )}
      {map && isEnabled("p") && <MovablePoint point={toFrame(P)} color={cssVar("point")} constrain={(q) => toFrame(onHill(snapPoint(hill, toMap(q))))} onMove={(q) => update({ p: snapPoint(hill, toMap(q)) })} />}
    </>
  );
}

/** How far a point on the ground lies toward the camera. */
const project2 = (c: { yaw: number; pitch: number }, q: Point) => see({ yaw: c.yaw, pitch: 0 }, q, 0)[2] / Math.hypot(q[0], q[1]);

/** The line with slope 0 through P, and the right angle it makes with the gradient. */
function Square({ P, g, u }: { P: Px; g: Point; u: number }) {
  const n = Math.hypot(g[0], g[1]);
  // Screen directions: along the gradient, and along the contour line.
  const [ax, ay] = [g[0] / n, -g[1] / n];
  const [bx, by] = [-ay, ax];
  const t = 1.15 * u;
  const k = 10;
  return (
    <g data-testid="gr-square">
      <path d={path([[P[0] - bx * t, P[1] - by * t], [P[0] + bx * t, P[1] + by * t]])} style={stroke("input", 3)} />
      <path d={path([[P[0] + bx * k, P[1] + by * k], [P[0] + (bx + ax) * k, P[1] + (by + ay) * k], [P[0] + ax * k, P[1] + ay * k]])} style={{ fill: "none", stroke: "var(--el-fg)", strokeWidth: 1.5 }} />
    </g>
  );
}

function labelFor(s: GradientState): string {
  const name = HILL_NAME[s.hill];
  const you = `The point is at ${pointText(s.p)}, ${num(height(s.hill, s.p))} meters up`;
  if (s.cut !== "none") {
    const [gx, gy] = gradientOf(s.hill, s.p);
    return s.sliced < 1 ? `${name}, being cut open` : `${name}, cut open. ${captionOf(s)}. ${you}, where the cut edge has slope ${num(s.cut === "x" ? gx : gy)}`;
  }
  const view = isMap(s) ? `Contour map of ${s.hill === "oval" ? "an oval" : "a round"} hill` : `${name}, seen from the side`;
  if (s.path && s.walked < 1) return `${view}. The steepest path has reached ${pointText(pathAt(s.hill, s.p, s.walked))}`;
  return `${view}. ${you}. ${captionOf(s)}`;
}

export function Visual(props: Props) {
  const { state } = props;
  // In Explore the map stays whole when the curve of slopes joins it, so the picture grows. In the story it zooms in instead.
  const tall = state.turn && isMap(state) && state.zoom === 0;
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={tall ? 1.05 : 0.76} minHeight={tall ? 340 : 270} maxHeight={tall ? 640 : 520} label={labelFor(state)} testId="gr-main">
      <Picture {...props} />
    </MafsFrame>
  );
}
