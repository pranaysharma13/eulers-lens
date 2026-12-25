"use client";

import { MovablePoint } from "mafs";
import { useId, type ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame } from "@/lib/hooks/usePixelFrame";
import { cssVar, type PaletteName } from "@/lib/palette";
import {
  BAR_MAX,
  BUMP_LIMIT,
  HAND,
  TARGET_NAMES,
  about,
  amount,
  amountsUsed,
  average,
  handHeight,
  handSum,
  hasJump,
  isWhole,
  num,
  peak,
  sinName,
  snapBar,
  sumOf,
  targetAt,
  waveNumber,
  waves,
  type FourierControl,
  type FourierState,
  type Target,
} from "./math";

type Props = ConceptViewProps<FourierState, FourierControl>;
type Pt = readonly [number, number];
/** A graph inside the picture: real x and y to SVG pixels. */
interface Panel {
  x: Pt;
  y: Pt;
  left: number;
  right: number;
  top: number;
  bottom: number;
  X: (x: number) => number;
  Y: (y: number) => number;
}

const PI = Math.PI;
const AXIS = "var(--mafs-origin-color)";
const HAIR = "var(--el-border)";
const LEFT = 34;
const RIGHT = 14;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const between = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

const WIDE = { x: [-PI / 2, 2.5 * PI], y: [-1.45, 1.45] } as const;
const AT_JUMP = { x: [-0.12, 0.85], y: [-0.3, 1.42] } as const;
const AT_TOP = { x: [PI / 2 - 0.75, PI / 2 + 0.75], y: [0.4, 1.12] } as const;

function panel(x: Pt, y: Pt, left: number, right: number, top: number, bottom: number): Panel {
  return {
    x, y, left, right, top, bottom,
    X: (v) => left + ((v - x[0]) / (x[1] - x[0])) * (right - left),
    Y: (v) => bottom - ((v - y[0]) / (y[1] - y[0])) * (bottom - top),
  };
}

const path = (pts: readonly Pt[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
/** f drawn over the whole panel, about one point per pixel. */
function curve(p: Panel, f: (x: number) => number): string {
  const n = Math.max(2, Math.round(p.right - p.left));
  return path(Array.from({ length: n + 1 }, (_, i) => {
    const x = lerp(p.x[0], p.x[1], i / n);
    return [p.X(x), p.Y(f(x))] as const;
  }));
}

function Txt({ x, y, color, anchor = "middle", size = 12, bold, children, testId }: { x: number; y: number; color?: PaletteName; anchor?: "start" | "middle" | "end"; size?: number; bold?: boolean; children: ReactNode; testId?: string }) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={bold ? 600 : 400} textAnchor={anchor} dominantBaseline="central" className="mafs-shadow" style={{ fill: color ? cssVar(color) : AXIS }} data-testid={testId}>
      {children}
    </text>
  );
}

const stroke = (color: PaletteName, width: number, dash?: string) => ({ fill: "none", stroke: cssVar(color), strokeWidth: width, strokeLinejoin: "round" as const, strokeDasharray: dash });

/** The dashed target. Its jumps are only hinted at, because the wave has no points there. */
function TargetWave({ p, target, width = 2 }: { p: Panel; target: Target; width?: number }) {
  if (target === "mystery" || target === "sine") return <path d={curve(p, (x) => targetAt(target, x))} style={stroke("curve", width, "6 4")} data-target={target} />;
  const pieces: Pt[][] = [];
  const jumps: number[] = [];
  const len = target === "sawtooth" ? 2 * PI : PI;
  // Corners of the triangle lie at π/2 + mπ, the jumps at mπ or 2mπ.
  const shift = target === "triangle" ? PI / 2 : 0;
  for (let m = Math.floor((p.x[0] - shift) / len); shift + m * len < p.x[1]; m++) {
    const [a, b] = [shift + m * len, shift + (m + 1) * len];
    const even = m % 2 === 0;
    if (target === "square") pieces.push([[a, even ? 1 : -1], [b, even ? 1 : -1]]);
    else if (target === "sawtooth") pieces.push([[a, 1], [b, -1]]);
    else pieces.push([[a, even ? 1 : -1], [b, even ? -1 : 1]]);
    if (hasJump(target)) jumps.push(a);
  }
  return (
    <g data-target={target}>
      {jumps.map((x) => (
        <line key={x} x1={p.X(x)} x2={p.X(x)} y1={p.Y(-1)} y2={p.Y(1)} style={{ ...stroke("curve", 1.25, "2 4"), strokeOpacity: 0.6 }} />
      ))}
      <path d={pieces.map((s) => path(s.map(([x, y]) => [p.X(x), p.Y(y)] as const))).join("")} style={stroke("curve", width, "6 4")} />
    </g>
  );
}

