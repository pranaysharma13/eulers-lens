"use client";

import { MovablePoint } from "mafs";
import { useMemo } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, type PlaneLabel } from "@/components/PlaneLabels";
import { Arrow, AXIS, Caption, Compass, Dot, North, TurnArea, Txt, boxOf, fit, isMap, path, stroke, type Px } from "@/components/surface/kit";
import { PlanePatch } from "@/components/surface/PlanePatch";
import { Surface3D } from "@/components/surface/Surface3D";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame, type PixelFrame } from "@/lib/hooks/usePixelFrame";
import { num } from "@/lib/math/terms";
import { cssVar } from "@/lib/palette";
import type { Vec3 } from "@/lib/project3d";
import { COARSE, FINE, multiples, niceStep, surfaceOf, type Point, type Rect } from "@/lib/surface";
import { KIND, PASS, PASS_HEIGHT, SHAPES, VALLEY_HEIGHT, bendOf, dirText, floorDir, formulaText, gradientAt, groundOf, heightAt, kindAt, pointText, secondAt, shoreOf, snapPoint, testText, toward, unit, type CriticalControl, type CriticalState } from "./math";

type Props = ConceptViewProps<CriticalState, CriticalControl>;

export function captionOf(s: CriticalState): string {
  const kind = kindAt(s, s.p);
  if (s.hide) return "Up to the east, west, north and south";
  if (s.lake) return s.water >= PASS_HEIGHT ? "The lake runs over the pass" : s.water <= VALLEY_HEIGHT ? "The valley is dry" : `Lake up to ${num(s.water)} m, ${num(s.water - VALLEY_HEIGHT)} m deep`;
  if (kind === "slope") return `Gradient ${pointText(gradientAt(s, s.p))}: ${KIND.slope}`;
  if (s.cut === "one") {
    const v = bendOf(secondAt(s, s.p), s.dir);
    return `${toward(s.dir, true)} it ${v > 0 ? "bends up" : v < 0 ? "bends down" : "doesn’t bend"}`;
  }
  if (s.test) return `${testText(secondAt(s, s.p))}: ${KIND[kind]}`;
  if (s.plane) return `Gradient (0, 0): a flat spot`;
  return `${formulaText(s)}: ${KIND[kind]}`;
}

/** The part of a line through p in direction dir that lies over the rectangle: from −far to far along it. */
function span(p: Point, dir: number, r: Rect): readonly [number, number] {
  const [c, d] = unit(dir);
  const reach = (v: number, u: number, lo: number, hi: number): [number, number] => (Math.abs(u) < 1e-12 ? [-Infinity, Infinity] : u > 0 ? [(lo - v) / u, (hi - v) / u] : [(hi - v) / u, (lo - v) / u]);
  const [a, b] = [reach(p[0], c, r.x0, r.x1), reach(p[1], d, r.y0, r.y1)];
  return [Math.max(a[0], b[0]), Math.min(a[1], b[1])];
}

// ---------- the bend in every direction ----------

