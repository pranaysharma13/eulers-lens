"use client";

import type { ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { DotRows } from "@/components/NumberLineDots";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame } from "@/lib/hooks/usePixelFrame";
import { cssVar, type PaletteName } from "@/lib/palette";
import { angleRad, cancels, hasGround, heightOf, heightsShown, num, outline, snapTime, sumHeight, swing, timeText, wave1, wave2, type SineControl, type SineState, type Wave } from "./math";

type Props = ConceptViewProps<SineState, SineControl>;
type Pt = readonly [number, number];

const AXIS = "var(--mafs-origin-color)";
const TICKS = { 8: [0, 2, 4, 6, 8], 16: [0, 4, 8, 12, 16], 40: [0, 10, 20, 30, 40] } as const;

/** Where the graph starts and ends, as shares of the picture's width. */
const graphShare = (wheel: boolean): Pt => [wheel ? 0.56 : 0.1, 0.965];

function viewX(s: SineState): [number, number] {
  const [a, b] = graphShare(s.wheel);
  const perShare = s.span / (b - a);
  return [-a * perShare, s.span + (1 - b) * perShare];
}

const path = (pts: readonly Pt[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

function Txt({ x, y, color, anchor = "middle", size = 13, bold, children, testId }: { x: number; y: number; color?: PaletteName; anchor?: "start" | "middle" | "end"; size?: number; bold?: boolean; children: ReactNode; testId?: string }) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={bold ? 600 : 400} textAnchor={anchor} dominantBaseline="central" className="mafs-shadow" style={{ fill: color ? cssVar(color) : AXIS }} data-testid={testId}>
      {children}
    </text>
  );
}

/** An arrow in SVG pixels. */
function Shaft({ from, to, color, width = 3 }: { from: Pt; to: Pt; color: PaletteName; width?: number }) {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (len < 1) return null;
  const [ux, uy] = [(to[0] - from[0]) / len, (to[1] - from[1]) / len];
  const h = Math.min(10, len * 0.6);
  const [bx, by] = [to[0] - ux * h, to[1] - uy * h];
  return (
    <g>
      <line x1={from[0]} y1={from[1]} x2={bx} y2={by} style={{ stroke: cssVar(color), strokeWidth: width }} />
      <polygon points={`${to[0]},${to[1]} ${bx - uy * h * 0.5},${by + ux * h * 0.5} ${bx + uy * h * 0.5},${by - ux * h * 0.5}`} style={{ fill: cssVar(color) }} />
    </g>
  );
}

export function captionOf(s: SineState): string {
  if (s.second !== "add") return `Height ${heightOf(wave1(s), s.c, s.t).short} m after ${timeText(s.t).replace("≈ ", "about ")}`;
  if (cancels(s)) return "The two waves cancel: a flat line";
  const sum = sumHeight(wave1(s), wave2(s));
  return sum ? `The sum is one wave, height ${sum.text} m` : `Periods ${num(s.T)} and ${num(s.T2)} minutes`;
}

