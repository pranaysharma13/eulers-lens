"use client";

import { useId } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, type PlaneLabel } from "@/components/PlaneLabels";
import { Axes, DragDot, FieldArrows, areaBox, planeIn, routeMarks, routePath, type Plane } from "@/components/field/kit";
import { Arrow, AXIS, Caption, Dot, North, PAPER, Txt, path, stroke, type Px } from "@/components/surface/kit";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { piFull, piText, placeAt, snapTo, upTo, type Point } from "@/lib/field";
import { usePixelFrame, type PixelFrame } from "@/lib/hooks/usePixelFrame";
import { change, num, tidy } from "@/lib/math/terms";
import { cssVar } from "@/lib/palette";
import { project } from "@/lib/project3d";
import { FIELDS, FIELD_NAME, GOAL, REACH, ROUTE_SAID, SCALE, START, graphOf, heightAt, hereOf, lengthText, pointText, routeOf, totalWork, unitOf, workSoFar, type FieldsControl, type FieldsState, type RouteId } from "./math";

type Props = ConceptViewProps<FieldsState, FieldsControl>;

const HALVES: readonly RouteId[] = ["ccw", "straight", "cw"];
const HALF_LABEL: Partial<Record<RouteId, string>> = { ccw: "north", straight: "middle", cw: "south" };
/** Where leaves are put into the water: distance from the middle and angle. */
const LEAVES: readonly (readonly [number, number])[] = [[0.5, 200], [1, 20], [1, 140], [1.5, 80], [1.5, 250], [2, 170], [2, 330], [2.5, 0], [2.6, 205]];

export function captionOf(s: FieldsState): string {
  const unit = unitOf(s.field);
  if (s.leaves) return `After ${num(s.laps * 2 * Math.PI)} s: ${num(s.laps * 360)}° of a lap`;
  if (!s.tell) return s.others === "detour" ? "A long detour: more work?" : "Two boats, one whirlpool";
  if (s.stairs) return s.field === "hill" ? `Height gained so far: ${num(workSoFar(s))} m` : `Work so far: ${num(workSoFar(s))} ${unit}`;
  if (s.push && !s.graph) return `Push along the route: ${num(hereOf(s).along)} N`;
  if (s.s < 1) return s.field === "hill" ? `Height gained so far: ${num(workSoFar(s))} m` : `Work so far: ${num(workSoFar(s))} ${unit}`;
  const total = `${piFull(totalWork(s))} ${unit}`;
  if (s.others === "halves") return `${{ ccw: "North half", cw: "South half", straight: "Through the middle", corner: "Bent route", lap: "One lap" }[s.route]}: ${total}`;
  return s.field === "hill" ? `Height gained: ${total}` : `Total work: ${total}`;
}

/** A round number for the top of the graph. */
const roof = (v: number) => [0.5, 1, 2, 3, 4, 6, 8, 10, 12, 16, 20, 24, 30].find((n) => v <= n + 1e-9) ?? Math.ceil(v);