function Bend({ state: s, f, panel }: { state: CriticalState; f: PixelFrame; panel: number }) {
  const second = secondAt(s, s.p);
  const [left, right, top, bottom] = [f.left + 42, f.right - 16, f.bottom - panel + 26, f.bottom - 20];
  const mid = (second.xx + second.yy) / 2;
  const size = Math.hypot((second.xx - second.yy) / 2, second.xy);
  const reach = Math.max(1, mid + size, size - mid);
  const [lo, hi] = [Math.min(-0.35 * reach, mid - size), Math.max(0.35 * reach, mid + size)];
  const X = (d: number) => left + ((right - left) * d) / 360;
  const Y = (v: number) => bottom - ((bottom - top) * (v - lo)) / (hi - lo);
  const wave = Array.from({ length: 121 }, (_, i): Px => [X(i * 3), Y(mid + ((second.xx - second.yy) / 2) * Math.cos((i * 6 * Math.PI) / 180) + second.xy * Math.sin((i * 6 * Math.PI) / 180))]);
  const zero = Y(0);
  const now: Px = [X(s.dir), Y(bendOf(second, s.dir))];
  return (
    <g pointerEvents="none" data-testid="cp-bend">
      <line x1={f.left} x2={f.right} y1={f.bottom - panel} y2={f.bottom - panel} style={{ stroke: AXIS, strokeWidth: 1, opacity: 0.35 }} />
      <Txt x={f.left + 12} y={f.bottom - panel + 12} anchor="start" size={11} color="input">
        {`bend ${toward(s.dir)}: ${num(bendOf(second, s.dir))}`}
      </Txt>
      {/* Where the ground bends down. */}
      <path d={path([[left, zero], ...wave.map(([x, y]): Px => [x, Math.max(zero, y)]), [right, zero]], true)} style={{ fill: cssVar("input"), fillOpacity: 0.28, stroke: "none" }} data-testid="cp-down" />
      <line x1={left} x2={right} y1={zero} y2={zero} style={{ stroke: AXIS, strokeWidth: 1 }} />
      <Txt x={left - 6} y={zero} anchor="end" size={11}>
        0
      </Txt>
      <Txt x={left - 6} y={Math.max(top, zero - 14)} anchor="end" size={11}>
        up
      </Txt>
      <Txt x={left - 6} y={Math.min(bottom, zero + 13)} anchor="end" size={11}>
        down
      </Txt>
      <path d={path(wave)} style={stroke("input", 2.5)} />
      <line x1={now[0]} x2={now[0]} y1={zero} y2={now[1]} style={{ stroke: AXIS, strokeWidth: 1, strokeDasharray: "2 3" }} />
      <Dot at={now} r={5} testId="cp-bend-point" />
      {["E", "N", "W", "S", "E"].map((t, i) => (
        <Txt key={i} x={X(i * 90)} y={f.bottom - 9} size={11}>
          {t}
        </Txt>
      ))}
    </g>
  );
}

// ---------- the ground ----------

