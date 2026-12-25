"use client";

import { Coordinates, Line, MovablePoint, Plot, Point, Polygon, Vector } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, tipAttach, type PlaneLabel } from "@/components/PlaneLabels";
import { TransformedGrid } from "@/components/TransformedGrid";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { fmt } from "@/lib/format";
import { add, complexText, mul, power, same, type Complex } from "@/lib/math/complex";
import { cssVar } from "@/lib/palette";
import { inView, onSpiral, shortAngle, snapHalf, turned, viewOf, zText, type ComplexControl, type ComplexState } from "./math";

type Props = ConceptViewProps<ComplexState, ComplexControl>;
const O: Complex = [0, 0];

const real = (n: number) => String(n).replace("-", "−");
const imaginary = (n: number) => (n === 1 ? "i" : n === -1 ? "−i" : `${real(n)}i`);
/** "45°", "≈ 26.57°" for an angle in radians. */
function degrees(z: Complex): string {
  const f = fmt((shortAngle(z) * 180) / Math.PI);
  const exact = z[0] === 0 || z[1] === 0 || Math.abs(z[0]) === Math.abs(z[1]);
  return exact ? `${f.text}°` : `≈ ${f.text}°`;
}

export function Visual({ state, update, isEnabled }: Props) {
  const { op, z, w, turn, n, zoom } = state;
  const view = viewOf(zoom);
  const unit = (view.x[1] - view.x[0]) / 10;
  const every = zoom === 5 ? 1 : zoom === 50 ? 10 : 5;
  const labels: PlaneLabel[] = [];
  const points: Complex[] = [];
  const segments: [Complex, Complex][] = [];
  const near = (p: Complex) => inView(p, zoom);
  /** A label at the tip, or at the edge of the picture when the tip lies outside. */
  const tip = (p: Complex, text: string, color: PlaneLabel["color"], optional = false) => {
    if (near(p)) labels.push({ at: p, text, color, attach: tipAttach(p), gap: 10, size: 14, optional });
    else {
      const k = 0.86 * Math.min(...[0, 1].map((i) => (p[i] === 0 ? Infinity : (p[i] > 0 ? (i ? view.y[1] : view.x[1]) : (i ? view.y[0] : view.x[0])) / p[i])));
      labels.push({ at: [p[0] * k, p[1] * k], text: `${text} (outside)`, color, attach: p[0] > 0 ? "nw" : "ne", gap: 10, size: 14 });
    }
  };

  const showW = op !== "pow";
  const twins = showW && same(z, w);
  const result = op === "add" ? add(z, w) : turned(z, w, turn);
  const done = Math.floor(turn + 1e-9);
  const iz = mul([0, 1], z);
  const az: Complex = [w[0] * z[0], w[0] * z[1]];
  const wAngle = shortAngle(w);
  const arc = (from: number, by: number, r: number) => (Math.abs(by) < 1e-9 ? null : <Plot.Parametric xy={(s) => [r * Math.cos(from + by * s), r * Math.sin(from + by * s)]} domain={[0, 1]} color={cssVar("area")} weight={2.5} />);

  if (op !== "pow") {
    points.push(z, w);
    segments.push([O, z], [O, w]);
  }
  if (op === "add") {
    segments.push([z, result], [w, result], [O, result]);
    points.push(result);
    tip(result, `z + w = ${zText(result)}`, "point");
  }
  const products = op === "mul" ? Array.from({ length: done }, (_, k) => mul(z, power(w, k + 1))) : [];
  products.forEach((p, k) => {
    points.push(p);
    segments.push([O, p]);
    tip(p, `${k ? "w·w·z" : "w·z"} = ${zText(p)}`, "point");
  });
  if (op !== "pow") {
    tip(z, `${twins ? "z = w" : "z"} = ${zText(z)}`, "input");
    if (!twins) tip(w, `w = ${zText(w)}`, "vector");
  }
  if (op === "mul" && state.parts && done >= 1) {
    segments.push([az, products[0]]);
    const mid: Complex = [(az[0] + products[0][0]) / 2, (az[1] + products[0][1]) / 2];
    if (w[1] !== 0 && near(mid)) labels.push({ at: mid, text: w[1] === 1 ? "i·z" : `${zText([w[1], 0])}·iz`, color: "input", attach: tipAttach(z), size: 13, optional: true });
  }
  if (op === "mul" && state.polar && !same(w, O) && !same(z, O)) {
    const zAngle = shortAngle(z);
    const text = degrees(w);
    if (Math.abs(wAngle) > 1e-9) {
      labels.push({ at: [1.05 * unit * Math.cos(wAngle / 2), 1.05 * unit * Math.sin(wAngle / 2)], text, color: "area", attach: tipAttach([Math.cos(wAngle / 2), Math.sin(wAngle / 2)]), size: 12, gap: 5, optional: true });
      if (turn > 0) labels.push({ at: [1.7 * unit * Math.cos(zAngle + wAngle / 2), 1.7 * unit * Math.sin(zAngle + wAngle / 2)], text, color: "area", attach: tipAttach([Math.cos(zAngle + wAngle / 2), Math.sin(zAngle + wAngle / 2)]), size: 12, gap: 5, optional: true });
    }
  }
  const stops = op === "pow" ? Array.from({ length: Math.floor(n + 1e-9) + 1 }, (_, k) => power(z, k)) : [];
  const last = stops.length - 1;
  stops.forEach((p, k) => {
    if (!near(p)) {
      if (k === last) tip(p, `${complexText(p).approx ? "≈ " : ""}${zText(p)}`, "point");
      return;
    }
    points.push(p);
    labels.push({ at: p, text: complexText(p).approx ? `≈ ${zText(p)}` : zText(p), color: k === last && k > 0 ? "point" : "vector", attach: tipAttach([p[0] / unit, p[1] / unit]), gap: 8, size: 13, optional: true });
  });
  // The newest power is the one to read, so it chooses its place first.
  if (op === "pow") labels.reverse();
  const corner = 0.02 * (view.x[1] - view.x[0]);
  labels.push(
    { at: [view.x[1] - corner, 0], text: "real", color: "basisI", attach: "nw", size: 13, gap: 6, optional: true },
    { at: [0, view.y[1] - corner], text: "imaginary", color: "basisJ", attach: "se", size: 13, gap: 8, optional: true },
  );

  return (
    <MafsFrame viewBox={view} ratio={1} maxHeight={560} preserveAspectRatio="contain" label={labelFor(state)} testId="cn-main">
      <Coordinates.Cartesian subdivisions={false} xAxis={{ lines: every, labels: (v) => (v === 0 || v <= view.x[0] || v >= view.x[1] ? "" : real(v)) }} yAxis={{ lines: every, labels: (v) => (v === 0 || v <= view.y[0] || v >= view.y[1] ? "" : imaginary(v)) }} />
      <Line.Segment point1={[2 * view.x[0], 0]} point2={[2 * view.x[1], 0]} color={cssVar("basisI")} weight={2} opacity={0.75} />
      <Line.Segment point1={[0, view.y[0]]} point2={[0, view.y[1]]} color={cssVar("basisJ")} weight={2} opacity={0.75} />

      {op === "mul" && state.grid && !same(w, O) && (
        <>
          <TransformedGrid c1={w} c2={mul([0, 1], w)} opacity={0.4} />
          <Polygon points={[O, w, add(w, mul([0, 1], w)), mul([0, 1], w)]} color={cssVar("vector")} fillOpacity={0.14} weight={0} />
        </>
      )}

      {op === "add" && (
        <>
          <Vector tail={z} tip={result} color={cssVar("vector")} weight={2} style="dashed" />
          <Vector tail={w} tip={result} color={cssVar("input")} weight={2} style="dashed" />
        </>
      )}
      {op === "mul" && state.parts && done >= 1 && (
        <>
          {!same(az, O) && w[0] !== 1 && <Vector tip={az} color={cssVar("input")} weight={2} style="dashed" />}
          {w[1] !== 0 && !same(z, O) && <Vector tail={az} tip={add(az, [w[1] * iz[0], w[1] * iz[1]])} color={cssVar("input")} weight={2} style="dashed" />}
        </>
      )}
      {op === "mul" && state.polar && !same(z, O) && !same(w, O) && (
        <>
          {arc(0, wAngle, unit)}
          {turn > 0 && arc(shortAngle(z), wAngle * Math.min(1, turn), 1.6 * unit)}
        </>
      )}
      {op !== "pow" && (
        <>
          {!same(z, O) && <Vector tip={z} color={cssVar("input")} weight={3.5} />}
          {!same(w, O) && <Vector tip={w} color={cssVar("vector")} weight={3.5} />}
        </>
      )}
      {op === "mul" && turn > 0 && !same(z, O) && !same(w, O) && <Plot.Parametric xy={(s) => turned(z, w, s * turn)} domain={[0, 1]} color={cssVar("area")} weight={1.5} opacity={0.7} style="dashed" />}
      {op === "mul" && products.slice(0, turn > done + 1e-9 ? done : done - 1).map((p, k) => !same(p, O) && <Vector key={k} tip={p} color={cssVar("point")} weight={3} opacity={0.55} />)}
      {(op === "add" || turn > 0) && op !== "pow" && !same(result, O) && <Vector tip={result} color={cssVar("point")} weight={4} />}
      {op !== "pow" && (op === "add" || turn > 0) && same(result, O) && <Point x={0} y={0} color={cssVar("point")} />}

      {op === "pow" && (
        <>
          {n > 0 && !same(z, O) && <Plot.Parametric xy={(s) => onSpiral(z, s * n + 1e-12)} domain={[0, 1]} minSamplingDepth={8} color={cssVar("area")} weight={2} opacity={0.75} />}
          {!same(onSpiral(z, n), O) && <Vector tip={onSpiral(z, n)} color={cssVar("point")} weight={3} />}
          {stops.map((p, k) => near(p) && <Point key={k} x={p[0]} y={p[1]} color={cssVar(k === last && k > 0 ? "point" : "vector")} />)}
        </>
      )}

      <PlaneLabels items={labels} view={view} ticks={{ x: every, y: every }} points={points} segments={segments} />

      {/* Draggable points come last, so no arrow or label sits on top of them. */}
      {isEnabled("dragW") && showW && <MovablePoint point={w} color={cssVar("vector")} constrain={(p) => snapHalf(p as Complex)} onMove={(p) => update({ w: p as Complex })} />}
      {isEnabled("dragZ") && <MovablePoint point={z} color={cssVar("input")} constrain={(p) => snapHalf(p as Complex)} onMove={(p) => update({ z: p as Complex })} />}
    </MafsFrame>
  );
}

function labelFor({ op, z, w, turn, n }: ComplexState): string {
  const start = "The plane of complex numbers, with a real and an imaginary axis.";
  if (op === "add") return `${start} z = ${zText(z)}, w = ${zText(w)}, and their sum ${zText(add(z, w))}`;
  if (op === "pow") return `${start} The powers of ${zText(z)} up to power ${Math.floor(n + 1e-9)}, which is ${zText(power(z, Math.floor(n + 1e-9)))}, on a spiral`;
  const done = Math.floor(turn + 1e-9);
  return `${start} z = ${zText(z)} and w = ${zText(w)}${done >= 1 ? `. w times z is ${zText(mul(z, w))}` : ""}${done >= 2 ? `, and w times that is ${zText(mul(z, power(w, 2)))}` : ""}`;
}