/** Horizontal lines with their numbers, and the numbers along x. */
function Axes({ p, ys, xs, below = true }: { p: Panel; ys: readonly number[]; xs: readonly { x: number; text: string }[]; below?: boolean }) {
  return (
    <>
      {ys.filter((y) => y > p.y[0] && y < p.y[1]).map((y) => (
        <g key={y}>
          <line x1={p.left} x2={p.right} y1={p.Y(y)} y2={p.Y(y)} style={{ stroke: y === 0 ? AXIS : HAIR, strokeWidth: y === 0 ? 1.5 : 1 }} />
          <Txt x={p.left - 6} y={p.Y(y)} anchor="end">{num(y)}</Txt>
        </g>
      ))}
      {below &&
        xs.filter(({ x }) => x >= p.x[0] && x <= p.x[1]).map(({ x, text }) => (
          <Txt key={text} x={p.X(x)} y={p.bottom + 9}>
            {text}
          </Txt>
        ))}
    </>
  );
}

const FULL_TICKS = [{ x: 0, text: "0" }, { x: PI, text: "π" }, { x: 2 * PI, text: "2π" }];
const JUMP_TICKS = [{ x: 0, text: "0" }, { x: PI / 8, text: "π/8" }, { x: PI / 4, text: "π/4" }];
const TOP_TICKS = [{ x: (3 * PI) / 8, text: "3π/8" }, { x: PI / 2, text: "π/2" }, { x: (5 * PI) / 8, text: "5π/8" }];

export function captionOf(s: FourierState): string {
  if (s.view === "average") return `${s.target === "sine" ? "sin 3x" : `The ${TARGET_NAMES[s.target]}`} times ${sinName(s.k)}`;
  if (s.view === "hand") {
    const used = s.bars.flatMap((b, i) => (b === 0 ? [] : [sinName(i + 1)]));
    return used.length === 0 ? "No sine waves yet: set a bar" : used.length <= 3 ? `Your sum of ${used.join(", ")}` : `Your sum of ${used.length} sine waves`;
  }
  if (!isWhole(s.n)) return `Adding ${sinName(waveNumber(s.target, Math.ceil(s.n)))} …`;
  if (s.n === 1) return "One sine wave";
  return s.n === 2 ? `${sinName(1)} and ${sinName(waveNumber(s.target, 2))} together` : `${waves(s.n)} added up`;
}

function SumPicture({ state }: { state: FourierState }) {
  const { target, n, zoom } = state;
  const f = usePixelFrame();
  const close = target === "triangle" ? AT_TOP : AT_JUMP;
  const [left, right] = [f.left + LEFT, f.right - RIGHT];
  // The bars make room for the graph while it zooms in.
  const graphBottom = lerp(f.top + f.height * 0.63, f.bottom - 22, zoom);
  const p = panel(between(WIDE.x, close.x, zoom), between(WIDE.y, close.y, zoom), left, right, f.top + 32, graphBottom);
  const xs = zoom < 0.5 ? FULL_TICKS : target === "triangle" ? TOP_TICKS : JUMP_TICKS;
  const used = amountsUsed(target, n);
  const slots = waveNumber(target, Math.ceil(n - 1e-9)) > 20 ? 100 : 20;
  const stripTop = graphBottom + 38;
  const base = f.bottom - 26;
  const w = (right - left) / slots;
  const h = (v: number) => (v / (4 / PI)) * Math.max(0, base - stripTop);
  const sum = sumOf(target, n);
  const id = useId();
  const showLimit = zoom === 1 && target === "square";
  return (
    <g pointerEvents="none">
      <defs>
        <clipPath id={id}>
          <rect x={left} y={p.top} width={right - left} height={Math.max(0, p.bottom - p.top)} />
        </clipPath>
      </defs>
      <Axes p={p} ys={[-1, 0, 1]} xs={xs} />
      <g clipPath={`url(#${id})`}>
        {state.middle && <line x1={p.X(PI / 2)} x2={p.X(PI / 2)} y1={p.top} y2={p.bottom} style={stroke("input", 1.75, "3 4")} />}
        <path d={curve(p, sum)} style={stroke("output", 3)} data-testid="fs-sum" />
        <TargetWave p={p} target={target} width={1.75} />
      </g>
      {showLimit && (
        <>
          <line x1={left} x2={right} y1={p.Y(BUMP_LIMIT)} y2={p.Y(BUMP_LIMIT)} style={stroke("limit", 1.75, "2 4")} />
          <Txt x={right} y={p.Y(BUMP_LIMIT) - 11} color="limit" anchor="end">
            {about(BUMP_LIMIT)}
          </Txt>
        </>
      )}
      {state.middle && zoom === 0 && (
        <>
          <circle cx={p.X(PI / 2)} cy={p.Y(sum(PI / 2))} r={5} style={{ fill: cssVar("output"), stroke: "var(--mafs-bg)", strokeWidth: 1.5 }} />
          <Txt x={p.X(PI / 2)} y={p.bottom + 9} color="input">π/2</Txt>
        </>
      )}
      {zoom < 0.5 && (
        <g style={{ opacity: 1 - 2 * zoom }} data-testid="fs-bars">
          <Txt x={left} y={stripTop - 10} color="area" anchor="start">
            amount of each sin kx
          </Txt>
          <line x1={left} x2={right} y1={base} y2={base} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
          {used.map(({ k, b }) => (
            <rect key={k} x={left + (k - 1 + 0.16) * w} width={w * 0.68} y={b >= 0 ? base - h(b) : base} height={Math.abs(h(b))} style={{ fill: cssVar("area"), fillOpacity: slots === 100 ? 0.8 : 0.45, stroke: cssVar("area"), strokeWidth: slots === 100 ? 0 : 1.25 }} data-bar={k} data-value={b} />
          ))}
          {(slots === 20 ? [1, 3, 5, 7, 9, 11, 13, 15, 17, 19] : [1, 20, 40, 60, 80, 100]).map((k) => (
            <Txt key={k} x={left + (k - 0.5) * w} y={base + 13} size={11}>
              {k}
            </Txt>
          ))}
          <Txt x={left - 8} y={base + 13} size={11} anchor="end">k =</Txt>
        </g>
      )}
    </g>
  );
}

