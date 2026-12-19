"use client";

import { Coordinates, Line, MovablePoint, Plot, Point, Polygon, Text } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt, rel } from "@/lib/format";
import { cssVar, type PaletteName } from "@/lib/palette";
import {
  DIST_VIEW,
  distance,
  hypotenuse,
  isWhole,
  proofInnerSquare,
  proofTriangles,
  snapPoint,
  squares,
  triangle,
  type PyControl,
  type PyState,
  type Vec,
} from "./math";

const n = (x: number) => fmt(x).text;
/** "= 9" or "≈ 11.36": the right sign for a computed value. */
const eq = (x: number) => `${rel(x)} ${fmt(x).text}`;
/** "c = 5", "c = √13 ≈ 3.606", "c ≈ 6.24". */
const named = (name: string, text: string) => (text.startsWith("≈") ? `${name} ${text}` : `${name} = ${text}`);
const evenLabels = (v: number) => (v % 2 === 0 ? (v < 0 ? `−${-v}` : String(v)) : "");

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

function Label({ at, text, color, attach, dist = 10, size = 14 }: { at: Vec; text: string; color: PaletteName; attach?: Attach; dist?: number; size?: number }) {
  return (
    <Text x={at[0]} y={at[1]} attach={mafsAttach(attach, dist).attach} attachDistance={mafsAttach(attach, dist).dist} color={cssVar(color)} size={size} svgTextProps={{ pointerEvents: "none" }}>
      {text}
    </Text>
  );
}

const center = (pts: Vec[]): Vec => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
const mid = (p: Vec, q: Vec): Vec => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

/** Half-widths the view snaps to, so the picture doesn't rescale on every small change. */
const LADDER = [3, 4, 5, 6, 8, 10, 12, 15, 18, 22, 26, 31];

/** A square view around the points, padded, with its half-width snapped up to the ladder. */
function fitView(pts: Vec[]): { x: [number, number]; y: [number, number] } {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const need = Math.max(x1 - x0, y1 - y0) / 2 * 1.18 + 0.4;
  const R = LADDER.find((r) => r >= need) ?? need;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  return { x: [cx - R, cx + R], y: [cy - R, cy + R] };
}

/** Unit grid lines inside a square with corners P0, P1, P2, P3 (P0→P1 one side), when its side is whole. */
function UnitGrid({ sq, side, color }: { sq: Vec[]; side: number; color: PaletteName }) {
  if (side < 2 || side > 13) return null;
  const [P0, P1, , P3] = sq;
  const u: Vec = [(P1[0] - P0[0]) / side, (P1[1] - P0[1]) / side];
  const v: Vec = [(P3[0] - P0[0]) / side, (P3[1] - P0[1]) / side];
  const lines = [];
  for (let i = 1; i < side; i++) {
    lines.push(
      <Line.Segment key={`u${i}`} point1={[P0[0] + u[0] * i, P0[1] + u[1] * i]} point2={[P3[0] + u[0] * i, P3[1] + u[1] * i]} color={cssVar(color)} weight={1} opacity={0.45} />,
      <Line.Segment key={`v${i}`} point1={[P0[0] + v[0] * i, P0[1] + v[1] * i]} point2={[P1[0] + v[0] * i, P1[1] + v[1] * i]} color={cssVar(color)} weight={1} opacity={0.45} />,
    );
  }
  return <>{lines}</>;
}