function Ground({ state: s, update, isEnabled, f, panel }: Props & { f: PixelFrame; panel: number }) {
  const { shape, a, b, c, p } = s;
  const { rect } = SHAPES[shape];
  const camera = { yaw: s.yaw, pitch: s.pitch };
  const map = isMap(s);
  const g = useMemo(() => groundOf({ shape, a, b, c }), [shape, a, b, c]);
  const { surface, spacing } = useMemo(() => {
    const whole = [a, b, c].every(Number.isInteger);
    // The first pass only finds the lowest and the highest place.
    const { lo, hi } = surfaceOf(g, rect, { n: 16, count: 1 });
    const spacing = niceStep(Math.max(1, (hi - lo) / 7));
    return { spacing, surface: surfaceOf(g, rect, { ...(whole ? { n: SHAPES[shape].cells, count: FINE.count } : COARSE), lines: multiples(spacing, lo, hi) }) };
  }, [g, rect, shape, a, b, c]);

  // ---------- the cuts ----------
  const cutAt = (dir: number): Vec3[] => {
    const [u, v] = unit(dir);
    const [from, to] = span(p, dir, rect);
    return Array.from({ length: 65 }, (_, i) => {
      const t = from + ((to - from) * i) / 64;
      return [p[0] + t * u, p[1] + t * v, g(p[0] + t * u, p[1] + t * v)] as const;
    });
  };
  const cuts: { id: string; pts: Vec3[]; color: "basisI" | "basisJ" | "input" | "curve"; width: number }[] = [];
  const floor = s.hide ? null : floorDir(s);
  if (floor !== null) cuts.push({ id: "floor", pts: cutAt(floor), color: "curve", width: 4 });
  if (s.cut === "axes") cuts.push({ id: "x", pts: cutAt(0), color: "basisI", width: 3.5 }, { id: "y", pts: cutAt(90), color: "basisJ", width: 3.5 });
  if (s.cut === "one") cuts.push({ id: "dir", pts: cutAt(s.dir), color: "input", width: 3.5 });

  // ---------- the picture's place in the frame ----------
  const heights = s.hide ? cuts.flatMap((k) => k.pts.map((q) => q[2])) : [surface.lo, surface.hi];
  const [lo, hi] = [Math.min(...heights), Math.max(...heights)];
  // Heights are drawn to fit: at most about two thirds as tall as the ground is wide.
  const scale = ((rect.x1 - rect.x0) * (s.hide ? 0.4 : 0.66)) / Math.max(hi - lo, 4);
  const base = lo - (hi - lo) * 0.1 - 0.1;
  const corners = [rect.x0, rect.x1].flatMap((x) => [rect.y0, rect.y1].map((y) => [x, y] as const));
  // Enough places to know the outline of the ground from any side.
  const all = Array.from({ length: 169 }, (_, i): Vec3 => {
    const [x, y] = [rect.x0 + ((rect.x1 - rect.x0) * (i % 13)) / 12, rect.y0 + ((rect.y1 - rect.y0) * Math.floor(i / 13)) / 12];
    return [x, y, g(x, y)];
  });
  const box = boxOf([...corners.map(([x, y]) => [x, y, base] as const), ...(s.hide ? cuts.flatMap((k) => k.pts) : all)], scale, camera);
  const area = { top: f.top + 32, bottom: f.bottom - panel - (panel ? 6 : map ? 24 : 26) };
  const { u, at } = fit(box, { left: f.left + 22, right: f.right - 22, top: area.top, bottom: area.bottom }, scale, camera);
  const on = ([x, y]: Point): Px => at(x, y, g(x, y));
  const P = on(p);

  // ---------- water ----------
  const shore = s.lake ? shoreOf(s.water) : [];
  const over: Px[] = Array.from({ length: 13 }, (_, i) => on([-1 - i * 0.065, 0]));

  // ---------- the tangent plane ----------
  const [gx, gy] = gradientAt(s, p);
  const h0 = heightAt(s, p);
  const patch = { x0: Math.max(rect.x0, p[0] - 0.8), x1: Math.min(rect.x1, p[0] + 0.8), y0: Math.max(rect.y0, p[1] - 0.8), y1: Math.min(rect.y1, p[1] + 0.8) };

  const toFrame = ([x, y]: Px): [number, number] => [(x - f.left) / f.width, (f.bottom - y) / f.height];
  const toMap = ([x, y]: readonly [number, number]): Point => [p[0] + (f.left + x * f.width - P[0]) / u, p[1] - (f.bottom - y * f.height - P[1]) / u];

  const labels: PlaneLabel[] = [];
  const label = (q: Px, text: string, color: PlaneLabel["color"], attach: PlaneLabel["attach"], more: Partial<PlaneLabel> = {}) => labels.push({ at: toFrame(q), text, color, attach, gap: 9, size: 13, solid: true, ...more });
  if (s.lake) label(on(PASS), `pass, ${PASS_HEIGHT} m`, "point", "n");
  else label(P, `${num(h0)} m`, "point", "n");
  const ends = (id: string) => {
    const pts = cuts.find((k) => k.id === id)!.pts;
    return [at(...pts[0]), at(...pts[64])] as const;
  };
  if (s.cut === "axes") {
    const [[w, e], [so, n]] = [ends("x"), ends("y")];
    label(e, "E", "basisI", "n", { gap: 6 });
    label(w, "W", "basisI", "n", { gap: 6 });
    label(n, "N", "basisJ", "n", { gap: 6 });
    label(so, "S", "basisJ", "n", { gap: 6 });
  }
  if (s.cut === "one") label(ends("dir")[1], dirText(s.dir), "input", "n", { gap: 6 });
  if (floor !== null && s.cut === "none") label(at(...cuts[0].pts[52]), kindAt(s, [0, 0]) === "trough" ? "flat floor" : "level ridge", "curve", "n");
  // In step 4 the ground is hidden, and the open question is what lies to the northwest.
  const guess: Px = at(-1.7, 1.7, 0);
  if (s.hide) label(guess, "northwest?", "input", "s");

  const draggable = map && isEnabled("p");
  const r = rect.x1 * 1.12;
  const curves = cuts.map((k) => ({ id: k.id, pts: k.pts, style: { stroke: cssVar(k.color), strokeWidth: k.width } }));
  return (
    <>
      <g pointerEvents="none">
        {s.hide ? (
          <g data-testid="cp-hidden">
            <path d={path([[rect.x0, rect.y0], [rect.x1, rect.y0], [rect.x1, rect.y1], [rect.x0, rect.y1]].map(([x, y]) => at(x, y, 0)), true)} style={{ fill: "none", stroke: AXIS, strokeWidth: 1.25, strokeDasharray: "4 4" }} />
            <path d={path([P, guess])} style={stroke("input", 2, "2 5")} />
            {cuts.map((k) => (
              <path key={k.id} d={path(k.pts.map(([x, y, z]) => at(x, y, z)))} style={stroke(k.color, k.width)} />
            ))}
          </g>
        ) : (
          <Surface3D
            surface={surface}
            at={at}
            camera={camera}
            base={base}
            curves={curves}
            sheet={shore.length ? { h: s.water, node: <path d={path(shore.map(([x, y]) => at(x, y, s.water)), true)} style={{ fill: cssVar("input"), fillOpacity: 0.45, stroke: cssVar("input"), strokeWidth: 2 }} data-testid="cp-lake" /> } : undefined}
            testId="cp-ground"
          />
        )}
        {map && <North x={f.right - 16} y={f.top + 40} />}
        {!s.hide && s.cut !== "axes" && <Compass at={at} camera={camera} z={base} clampX={[f.left + 10, f.right - 10]} reach={[[r, 0], [0, r], [-r, 0], [0, -r]]} />}
        {s.plane && !map && !s.hide && <PlanePatch plane={(x, y) => h0 + gx * (x - p[0]) + gy * (y - p[1])} f={g} rect={patch} at={at} tolerance={1e-9} testId="cp-plane" />}
        {s.lake && s.water >= PASS_HEIGHT && (
          <g data-testid="cp-overflow">
            <path d={path(over.slice(0, -1))} style={stroke("input", 3.5)} />
            <Arrow from={over[10]} to={over[12]} color="input" width={3.5} head={12} />
          </g>
        )}
        {s.lake ? <Dot at={on(PASS)} r={5} testId="cp-pass" /> : !draggable && <Dot at={P} testId="cp-point" />}
        {!panel && (
          <Txt x={(f.left + f.right) / 2} y={f.bottom - 11} size={11} testId="cp-foot">
            {s.hide ? "the rest of the ground is still hidden" : `one line every ${num(spacing)} m${map ? "" : ", heights drawn to fit"}`}
          </Txt>
        )}
      </g>
      {f.height > 0 && <PlaneLabels items={labels} view={{ x: [0, 1], y: [(f.bottom - area.bottom - 8) / f.height, 1 - 28 / f.height] }} points={[toFrame(P)]} />}
      {isEnabled("spin") && !map && <TurnArea frame={{ left: f.left, top: f.top, width: f.width, height: Math.max(0, f.height - panel) }} camera={camera} onTurn={(cam) => update(cam)} label="Turn the ground with the arrow keys, or use the view buttons" />}
      {draggable && <MovablePoint point={toFrame(P)} color={cssVar("point")} constrain={(m) => toFrame(on(snapPoint(shape, toMap(m))))} onMove={(m) => update({ p: snapPoint(shape, toMap(m)) })} />}
    </>
  );
}