function Graph({ state: s, f, panel }: { state: FieldsState; f: PixelFrame; panel: number }) {
  const parts = graphOf(s);
  const values = parts.flatMap((p) => p.map((q) => q.v));
  const [hi, lo] = [Math.max(0, ...values), Math.min(0, ...values)];
  const [up, down] = [hi > 0 ? roof(hi) : lo < 0 ? 0 : 1, lo < 0 ? roof(-lo) : 0];
  const [left, right, top, bottom] = [f.left + 44, f.right - 18, f.bottom - panel + 27, f.bottom - 20];
  const X = (k: number) => left + (right - left) * k;
  const Y = (v: number) => bottom - ((bottom - top) * (v + down)) / (up + down);
  const now = hereOf(s).along;
  const unit = s.field === "hill" ? "climb along the route, m per square" : "push along the route, in N";
  const areas = parts
    .map((part) => {
      const pts = part.filter((q) => q.k <= s.s + 1e-12);
      if (pts.length === 0) return "";
      const last = pts[pts.length - 1];
      const next = part[pts.length];
      const end = next && s.s > last.k ? [...pts, { k: s.s, v: last.v + ((next.v - last.v) * (s.s - last.k)) / (next.k - last.k) }] : pts;
      return path([[X(end[0].k), Y(0)], ...end.map((q): Px => [X(q.k), Y(q.v)]), [X(end[end.length - 1].k), Y(0)]], true);
    })
    .join("");
  return (
    <g pointerEvents="none" data-testid="vf-graph">
      <line x1={f.left} x2={f.right} y1={f.bottom - panel} y2={f.bottom - panel} style={{ stroke: AXIS, strokeWidth: 1, opacity: 0.35 }} />
      <Txt x={f.left + 12} y={f.bottom - panel + 12} anchor="start" size={11}>
        {unit}
      </Txt>
      {[...new Set([up, 0, -down])].map((v) => (
        <g key={v}>
          <line x1={left} x2={right} y1={Y(v)} y2={Y(v)} style={{ stroke: AXIS, strokeWidth: v === 0 ? 1.25 : 0.75, opacity: v === 0 ? 0.8 : 0.3 }} />
          <Txt x={left - 6} y={Y(v)} anchor="end" size={11}>
            {num(v)}
          </Txt>
        </g>
      ))}
      <path d={areas} style={{ fill: cssVar("area"), fillOpacity: 0.28, stroke: "none" }} data-testid="vf-work" />
      {parts.map((part, i) => (
        <path key={i} d={path(part.map((q): Px => [X(q.k), Y(q.v)]))} style={stroke("vector", 2.5)} />
      ))}
      <Dot at={[X(s.s), Y(now)]} r={5} color="input" />
      <Txt x={left} y={f.bottom - 9} anchor="start" size={11}>
        0
      </Txt>
      <Txt x={right} y={f.bottom - 9} anchor="end" size={11}>
        {`${lengthText(s)} ${s.field === "hill" ? "squares" : "m"}`}
      </Txt>
    </g>
  );
}

/** The work so far as a height above the lap. */
function Stairs({ state: s, f }: { state: FieldsState; f: PixelFrame }) {
  const camera = { yaw: -28, pitch: 26 };
  const area = { left: f.left + 20, right: f.right - 20, top: f.top + 34, bottom: f.bottom - 26 };
  const water = s.field !== "hill";
  // Heights from −4 to 2π fit for both fields, so switching changes neither the scale nor the lap's place.
  const h = area.bottom - area.top;
  const r = Math.min((area.right - area.left) * 0.3, h * 0.46);
  const z = (h - 2 * r * Math.sin((26 * Math.PI) / 180) - 14) / (2 * Math.PI);
  const base = area.bottom - r * Math.sin((26 * Math.PI) / 180) - 6 - (water ? 0 : 4 * z);
  const cx = (area.left + area.right) / 2;
  const n = 96;
  const start = Math.atan2(s.from[1], s.from[0]);
  const at = (k: number, v: number): Px => {
    const t = start + 2 * Math.PI * k;
    const [X, Y] = project([Math.cos(t), 0, -Math.sin(t)], camera);
    return [cx + r * X, base + r * Y - z * v];
  };
  const work = (k: number) => workSoFar({ ...s, s: k });
  const ks = Array.from({ length: n + 1 }, (_, i) => i / n);
  const done = [...ks.filter((k) => k < s.s), s.s];
  const end = at(s.s, work(s.s));
  const O = at(0, 0);
  const left = end[0] < cx;
  return (
    <g pointerEvents="none" data-testid="vf-stairs">
      <path d={path(ks.map((k) => at(k, 0)), true)} style={stroke("input", 2)} />
      <path d={ks.filter((k, i) => i % 6 === 0 && k <= s.s).map((k) => path([at(k, 0), at(k, work(k))])).join("")} style={{ ...stroke("area", 1.5), strokeOpacity: 0.45 }} />
      <path d={path(done.map((k) => at(k, work(k))))} style={stroke("area", 3.25)} data-testid="vf-stair-curve" />
      <Dot at={O} color="input" r={5} />
      <Dot at={end} color="area" r={5.5} testId="vf-stair-end" />
      <Txt x={O[0] + (water ? 10 : 14)} y={O[1] + (water ? 9 : 13)} anchor="start">
        start
      </Txt>
      {s.s >= 1 && water && (
        <Txt x={end[0] + 10} y={end[1]} anchor="start" size={14} color="area">
          {`${piText(totalWork(s))} J`}
        </Txt>
      )}
      {s.s > 0 && s.s < 1 && (
        <Txt x={end[0] + (left ? -10 : 10)} y={end[1] - 9} anchor={left ? "end" : "start"} size={13} color="area">
          {`${change(work(s.s))} ${unitOf(s.field)}`}
        </Txt>
      )}
      <Txt x={cx} y={f.bottom - 11} size={11}>
        {water ? "blue: the lap. Above it: the work so far" : "blue: the lap. The curve: height gained so far"}
      </Txt>
    </g>
  );
}

