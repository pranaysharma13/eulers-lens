"use client";

import { MovablePoint } from "mafs";
import { useMemo } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, type PlaneLabel } from "@/components/PlaneLabels";
import { Arrow, AXIS, Caption, Compass, Dot, North, PAPER, TurnArea, Txt, boxOf, fit, isMap, path, stroke, type Px } from "@/components/surface/kit";
import { Surface3D } from "@/components/surface/Surface3D";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame, type PixelFrame } from "@/lib/hooks/usePixelFrame";
import { change, num, plus } from "@/lib/math/terms";
import { cssVar } from "@/lib/palette";
import { COARSE, FINE, multiples, outlines, sample, surfaceOf, type Point } from "@/lib/surface";
import { SURFACES, closer, estimateOf, gradientAt, heightAt, planeAt, planeText, pointText, sizeText, snapPoint, spacingOf, windowOf, type TangentControl, type TangentState } from "./math";

type Props = ConceptViewProps<TangentState, TangentControl>;

export function captionOf(s: TangentState): string {
  const { name, formula, unit } = SURFACES[s.surface];
  const e = estimateOf(s);
  if (s.view === "plan") {
    if (s.strips && s.corner && e.estimate !== null) return `Strips ${num(e.estimate)} m², corner ${num(e.error!)} m²`;
    if (s.strips && e.estimate !== null) return s.dy === 0 ? `Longer: ${num(e.parts![0])} m² more` : s.dx === 0 ? `Wider: ${num(e.parts![1])} m² more` : `Two strips: ${num(e.estimate)} m²`;
    return `A garden of ${sizeText(s.p)} m`;
  }
  if (s.plane && e.estimate !== null) return `Plane: ${planeText(s.surface, s.p)}`;
  if (s.plane && e.estimate === null) return "No tangent plane here";
  return s.surface === "garden" ? `Area as height: z = xy, in ${unit}` : `${name}: z = ${formula}`;
}

// ---------- the garden itself ----------