function Picture({ state, update, isEnabled }: Props) {
  const { t, A, c, wheel, span, second } = state;
  const f = usePixelFrame(viewX(state));
  const [w1, w2] = [wave1(state), wave2(state)];
  const add = second === "add";
  const strips = add && !wheel;

  const [ga, gb] = graphShare(wheel);
  const [gl, gr] = [f.left + ga * f.width, f.left + gb * f.width];
  const X = (m: number) => gl + (m / span) * (gr - gl);
  const top = f.top + 34;
  const base = f.bottom - 40;

  const [lo, hi] = heightsShown(state);
  const reach = add ? (hi - lo > 60 ? 40 : 20.5) : 20;
  const tick = Math.floor(reach);
  const room = ga * f.width - 40;
  const lane = strips ? (base - top - 16) / (4 * (A + w2.A)) : 0;
  const s = strips ? lane : wheel ? Math.min((base - top) / (hi - lo), room / (2 * reach)) : (base - top) / (hi - lo);
  const mid = (top + base) / 2;
  // Strips have one lane for each wave and one for the sum. Otherwise everything shares one height scale.
  const lanes = [top + A * s, top + (2 * A + w2.A) * s + 8, base - (A + w2.A) * s];
  const Y = (h: number) => mid - (h - (lo + hi) / 2) * s;
  const sumY = (h: number) => (strips ? lanes[2] - (h - c) * s : Y(h));

  const n = span === 40 ? 640 : 240;
  const curve = (fn: (m: number) => number, from: number, to: number): Pt[] => {
    const k = Math.max(2, Math.ceil((n * (to - from)) / span));
    return Array.from({ length: k + 1 }, (_, i) => {
      const m = from + ((to - from) * i) / k;
      return [X(m), fn(m)] as const;
    });
  };
  const line = (fn: (m: number) => number, color: PaletteName, width: number, key: string) => (
    <g key={key} data-wave={key}>
      {state.future && t < span && <path d={path(curve(fn, t, span))} style={{ fill: "none", stroke: cssVar(color), strokeWidth: width * 0.65, strokeOpacity: 0.4 }} />}
      {t > 0 && <path d={path(curve(fn, 0, t))} style={{ fill: "none", stroke: cssVar(color), strokeWidth: width, strokeLinejoin: "round" }} />}
    </g>
  );
  const y1 = (m: number) => (strips ? lanes[0] - swing(w1, m) * s : Y(c + swing(w1, m)));
  const y2 = (m: number) => (strips ? lanes[1] - swing(w2, m) * s : Y(c + swing(w2, m)));
  const ySum = (m: number) => sumY(c + swing(w1, m) + swing(w2, m));

  // ---------- the wheel ----------
  const hub: Pt = [f.left + 8 + room / 2, Y(c)];
  const rim = (w: Wave, from: Pt = hub): Pt => [from[0] + w.A * s * Math.cos(angleRad(w, t)), from[1] - w.A * s * Math.sin(angleRad(w, t))];
  const p1 = rim(w1);
  const p2 = rim(w2);
  const end = rim(w2, p1);
  /** A tag beside a car, on the side away from the hub. */
  const tag = (p: Pt, text: string, color: PaletteName) => {
    const d = Math.hypot(p[0] - hub[0], p[1] - hub[1]) || 1;
    return (
      <Txt x={p[0] + ((p[0] - hub[0]) / d) * 15} y={p[1] + ((p[1] - hub[1]) / d) * 15} color={color} bold>
        {text}
      </Txt>
    );
  };
  /** A tag beside the middle of an arrow, on its outer side. */
  const mark = (a: Pt, b: Pt, text: string, color: PaletteName, side: 1 | -1) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return (
      <Txt x={(a[0] + b[0]) / 2 - (side * (b[1] - a[1]) * 13) / d} y={(a[1] + b[1]) / 2 + (side * (b[0] - a[0]) * 13) / d} color={color} bold>
        {text}
      </Txt>
    );
  };

  const heights = add ? (strips ? [] : [c - tick, c, c + tick].filter((h) => h >= lo && h <= hi)) : A * s >= 13 ? [c - A, c, c + A] : [c];
  const dotY = add ? ySum(t) : y1(t);

  return (
    <>
      <text x={(f.left + f.right) / 2} y={f.top + 17} fontSize={14} fontWeight={600} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-fg)" }} data-testid="sw-caption">
        {captionOf(state)}
      </text>
      <g pointerEvents="none">
        {wheel && (
          <g data-testid="sw-wheel">
            {hasGround(state) && !add && (
              <>
                <line x1={f.left + 6} x2={gl - 34} y1={Y(0)} y2={Y(0)} style={{ stroke: AXIS, strokeWidth: 2.5 }} />
                <Txt x={hub[0]} y={Y(0) + 14}>ground</Txt>
              </>
            )}
            {!add && (
              <>
                {Array.from({ length: 8 }, (_, k) => {
                  const a = angleRad(w1, t) + (k * Math.PI) / 4;
                  return <line key={k} x1={hub[0]} y1={hub[1]} x2={hub[0] + A * s * Math.cos(a)} y2={hub[1] - A * s * Math.sin(a)} style={{ stroke: "var(--el-border)", strokeWidth: 1.25 }} />;
                })}
                <circle cx={hub[0]} cy={hub[1]} r={A * s} style={{ fill: "none", stroke: cssVar("curve"), strokeWidth: 2.5 }} />
                {second === "compare" && w2.A !== A && <circle cx={hub[0]} cy={hub[1]} r={w2.A * s} style={{ fill: "none", stroke: cssVar("curve"), strokeWidth: 1.5 }} />}
                <line x1={hub[0]} y1={hub[1]} x2={p1[0]} y2={p1[1]} style={{ stroke: cssVar("vector"), strokeWidth: 3 }} />
                {/* A moving radius needs more room: "≈ 14.6 m". */}
                {A * s > (Number.isInteger(A) ? 34 : 70) && mark(hub, p1, `${fmtTick(A)} m`, "vector", Math.cos(angleRad(w1, t)) >= 0 ? -1 : 1)}
                <line x1={p1[0]} y1={p1[1]} x2={X(t)} y2={p1[1]} style={{ stroke: cssVar("output"), strokeWidth: 1.5, strokeDasharray: "5 4" }} />
                {second === "compare" && (
                  <>
                    <line x1={p2[0]} y1={p2[1]} x2={X(t)} y2={p2[1]} style={{ stroke: cssVar("basisI"), strokeWidth: 1.5, strokeDasharray: "5 4" }} />
                    <circle cx={p2[0]} cy={p2[1]} r={7} style={{ fill: cssVar("basisI"), stroke: "var(--mafs-bg)", strokeWidth: 1.5 }} />
                    {tag(p2, "2", "basisI")}
                  </>
                )}
                <circle cx={hub[0]} cy={hub[1]} r={4} style={{ fill: cssVar("curve") }} />
                <circle cx={p1[0]} cy={p1[1]} r={7.5} style={{ fill: cssVar("output"), stroke: "var(--mafs-bg)", strokeWidth: 1.5 }} data-testid="sw-car" />
                {second === "compare" && tag(p1, "1", "output")}
              </>
            )}
            {add && (
              <>
                <circle cx={hub[0]} cy={hub[1]} r={Math.hypot(end[0] - hub[0], end[1] - hub[1])} style={{ fill: "none", stroke: "var(--el-border)", strokeWidth: 1.5 }} />
                <line x1={end[0]} y1={end[1]} x2={X(t)} y2={end[1]} style={{ stroke: cssVar("point"), strokeWidth: 1.25, strokeDasharray: "5 4" }} />
                <Shaft from={hub} to={p1} color="output" />
                <Shaft from={p1} to={end} color="basisI" />
                <Shaft from={hub} to={end} color="point" width={4} />
                <circle cx={hub[0]} cy={hub[1]} r={3.5} style={{ fill: cssVar("point") }} />
                {A * s > 20 && mark(hub, p1, "1", "output", 1)}
                {w2.A * s > 20 && mark(p1, end, "2", "basisI", 1)}
              </>
            )}
          </g>
        )}

        {/* The graph */}
        {strips ? (
          <>
            {lanes.map((y) => (
              <line key={y} x1={gl} x2={gr} y1={y} y2={y} style={{ stroke: "var(--el-border)", strokeWidth: 1.5 }} />
            ))}
            {(["1", "2", "sum"] as const).map((name, i) => (
              <Txt key={name} x={gl - 7} y={lanes[i]} anchor="end" bold color={(["output", "basisI", "point"] as const)[i]}>
                {name}
              </Txt>
            ))}
            {w1.T !== w2.T &&
              ([1, -1] as const).map((k) => <path key={k} d={path(curve((m) => lanes[2] - k * outline(w1, w2, m) * s, 0, span))} style={{ fill: "none", stroke: cssVar("area"), strokeWidth: 1.5 }} data-outline={k} />)}
          </>
        ) : (
          <>
            <line x1={gl} x2={gl} y1={Y(hi) - 2} y2={Y(lo)} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
            <line x1={gl} x2={gr} y1={Y(lo)} y2={Y(lo)} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
            <line x1={wheel && !add ? hub[0] : gl} x2={gr} y1={Y(c)} y2={Y(c)} style={{ stroke: cssVar("curve"), strokeWidth: 1.25, strokeDasharray: "2 5" }} />
            {heights.map((h) => (
              <Txt key={h} x={gl - 6} y={Y(h)} anchor="end" size={12}>
                {fmtTick(h)}
              </Txt>
            ))}
            {state.quarter && (
              <>
                {/* Its label sits under the first hump, where no curve crosses it. */}
                <line x1={hub[0] - A * s} x2={gr} y1={Y(c - A / 2)} y2={Y(c - A / 2)} style={{ stroke: cssVar("area"), strokeWidth: 1.75, strokeDasharray: "7 5" }} />
                <Txt x={X(state.t0 + state.T / 4)} y={Y(c - A / 2) - 10} size={12} color="area">
                  {fmtTick(c - A / 2)} m
                </Txt>
              </>
            )}
          </>
        )}
        {TICKS[span].map((m) => (
          <Txt key={m} x={X(m)} y={base + 13} size={12}>
            {m}
          </Txt>
        ))}
        <Txt x={(gl + gr) / 2} y={base + 28} size={12}>
          minutes
        </Txt>
        {line(y1, "output", add ? 2.25 : 3.5, "1")}
        {second !== "off" && line(y2, "basisI", add ? 2.25 : 3, "2")}
        {add && line(ySum, "point", 3.5, "sum")}
      </g>
      <DotRows
        rows={[{ id: "t", name: "Time", values: [t], positions: [t], levels: [0], color: add ? "point" : "output" }]}
        y={dotY}
        lift={0}
        room={40}
        range={[0, span]}
        step={1 / 3}
        describe={(v) => timeText(snapTime(v))}
        onMove={isEnabled("time") ? (_, __, v) => update({ t: snapTime(v) }) : undefined}
      />
    </>
  );
}