function TriangleMode({ state }: { state: PyState }) {
  const { a, b, C } = state;
  const { O, B, A } = triangle(a, b, C);
  const sq = squares(a, b, C);
  const hyp = hypotenuse(a, b, C);
  const pts = state.showSquares ? [...sq.onA, ...sq.onB, ...sq.onC] : [O, B, A];
  const view = fitView(pts);
  const R = view.x[1] - (view.x[0] + view.x[1]) / 2;
  const cWhole = hyp.c.exact && isWhole(hyp.c.value);
  // Angle mark at C: a small square at 90°, otherwise an arc.
  const r = Math.min(a, b) * 0.22;
  const rad = (C * Math.PI) / 180;
  const label = `A triangle with legs a = ${n(a)} and b = ${n(b)} meeting at an angle of ${C}°; the third side ${named("c", hyp.c.text)}`;
  const lines = R > 12 ? 5 : R > 6 ? 2 : 1;
  return (
    <MafsFrame viewBox={view} ratio={1} maxHeight={560} preserveAspectRatio="contain" label={label} testId="py-main">
      <Coordinates.Cartesian subdivisions={false} xAxis={{ lines, labels: () => "" }} yAxis={{ lines, labels: () => "" }} />
      {state.showSquares && (
        <>
          <Polygon points={sq.onA} color={cssVar("input")} fillOpacity={0.14} weight={2} />
          <Polygon points={sq.onB} color={cssVar("output")} fillOpacity={0.14} weight={2} />
          <Polygon points={sq.onC} color={cssVar("area")} fillOpacity={0.14} weight={2} />
          {state.showUnits && isWhole(a) && <UnitGrid sq={sq.onA} side={a} color="input" />}
          {state.showUnits && isWhole(b) && <UnitGrid sq={sq.onB} side={b} color="output" />}
          {state.showUnits && cWhole && <UnitGrid sq={sq.onC} side={hyp.c.value} color="area" />}
          <Label at={center(sq.onA)} text={`a² ${eq(a * a)}`} color="input" />
          <Label at={center(sq.onB)} text={`b² ${eq(b * b)}`} color="output" />
          <Label at={center(sq.onC)} text={hyp.c2Exact ? `c² = ${hyp.c2Text}` : `c² ≈ ${fmt(hyp.c2Value).text}`} color="area" />
        </>
      )}
      <Polygon points={[O, B, A]} color={cssVar("curve")} fillOpacity={0.2} weight={0} />
      <Line.Segment point1={O} point2={B} color={cssVar("input")} weight={4} />
      <Line.Segment point1={O} point2={A} color={cssVar("output")} weight={4} />
      <Line.Segment point1={B} point2={A} color={cssVar("area")} weight={4} />
      {C === 90 ? (
        <Polygon points={[[0, 0], [r, 0], [r, r], [0, r]]} color={cssVar("point")} fillOpacity={0} weight={1.5} />
      ) : (
        <Plot.Parametric xy={(s) => [r * Math.cos(s), r * Math.sin(s)]} domain={[0, rad]} color={cssVar("point")} weight={1.5} />
      )}
      <Label at={[r * 1.6 * Math.cos(rad / 2), r * 1.6 * Math.sin(rad / 2)]} text={`${C}°`} color="point" size={13} />
      {!state.showSquares && (
        <>
          <Label at={mid(O, B)} text={`a = ${n(a)}`} color="input" attach="s" />
          <Label at={mid(O, A)} text={`b = ${n(b)}`} color="output" attach={C >= 90 ? "w" : "nw"} />
          <Label at={mid(B, A)} text={named("c", hyp.c.text)} color="area" attach="ne" />
        </>
      )}
    </MafsFrame>
  );
}