function Boat({ at: [x, y], dir }: { at: Px; dir: Point }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((-Math.atan2(dir[1], dir[0]) * 180) / Math.PI).toFixed(1)})`} data-testid="vf-boat">
      <path d="M-10 -5L3 -5Q9 -3.5 13 0Q9 3.5 3 5L-10 5Z" style={{ fill: PAPER, stroke: cssVar("point"), strokeWidth: 2, strokeLinejoin: "round" }} />
    </g>
  );
}

function Sea({ state: s, update, isEnabled, f, panel }: Props & { f: PixelFrame; panel: number }) {
  const clip = useId();
  const hill = s.field === "hill";
  const plane: Plane = planeIn(f, { left: f.left + 8, right: f.right - 8, top: f.top + 30, bottom: f.bottom - panel - (panel ? 4 : 22) }, hill ? [3.65, 2.6] : REACH);
  const { at } = plane;
  const route = routeOf(s);
  const done = upTo(route, s.s);
  const { p, dir, push, along } = hereOf(s);
  const lap = s.route === "lap";
  const alone = s.leaves;
  // Twice the triangle is the work only in the whirlpool.
  const wedges = s.wedges && s.route === "corner" && s.field === "whirl";
  const others = s.others === "halves" ? HALVES.filter((r) => r !== s.route) : [];
  const ring = (h: number) => path(Array.from({ length: 73 }, (_, i) => { const t = (i * Math.PI) / 36; return at([Math.sqrt(12 - h) * Math.cos(t), Math.sqrt((12 - h) / 2) * Math.sin(t)]); }), true);

  // ---------- the push where you are ----------
  const strong = hill ? 0.1 : 0.55;
  const P = at(p);
  const tip = at([p[0] + push[0] * strong, p[1] + push[1] * strong]);
  const shade = at([p[0] + along * dir[0] * strong, p[1] + along * dir[1] * strong]);
  const showPush = s.push && !alone && s.s < 1;
  // Where the two arrows would lie on each other, the part along the route is drawn beside the push.
  const beside = Math.hypot(tip[0] - shade[0], tip[1] - shade[1]) < 4 ? 5 : 0;
  const off = ([x, y]: Px): Px => [x + beside * dir[1], y + beside * dir[0]];

  // ---------- labels ----------
  const labels: PlaneLabel[] = [];
  const segments: (readonly [[number, number], [number, number]])[] = [];
  const label = (q: Px, text: string, color: PlaneLabel["color"], attach: PlaneLabel["attach"], more: Partial<PlaneLabel> = {}) => labels.push({ at: plane.toFrame(q), text, color, attach, gap: 10, size: 13, solid: true, ...more });
  if (!alone) {
    const name = (q: Point, text: string) => (hill ? `${text}, ${num(heightAt(q))} m` : text);
    const away = ([x, y]: Point, other: Point): PlaneLabel["attach"] => (Math.abs(x - other[0]) >= Math.abs(y - other[1]) ? (x > other[0] ? "e" : "w") : y > other[1] ? "ne" : "se");
    if (s.others === "halves" && s.tell)
      for (const r of HALVES) {
        const mid = placeAt(routeOf({ ...s, route: r }), 0.5).p;
        if (r === s.route && s.s < 1) continue;
        label(at(mid), `${HALF_LABEL[r]}: ${piText(totalWork({ ...s, route: r }))} J`, "area", r === "cw" ? "s" : "n");
      }
    if (wedges && s.tell) label(at(s.corner), `${piText(totalWork(s))} J`, "area", s.corner[1] < 0 ? "s" : "n", { size: 14, gap: 12 });
    if (s.others === "detour") {
      label(at([0, 1]), "2 J", "area", "n", { size: 14, gap: 12 });
      label(at([2.5, 1]), "?", "area", "n", { size: 15, gap: 12 });
    }
    label(at(s.from), lap ? "start and goal" : name(s.from, "start"), "point", away(s.from, lap ? [0, 0] : s.to), { size: 12, optional: s.others === "halves" });
    if (!lap) label(at(s.to), name(s.to, "goal"), "point", away(s.to, s.from), { size: 12, optional: s.others === "halves" });
    if (showPush && !panel && Math.abs(along) > 1e-9) {
      label(tip, "push", "vector", push[1] < 0 ? "s" : "n");
      if (!beside) label(shade, "along the route", "area", dir[1] > 0.5 ? "s" : "n", { optional: true });
    }
    for (const q of route) if (q.kind === "leg") segments.push([plane.placeToFrame(q.a), plane.placeToFrame(q.b)]);
  }

  const canMove = isEnabled("all") && !s.leaves;
  const grid = (q: Point) => snapTo(q, 0.5, [2.5, hill ? 2 : 1.5]);
  const faint = { ...stroke("input", 2), strokeOpacity: 0.5 };

  return (
    <>
      <defs>
        <clipPath id={clip}>
          <rect {...areaBox(plane.area)} />
        </clipPath>
      </defs>
      <g pointerEvents="none">
        <g clipPath={`url(#${clip})`}>
          <Axes plane={plane} />
          {hill && <path d={[0, 2, 4, 6, 8, 10].map(ring).join("")} style={{ ...stroke("curve", 1.25), strokeOpacity: 0.75 }} data-testid="vf-contours" />}
          <FieldArrows field={FIELDS[s.field]} plane={plane} step={0.5} scale={SCALE[s.field]} opacity={alone ? 0.75 : 0.45} skip={hill ? ([x, y]) => x * x + 2 * y * y >= 12 : undefined} />
          {wedges && <path d={path([at([0, 0]), at(s.from), at(s.corner)], true) + path([at([0, 0]), at(s.corner), at(s.to)], true)} style={{ fill: cssVar("area"), fillOpacity: 0.16, stroke: cssVar("area"), strokeWidth: 1, strokeOpacity: 0.5 }} data-testid="vf-wedges" />}
          {!alone && (
            <>
              {others.map((r) => (
                <path key={r} d={routePath(routeOf({ ...s, route: r }), plane) + routeMarks(routeOf({ ...s, route: r }), plane, [0.28])} style={faint} data-other={r} />
              ))}
              {s.others === "detour" && <path d={path([at(START), at([2.5, 1]), at(GOAL)])} style={stroke("input", 2.25, "7 6")} data-testid="vf-detour" />}
              <path d={routePath(route, plane)} style={{ ...stroke("input", 2, "4 6"), strokeOpacity: s.s < 1 ? 0.8 : 0 }} />
              <path d={routePath(done, plane)} style={stroke("input", 3.25)} data-testid="vf-route" />
              <path d={routeMarks(done, plane, [lap ? 0.3 : 0.5])} style={stroke("input", 2.5)} />
            </>
          )}
          {s.leaves &&
            LEAVES.map(([r, a], i) => {
              const t = (a * Math.PI) / 180 + 2 * Math.PI * s.laps;
              const trail = Math.min(s.laps * 2 * Math.PI, 0.6);
              const arc = Array.from({ length: 9 }, (_, j) => at([r * Math.cos(t - (trail * j) / 8), r * Math.sin(t - (trail * j) / 8)]));
              return (
                <g key={i}>
                  {trail > 0 && <path d={path(arc)} style={{ ...stroke("input", 2), strokeOpacity: 0.5 }} />}
                  <Dot at={arc[0]} color="input" r={4.5} testId="vf-leaf" />
                </g>
              );
            })}
        </g>
        {showPush && (
          <>
            {!beside && Math.hypot(tip[0] - shade[0], tip[1] - shade[1]) > 1 && <path d={path([tip, shade])} style={{ stroke: AXIS, strokeWidth: 1.25, strokeDasharray: "3 3", fill: "none" }} />}
            {Math.abs(along) > 1e-9 && <Arrow from={off(P)} to={off(shade)} color="area" width={4} testId="vf-along" />}
            <Arrow from={P} to={tip} color="vector" width={2.75} testId="vf-push" />
          </>
        )}
        {!alone && s.s < 1 && <Boat at={P} dir={dir} />}
        <North x={f.right - 16} y={f.top + 38} />
        {!panel && (
          <Txt x={(f.left + f.right) / 2} y={f.bottom - 11} size={11}>
            {hill ? "uphill arrows, one contour line every 2 m" : "longer arrow: faster water, stronger push"}
          </Txt>
        )}
      </g>
      {f.height > 0 && (
        <PlaneLabels
          items={labels}
          view={{ x: [0, 1], y: [(f.bottom - plane.area.bottom) / f.height, 1 - 30 / f.height] }}
          points={[s.from, ...(lap ? [] : [s.to]), ...(s.route === "corner" ? [s.corner] : [])].map(plane.placeToFrame)}
          segments={segments}
        />
      )}
      {!alone && (
        <>
          {!lap && <DragDot p={s.to} plane={plane} active={canMove} snap={grid} onMove={(q) => update({ to: q })} />}
          <DragDot p={s.from} plane={plane} active={canMove} snap={grid} onMove={(q) => update({ from: q })} />
          {s.route === "corner" && <DragDot p={s.corner} plane={plane} active={canMove || isEnabled("corner")} snap={grid} onMove={(q) => update({ corner: q })} color="input" />}
        </>
      )}
    </>
  );
}