function Picture(props: Props) {
  const f = usePixelFrame();
  const panel = props.state.bend ? Math.max(92, Math.min(170, f.height * 0.36)) : 0;
  return (
    <>
      <Caption x={(f.left + f.right) / 2} y={f.top + 16} testId="cp-caption">
        {captionOf(props.state)}
      </Caption>
      <Ground {...props} f={f} panel={panel} />
      {props.state.bend && <Bend state={props.state} f={f} panel={panel} />}
    </>
  );
}

function labelFor(s: CriticalState): string {
  const view = isMap(s) ? "Contour map" : "3D picture";
  if (s.hide) return "Two cuts through hidden ground: from the middle it rises to the east, west, north and south";
  const cut = s.cut === "axes" ? ", cut along both axes" : s.cut === "one" ? `, cut ${toward(s.dir)}, where the bend is ${num(bendOf(secondAt(s, s.p), s.dir))}` : "";
  const water = s.lake ? `. The valley holds water up to ${num(s.water)} meters` : "";
  return `${view} of the ground ${formulaText(s)}${cut}. At ${pointText(s.p)} the height is ${num(heightAt(s, s.p))} meters: ${KIND[kindAt(s, s.p)]}${water}`;
}

export function Visual(props: Props) {
  const tall = props.state.bend;
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={tall ? 1.05 : 0.76} minHeight={tall ? 340 : 270} maxHeight={tall ? 640 : 520} label={labelFor(props.state)} testId="cp-main">
      <Picture {...props} />
    </MafsFrame>
  );
}