function Garden({ state, f }: { state: TangentState; f: PixelFrame }) {
  const { p, dx, dy, strips, corner } = state;
  const [w, h] = p;
  const [left, right, top, bottom] = [f.left + 52, f.right - 14, f.top + 50, f.bottom - 46];
  const [W, H] = [Math.max(w + 2, w + dx), Math.max(h + 1.6, h + dy)];
  const u = Math.min((right - left) / W, (bottom - top) / H);
  const x0 = (left + right) / 2 - (u * W) / 2;
  const y0 = (top + bottom) / 2 + (u * H) / 2;
  const X = (x: number) => x0 + u * x;
  const Y = (y: number) => y0 - u * y;
  const rect = (a: number, b: number, c: number, d: number) => ({ x: Math.min(X(a), X(b)), y: Math.min(Y(c), Y(d)), width: Math.abs(X(b) - X(a)), height: Math.abs(Y(d) - Y(c)) });
  const e = estimateOf(state);
  // A strip that is taken away lies inside the old garden: hatched lines instead of a filled strip.
  const look = (color: "basisI" | "basisJ", v: number) => (v > 0 ? { fill: cssVar(color), stroke: "none" } : { fill: cssVar(color), fillOpacity: 0.25, stroke: cssVar(color), strokeWidth: 1, strokeDasharray: "3 3" });
  // The corner is far too small to see at this scale, so a magnifier shows its shape.
  const small = Math.max(Math.abs(dx), Math.abs(dy)) * u < 22;
  const lens = corner && small && dx !== 0 && dy !== 0;
  const inside = w * u > 190 && h * u > 96;
  const R = 26;
  const L: Px = inside ? [X(w) - 46, Y(h / 2) + 2] : [Math.min(f.right - R - 8, X(w) + 92), Math.max(f.top + 34 + R, Y(h) - 24)];
  const k = 30 / Math.max(Math.abs(dx), Math.abs(dy), 1e-9);
  const C: Px = [X(w + dx / 2), Y(h + dy / 2)];
  const len = Math.hypot(L[0] - C[0], L[1] - C[1]);
  return (
    <>
      <g pointerEvents="none" data-testid="tp-plan">
        <rect {...rect(0, w, 0, h)} style={{ fill: `color-mix(in srgb, ${cssVar("curve")} 10%, ${PAPER})`, stroke: cssVar("curve"), strokeWidth: 1.75 }} />
        {strips && dx !== 0 && <rect {...rect(w, w + dx, 0, h)} style={look("basisI", dx)} data-testid="tp-strip-x" />}
        {strips && dy !== 0 && <rect {...rect(0, w, h, h + dy)} style={look("basisJ", dy)} data-testid="tp-strip-y" />}
        {corner && dx !== 0 && dy !== 0 && <rect {...rect(w, w + dx, h, h + dy)} style={{ fill: cssVar("highlight"), stroke: "var(--el-fg)", strokeWidth: 0.75 }} data-testid="tp-corner" />}
        {(dx !== 0 || dy !== 0) && <rect {...rect(0, w + dx, 0, h + dy)} style={{ fill: "none", stroke: AXIS, strokeWidth: 1.5, strokeDasharray: "5 4" }} data-testid="tp-new" />}
        <Txt x={X(w / 2)} y={y0 + 12}>{`${num(w)} m${strips && dx !== 0 ? ` ${plus(dx).trim()} m` : ""}`}</Txt>
        <Txt x={x0 - 8} y={Y(h / 2)} anchor="end">{`${num(h)} m`}</Txt>
        {strips && dy !== 0 && <Txt x={x0 - 8} y={Y(h + dy / 2) - (Math.abs(dy) * u < 20 ? 4 : 0)} anchor="end">{`${change(dy)} m`}</Txt>}
        <Txt x={X(inside && lens ? w * 0.26 : w / 2)} y={Y(h / 2)} size={15} color="point">
          {`${num(heightAt("garden", p))} m²`}
        </Txt>
        {strips && dy !== 0 && (
          <Txt x={X(w * 0.42)} y={Y(h + Math.max(0, dy)) - 11} size={13} color="basisJ" testId="tp-text-y">
            {`${num(w)} · ${num(dy)} = ${num(e.parts![1])} m²`}
          </Txt>
        )}
        {strips && dx !== 0 && (
          <Txt x={X(w + Math.min(0, dx)) - 6} y={Y(0) - 13} anchor="end" size={13} color="basisI" testId="tp-text-x">
            {`${num(h)} · ${num(dx)} = ${num(e.parts![0])} m²`}
          </Txt>
        )}
        {corner && !small && dx !== 0 && dy !== 0 && (
          <Txt x={X(w + Math.max(0, dx / 2))} y={Y(h + Math.max(0, dy)) - 11} size={13} color="point">
            {`${num(e.error!)} m²`}
          </Txt>
        )}
        {lens && (
          <g data-testid="tp-lens">
            <line x1={C[0]} y1={C[1]} x2={L[0] + ((C[0] - L[0]) * R) / len} y2={L[1] + ((C[1] - L[1]) * R) / len} style={{ stroke: AXIS, strokeWidth: 1.25 }} />
            <circle cx={L[0]} cy={L[1]} r={R} style={{ fill: PAPER, stroke: AXIS, strokeWidth: 1.5 }} />
            <rect x={L[0] - (Math.abs(dx) * k) / 2} y={L[1] - (Math.abs(dy) * k) / 2} width={Math.abs(dx) * k} height={Math.abs(dy) * k} style={{ fill: cssVar("highlight"), stroke: "var(--el-fg)", strokeWidth: 0.75 }} />
            <Txt x={L[0] - R - 6} y={L[1] - 8} anchor="end" size={12} color="point">
              {`${num(Math.abs(dx))} · ${num(Math.abs(dy))}`}
            </Txt>
            <Txt x={L[0] - R - 6} y={L[1] + 8} anchor="end" size={12} color="point">
              {`${num(Math.abs(e.error!))} m²`}
            </Txt>
          </g>
        )}
      </g>
      <Txt x={(f.left + f.right) / 2} y={f.bottom - 12} size={12} testId="tp-foot">
        {strips && corner ? `new area ${num(heightAt("garden", [w + dx, h + dy]))} m², ${num(Math.abs(e.exact))} m² ${e.exact < 0 ? "less" : "more"}` : "drawn to scale"}
      </Txt>
    </>
  );
}

// ---------- the landscape ----------