/** One decimal, so the numbers stay narrow while the wave changes size: "≈ 11.5". */
const fmtTick = (h: number) => {
  const r = Math.round(h * 10) / 10;
  return Math.abs(h - r) > 1e-9 ? `≈ ${num(r)}` : num(r);
};

function labelFor(s: SineState): string {
  const wave = (w: Wave) => `amplitude ${num(w.A)} meters, period ${num(w.T)} minutes`;
  if (s.second === "add") return `Two waves and their sum. Wave 1: ${wave(wave1(s))}. Wave 2: ${wave(wave2(s))}. ${captionOf(s)}`;
  return `${s.wheel ? "A wheel beside" : ""} ${s.wheel ? "a" : "A"} graph of height over time: center line ${num(s.c)} meters, ${wave(wave1(s))}. ${captionOf(s)}${s.second === "compare" ? `. A second car: ${wave(wave2(s))}, height ${heightOf(wave2(s), s.c, s.t).short} meters` : ""}`.trim();
}

export function Visual(props: Props) {
  return (
    <MafsFrame viewBox={{ x: viewX(props.state), y: [0, 1] }} ratio={0.68} minHeight={260} maxHeight={500} label={labelFor(props.state)} testId="sw-main">
      <Picture {...props} />
    </MafsFrame>
  );
}