function HandPicture({ state, update, isEnabled }: Props) {
  const { bars, reach, target } = state;
  const f = usePixelFrame();
  const id = useId();
  const [left, right] = [f.left + LEFT, f.right - RIGHT];
  const p = panel([0, 2 * PI], [-reach * 1.06, reach * 1.06], left, right, f.top + 32, f.top + f.height * 0.49);
  const strip = panel([0.5, HAND + 0.5], [-BAR_MAX, BAR_MAX], left, right, p.bottom + 44, f.bottom - 28);
  const w = (right - left) / HAND;
  const tooTall = handHeight(bars) > reach * 1.06;
  const step = reach === 2 ? 1 : 5;
  // Mafs works in the frame's own units (0 to 1), so a bar's end is converted both ways.
  const toFrame = (i: number, b: number): [number, number] => [(strip.X(i + 1) - f.left) / f.width, (f.bottom - strip.Y(b)) / f.height];
  const toBar = (y: number) => {
    const px = f.bottom - y * f.height;
    return snapBar(lerp(-BAR_MAX, BAR_MAX, (strip.bottom - px) / (strip.bottom - strip.top)));
  };
  return (
    <>
      <g pointerEvents="none">
        <defs>
          <clipPath id={id}>
            <rect x={left} y={p.top} width={right - left} height={Math.max(0, p.bottom - p.top)} />
          </clipPath>
        </defs>
        <Axes p={p} ys={[-step, 0, step]} xs={[...FULL_TICKS, { x: PI / 2, text: "π/2" }]} />
        <g clipPath={`url(#${id})`}>
          <line x1={p.X(PI / 2)} x2={p.X(PI / 2)} y1={p.top} y2={p.bottom} style={{ stroke: HAIR, strokeWidth: 1 }} />
          <path d={curve(p, handSum(bars))} style={stroke("output", 3)} data-testid="fs-sum" />
          <TargetWave p={p} target={target} width={1.75} />
        </g>
        {tooTall && (
          <Txt x={right} y={p.bottom + 25} anchor="end">
            taller than this graph
          </Txt>
        )}
        <Txt x={left} y={p.bottom + 25} color="area" anchor="start">
          drag the bars
        </Txt>
        <line x1={left} x2={right} y1={strip.Y(0)} y2={strip.Y(0)} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
        {bars.map((b, i) => (
          <g key={i} data-bar={i + 1} data-value={b}>
            <rect x={strip.X(i + 1) - w * 0.3} width={w * 0.6} y={Math.min(strip.Y(0), strip.Y(b))} height={Math.abs(strip.Y(b) - strip.Y(0))} style={{ fill: cssVar("area"), fillOpacity: 0.45, stroke: cssVar("area"), strokeWidth: 1.25 }} />
            <Txt x={strip.X(i + 1)} y={f.bottom - 12}>
              {sinName(i + 1)}
            </Txt>
          </g>
        ))}
      </g>
      {isEnabled("bars") &&
        f.height > 0 &&
        bars.map((b, i) => (
          <MovablePoint
            key={i}
            point={toFrame(i, b)}
            color={cssVar("area")}
            constrain={([, y]) => toFrame(i, toBar(y))}
            onMove={([, y]) => update((s) => ({ ...s, bars: s.bars.map((v, j) => (j === i ? toBar(y) : v)) }))}
          />
        ))}
    </>
  );
}