function Picture(props: Props) {
  const f = usePixelFrame();
  const { state } = props;
  const panel = state.graph && !state.stairs ? Math.max(84, Math.min(170, f.height * 0.34)) : 0;
  return (
    <>
      {state.stairs ? <Stairs state={state} f={f} /> : <Sea {...props} f={f} panel={panel} />}
      <Caption x={(f.left + f.right) / 2} y={f.top + 16} testId="vf-caption">
        {captionOf(state)}
      </Caption>
      {panel > 0 && <Graph state={state} f={f} panel={panel} />}
    </>
  );
}

function labelFor(s: FieldsState): string {
  const base = `${FIELD_NAME[s.field]}, drawn as arrows`;
  if (s.leaves) return `${base}, with leaves that drift in circles. ${captionOf(s)}`;
  const ends = s.route === "lap" ? `from ${pointText(s.from)} back to the same place` : `from ${pointText(s.from)} to ${pointText(s.to)}${s.route === "corner" ? ` through ${pointText(s.corner)}` : ""}`;
  const way = `${base}. Route: ${ROUTE_SAID[s.route].toLowerCase()}, ${ends}`;
  if (!s.tell) return way;
  const part = s.s >= 1 ? "" : ` You are ${num(tidy(s.s * 100))}% along, at ${pointText(hereOf(s).p)}. So far: ${num(workSoFar(s))} ${unitOf(s.field)}.`;
  return `${way}.${part} Total for the whole route: ${piFull(totalWork(s))} ${unitOf(s.field)}`;
}

export function Visual(props: Props) {
  const tall = props.state.graph && !props.state.stairs;
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={tall ? 1.05 : 0.76} minHeight={tall ? 340 : 270} maxHeight={tall ? 640 : 520} label={labelFor(props.state)} testId="vf-main">
      <Picture {...props} />
    </MafsFrame>
  );
}