function Land({ state, update, isEnabled, f }: Props & { f: PixelFrame }) {
  const { surface: id, p, dx, dy, zoom, plane } = state;
  const info = SURFACES[id];
  const camera = { yaw: state.yaw, pitch: state.pitch };
  const map = isMap(state);
  // Without zooming, the window doesn't depend on the point.
  const [px, py] = zoom === 0 ? info.start : p;
  const { rect, surface, spacing } = useMemo(() => {
    const at = { surface: id, p: [px, py] as const, zoom };
    const s = SURFACES[id];
    const w = windowOf(at);
    const spacing = spacingOf(at);
    const [lo, hi] = [-200, 200];
    const near = heightAt(id, [px, py]);
    const span = spacing * 30;
    const lines = multiples(spacing, Math.max(lo, near - span, s.floor ?? lo), Math.min(hi, near + span));
    return { rect: w, spacing, surface: surfaceOf(s.f, w, { ...(Number.isInteger(zoom) ? FINE : COARSE), lines, floor: s.floor }) };
  }, [id, px, py, zoom]);

  // ---------- the picture's place in the frame ----------
  const span = surface.hi - surface.lo;
  const base = Math.max(info.floor ?? -Infinity, surface.lo - span * 0.12);
  const corners = [rect.x0, rect.x1].flatMap((x) => [rect.y0, rect.y1].map((y) => [x, y] as const));
  // The hill's box is its foot, not the empty corners around it.
  const ground: Point[] = id === "hill" && zoom === 0 ? Array.from({ length: 24 }, (_, i) => [Math.sqrt(12) * Math.cos((i * Math.PI) / 12), Math.sqrt(6) * Math.sin((i * Math.PI) / 12)] as const) : corners;
  const box = boxOf([...ground.map(([x, y]) => [x, y, base] as const), ...ground.map(([x, y]) => [x, y, Math.max(base, info.f(x, y))] as const), ...(id === "hill" && zoom === 0 ? [[0, 0, 12] as const] : [])], info.scale, camera);
  const into = { left: f.left + (map ? 30 : 16), right: f.right - 16, top: f.top + 36, bottom: f.bottom - (map ? 46 : 34) };
  const { u, at } = fit(box, into, info.scale, camera);
  const ground3 = (x: number, y: number): Px => at(x, y, info.f(x, y));

  // ---------- the plane ----------
  const flat = plane ? planeAt(id, p) : null;
  const r = info.patch / closer(zoom);
  const patch = { x0: Math.max(rect.x0, p[0] - r), x1: Math.min(rect.x1, p[0] + r), y0: Math.max(rect.y0, p[1] - r), y1: Math.min(rect.y1, p[1] + r) };
  const onPlane = (x: number, y: number): Px => at(x, y, flat!(x, y));
  const whole = flat && path([onPlane(patch.x0, patch.y0), onPlane(patch.x1, patch.y0), onPlane(patch.x1, patch.y1), onPlane(patch.x0, patch.y1)], true);
  // Where the plane lies above the surface it is in front of it; where it lies below, the surface hides it.
  const above = flat && outlines(sample((x, y) => flat(x, y) - info.f(x, y), patch, 24), -1e-9 * Math.max(1, span)).map((loop) => path(loop.map(([x, y]) => onPlane(x, y)), true)).join("");

  // ---------- the step ----------
  const P = ground3(p[0], p[1]);
  const q: Point = [p[0] + dx, p[1] + dy];
  const inView = q[0] >= rect.x0 && q[0] <= rect.x1 && q[1] >= rect.y0 && q[1] <= rect.y1 && info.f(q[0], q[1]) >= (info.floor ?? -Infinity);
  const Q = ground3(q[0], q[1]);
  const step = (dx !== 0 || dy !== 0) && inView && Math.hypot(Q[0] - P[0], Q[1] - P[1]) > 9;
  const lifted = flat && !map ? onPlane(q[0], q[1]) : null;

  const toFrame = ([x, y]: Px): [number, number] => [(x - f.left) / f.width, (f.bottom - y) / f.height];
  const toMap = ([a, b]: readonly [number, number]): Point => {
    const [x, y] = [f.left + a * f.width, f.bottom - b * f.height];
    return [p[0] + (x - P[0]) / u, p[1] - (y - P[1]) / u];
  };

  const labels: PlaneLabel[] = [];
  const label = (s: Px, text: string, color: PlaneLabel["color"], attach: PlaneLabel["attach"], more: Partial<PlaneLabel> = {}) => labels.push({ at: toFrame(s), text, color, attach, gap: 11, size: 13, solid: true, ...more });
  label(P, id === "garden" ? `${sizeText(p)}: ${num(heightAt(id, p))} m²` : `${pointText(p)}, ${num(heightAt(id, p))} m`, "point", id === "garden" && !map ? "w" : "nw");
  if (step && zoom > 0) label(Q, `${num(heightAt(id, q))} ${info.unit}`, "input", dx >= 0 ? "e" : "w", { optional: true });
  if (flat && !map && whole) label(onPlane(patch.x1, patch.y0), "tangent plane", "vector", "se", { gap: 6, optional: true });

  const grid = map && zoom === 0;
  const ticks = (a: number, b: number) => multiples(id === "garden" ? 2 : 1, a, b);
  const nw = corners[1];
  const draggable = map && zoom === 0 && isEnabled("p");
  const far = 1.12;
  const [mx, my] = [(rect.x0 + rect.x1) / 2, (rect.y0 + rect.y1) / 2];
  const [hx, hy] = id === "hill" && zoom === 0 ? [Math.sqrt(12), Math.sqrt(6)] : [(rect.x1 - rect.x0) / 2, (rect.y1 - rect.y0) / 2];
  const zoomed = zoom > 0 ? `${closer(zoom) < 10 ? closer(zoom).toFixed(1) : Math.round(closer(zoom))}× closer, ` : "";

  return (
    <>
      <g pointerEvents="none">
        <Surface3D surface={surface} at={at} camera={camera} base={base} testId="tp-land" />
        {grid && (
          <g>
            {ticks(rect.x0, rect.x1).filter((x) => at(x, 0, 0)[0] >= into.left - 1 && at(x, 0, 0)[0] <= into.right + 1).map((x) => (
              <Txt key={x} x={at(x, 0, 0)[0]} y={into.bottom + 11} size={11}>
                {num(x)}
              </Txt>
            ))}
            {ticks(rect.y0, rect.y1).filter((y) => at(0, y, 0)[1] >= into.top - 1 && at(0, y, 0)[1] <= into.bottom + 1).map((y) => (
              <Txt key={y} x={Math.max(f.left + 12, at(nw[0], 0, 0)[0] - 13)} y={at(0, y, 0)[1]} size={11}>
                {num(y)}
              </Txt>
            ))}
          </g>
        )}
        {map && <North x={f.right - 16} y={f.top + 44} />}
        <Compass at={at} camera={camera} z={base} clampX={[f.left + 10, f.right - 10]} reach={[[mx + hx * far, my], [mx, my + hy * far], [mx - hx * far, my], [mx, my - hy * far]]} />
        {whole && !map && <path d={whole} style={{ ...stroke("vector", 1.5, "3 4"), strokeOpacity: 0.7 }} />}
        {above && !map && <path d={above} style={{ fill: cssVar("vector"), fillOpacity: 0.3, stroke: cssVar("vector"), strokeWidth: 1.75, strokeLinejoin: "round" }} data-testid="tp-plane" />}
        {step && lifted && (
          <>
            <Arrow from={P} to={lifted} color="vector" width={2.5} head={8} />
            <path d={path([lifted, Q])} style={stroke("highlight", 3)} />
          </>
        )}
        {step && map && <Arrow from={P} to={Q} color="input" width={2.5} head={8} testId="tp-step" />}
        {step && !map && <Dot at={Q} color="input" r={4} />}
        {!draggable && <Dot at={P} testId="tp-point" />}
        <Txt x={(f.left + f.right) / 2} y={f.bottom - 12} size={11} testId="tp-foot">
          {`${zoomed}one line every ${num(spacing)} ${info.unit}`}
        </Txt>
      </g>
      {f.height > 0 && <PlaneLabels items={labels} view={{ x: [0, 1], y: [0.08, 1 - 28 / f.height] }} points={[toFrame(P), ...(step ? [toFrame(Q)] : [])]} segments={step ? [[toFrame(P), toFrame(Q)]] : []} />}
      {isEnabled("spin") && !map && <TurnArea frame={f} camera={camera} onTurn={(c) => update(c)} label="Turn the surface with the arrow keys, or use the view buttons" />}
      {draggable && <MovablePoint point={toFrame(P)} color={cssVar("point")} constrain={(m) => { const [x, y] = snapPoint(id, toMap(m)); return toFrame(ground3(x, y)); }} onMove={(m) => update({ p: snapPoint(id, toMap(m)) })} />}
    </>
  );
}