function AveragePicture({ state }: { state: FourierState }) {
  const { target, k } = state;
  const f = usePixelFrame();
  const [left, right] = [f.left + LEFT, f.right - RIGHT];
  const usable = f.height - 32 - 24 - 40;
  const top = panel([0, 2 * PI], [-1.6, 1.6], left, right, f.top + 32, f.top + 32 + usable / 2);
  const low = panel([0, 2 * PI], [-1.6, 1.6], left, right, top.bottom + 24, top.bottom + 24 + usable / 2);
  const test = (x: number) => Math.sin(k * x);
  const product = (x: number) => targetAt(target, x) * test(x);
  const n = Math.round(right - left);
  const area = (sign: 1 | -1) => {
    let d = "";
    for (let i = 0; i < n; i++) {
      const x = (2 * PI * (i + 0.5)) / n;
      const y = product(x);
      if (y * sign > 0) d += `M${low.X(x).toFixed(1)} ${low.Y(0).toFixed(1)}V${low.Y(y).toFixed(1)}`;
    }
    return d;
  };
  const avg = average(target, k);
  return (
    <g pointerEvents="none">
      <Axes p={top} ys={[-1, 0, 1]} xs={FULL_TICKS} below={false} />
      <path d={curve(top, test)} style={stroke("input", 2.75)} data-testid="fs-test" />
      <TargetWave p={top} target={target} width={1.75} />
      <Txt x={(left + right) / 2} y={low.top - 8} color="area">
        their product: + solid, − pale
      </Txt>
      <Axes p={low} ys={[-1, 0, 1]} xs={FULL_TICKS} />
      <path d={area(1)} style={{ ...stroke("area", 1.1), strokeOpacity: 0.5 }} data-testid="fs-plus" />
      <path d={area(-1)} style={{ ...stroke("area", 1.1), strokeOpacity: 0.2 }} data-testid="fs-minus" />
      <path d={curve(low, product)} style={stroke("area", 1.75)} />
      <line x1={left} x2={right} y1={low.Y(avg.value)} y2={low.Y(avg.value)} style={{ stroke: "var(--el-fg)", strokeWidth: 2, strokeDasharray: "8 4" }} data-average={avg.value} />
      <text x={(left + right) / 2} y={f.bottom - 12} fontSize={13} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-fg)" }} data-testid="fs-average">
        average (dashed) {avg.full}
      </text>
    </g>
  );
}

function Picture(props: Props) {
  const f = usePixelFrame();
  const { view } = props.state;
  return (
    <>
      <text x={(f.left + f.right) / 2} y={f.top + 16} fontSize={14} fontWeight={600} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-fg)" }} data-testid="fs-caption">
        {captionOf(props.state)}
      </text>
      {view === "sum" && <SumPicture state={props.state} />}
      {view === "hand" && <HandPicture {...props} />}
      {view === "average" && <AveragePicture state={props.state} />}
    </>
  );
}

function labelFor(s: FourierState): string {
  const name = s.target === "sine" ? "sin 3x" : `the ${TARGET_NAMES[s.target]}`;
  if (s.view === "average") return `Graph of ${name} and the test wave ${sinName(s.k)}, and below it their product. The average of the product is ${average(s.target, s.k).full.replace(/^= /, "")}`;
  if (s.view === "hand") return `Graph of a sum of six sine waves with the amounts ${s.bars.map(num).join(", ")}, beside ${name} as a dashed line`;
  const n = Math.floor(s.n + 1e-9);
  const list = `${waves(n)}, up to ${sinName(waveNumber(s.target, n))}`;
  if (!isWhole(s.n)) return `Graph of ${name} and a sum of ${list}, while the next wave is being added`;
  const last = amount(s.target, waveNumber(s.target, n));
  return `Graph of ${name}, dashed, and the sum of ${list}. The highest point of the sum is ${about(peak(s.target, n))}. The last amount is ${last.short.replace(/^= /, "")}`;
}

export function Visual(props: Props) {
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.76} minHeight={280} maxHeight={520} label={labelFor(props.state)} testId="fs-main">
      <Picture {...props} />
    </MafsFrame>
  );
}