function ProofMode({ state }: { state: PyState }) {
  const { a, b, t } = state;
  const s = a + b;
  const view = fitView([[0, 0], [s, s]]);
  const tris = proofTriangles(a, b, t);
  const inner = proofInnerSquare(a, b);
  const label =
    t === 0
      ? `Four copies of the triangle inside a square of side a + b = ${n(s)}, leaving a tilted square of side c uncovered`
      : t === 1
        ? `The same four triangles slid into two rectangles, leaving a square of side a and a square of side b uncovered`
        : "The four triangles sliding to new places inside the big square";
  return (
    <MafsFrame viewBox={view} ratio={1} maxHeight={560} preserveAspectRatio="contain" label={label} testId="py-main">
      {t === 0 && (
        <>
          <Polygon points={inner} color={cssVar("area")} fillOpacity={0.22} weight={2} />
          <Label at={[s / 2, s / 2]} text={`c² ${eq(a * a + b * b)}`} color="area" />
        </>
      )}
      {t === 1 && (
        <>
          <Polygon points={[[0, b], [a, b], [a, s], [0, s]]} color={cssVar("input")} fillOpacity={0.22} weight={2} />
          <Polygon points={[[a, 0], [s, 0], [s, b], [a, b]]} color={cssVar("output")} fillOpacity={0.22} weight={2} />
          <Label at={[a / 2, b + a / 2]} text={`a² ${eq(a * a)}`} color="input" />
          <Label at={[a + b / 2, b / 2]} text={`b² ${eq(b * b)}`} color="output" />
        </>
      )}
      {tris.map((T, i) => (
        <Polygon key={i} points={T} color={cssVar("curve")} fillOpacity={0.45} weight={1.5} />
      ))}
      <Polygon points={[[0, 0], [s, 0], [s, s], [0, s]]} color={cssVar("point")} fillOpacity={0} weight={2.5} />
      <Label at={[s / 2, 0]} text={`a + b = ${n(s)}`} color="point" attach="s" dist={12} />
    </MafsFrame>
  );
}

function DistanceMode({ state, update, isEnabled }: ConceptViewProps<PyState, PyControl>) {
  const { p, q } = state;
  const d = distance(p, q);
  const corner: Vec = [q[0], p[1]];
  const label = `Points P (${n(p[0])}, ${n(p[1])}) and Q (${n(q[0])}, ${n(q[1])}), ${named("distance", d.d.text)}`;
  return (
    <MafsFrame viewBox={DIST_VIEW} ratio={1} maxHeight={560} preserveAspectRatio="contain" label={label} testId="py-main">
      <Coordinates.Cartesian subdivisions={false} xAxis={{ lines: 1, labels: evenLabels }} yAxis={{ lines: 1, labels: evenLabels }} />
      {d.dx !== 0 && <Line.Segment point1={p} point2={corner} color={cssVar("input")} weight={3.5} />}
      {d.dy !== 0 && <Line.Segment point1={corner} point2={q} color={cssVar("output")} weight={3.5} />}
      <Line.Segment point1={p} point2={q} color={cssVar("area")} weight={4} />
      {d.dx !== 0 && <Label at={mid(p, corner)} text={`Δx = ${n(Math.abs(d.dx))}`} color="input" attach={d.dy >= 0 ? "s" : "n"} />}
      {d.dy !== 0 && <Label at={mid(corner, q)} text={`Δy = ${n(Math.abs(d.dy))}`} color="output" attach={d.dx >= 0 ? "e" : "w"} />}
      {(d.dx !== 0 || d.dy !== 0) && <Label at={mid(p, q)} text={named("d", d.d.text)} color="area" attach={d.dx * d.dy >= 0 ? "nw" : "ne"} dist={14} />}
      <Label at={p} text="P" color="point" attach="sw" dist={12} />
      <Label at={q} text="Q" color="point" attach="ne" dist={12} />
      {isEnabled("dragP") ? <MovablePoint point={p} color={cssVar("point")} constrain={snapPoint} onMove={(v) => update({ p: v })} /> : <Point x={p[0]} y={p[1]} color={cssVar("point")} />}
      {isEnabled("dragQ") ? <MovablePoint point={q} color={cssVar("point")} constrain={snapPoint} onMove={(v) => update({ q: v })} /> : <Point x={q[0]} y={q[1]} color={cssVar("point")} />}
    </MafsFrame>
  );
}

export function Visual(props: ConceptViewProps<PyState, PyControl>) {
  const { state } = props;
  if (state.mode === "proof") return <ProofMode state={state} />;
  if (state.mode === "distance") return <DistanceMode {...props} />;
  return <TriangleMode state={state} />;
}