function Picture(props: Props) {
  const f = usePixelFrame();
  return (
    <>
      <Caption x={(f.left + f.right) / 2} y={f.top + 16} testId="tp-caption">
        {captionOf(props.state)}
      </Caption>
      {props.state.view === "plan" ? <Garden state={props.state} f={f} /> : <Land {...props} f={f} />}
    </>
  );
}

function labelFor(s: TangentState): string {
  const { name, formula, unit } = SURFACES[s.surface];
  const e = estimateOf(s);
  if (s.view === "plan") {
    const grown = `${num(s.p[0] + s.dx)} by ${num(s.p[1] + s.dy)} meters`;
    const parts = s.strips ? `. The strips are ${num(e.parts![0])} and ${num(e.parts![1])} square meters${s.corner ? `, the corner is ${num(e.error!)}` : ""}` : "";
    return `A garden of ${num(s.p[0])} by ${num(s.p[1])} meters, and its new outline of ${grown}${parts}`;
  }
  const view = isMap(s) ? `Contour map of the surface ${formula}` : `The surface ${formula} in 3D`;
  const where = `The point ${pointText(s.p)} is at height ${num(heightAt(s.surface, s.p))} ${unit === "m²" ? "square meters" : "meters"}`;
  const g = gradientAt(s.surface, s.p);
  return `${name}. ${view}${s.zoom > 0 ? `, ${Math.round(closer(s.zoom))} times closer` : ""}. ${where}. ${g ? `Its tangent plane is ${planeText(s.surface, s.p)}` : "There is no tangent plane here"}`;
}

export function Visual(props: Props) {
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.76} minHeight={270} maxHeight={520} label={labelFor(props.state)} testId="tp-main">
      <Picture {...props} />
    </MafsFrame>
  );
}
