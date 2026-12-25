"use client";

import { useId, type ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { DotRows } from "@/components/NumberLineDots";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame, type PixelFrame } from "@/lib/hooks/usePixelFrame";
import { normalPdf } from "@/lib/math/normal";
import { cssVar } from "@/lib/palette";
import { GRID, areaOf, boundRange, capital, cm, crowdSize, flipChance, flipSd, gapText, oneIn, peakOf, regionText, snap, withCommas, zText, type NormalControl, type NormalState } from "./math";

type Props = ConceptViewProps<NormalState, NormalControl>;

const AXIS = "var(--mafs-origin-color)";

function Caption({ f, line = 0, children }: { f: PixelFrame; line?: number; children: ReactNode }) {
  return (
    <text x={(f.left + f.right) / 2} y={f.top + 16 + line * 18} fontSize={line ? 13 : 14} fontWeight={line ? 400 : 600} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-fg)" }} data-testid={`nd-caption-${line}`}>
      {children}
    </text>
  );
}

const path = (pts: readonly (readonly [number, number])[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

/** The heights shown, from left to right. */
const windowOf = (wide: number): [number, number] => [130 - 20 * wide, 210 + 20 * wide];

function Curve({ state, update, isEnabled }: Props) {
  const { mu, sigma, side, lo, hi, zAxis, wide } = state;
  const [x0, x1] = windowOf(wide);
  const f = usePixelFrame([x0, x1]);
  const X = (x: number) => f.left + ((x - x0) / (x1 - x0)) * f.width;
  const base = f.bottom - (zAxis ? 66 : 46);
  const top = f.top + 50;
  // One vertical scale per window, so a wider curve is visibly lower.
  const max = peakOf(10 - 5 * wide);
  const Y = (x: number) => base - (normalPdf(x, mu, sigma) / max) * (base - top);
  const curve = (a: number, b: number, n = 160) => Array.from({ length: n + 1 }, (_, i): [number, number] => [X(a + ((b - a) * i) / n), Y(a + ((b - a) * i) / n)]);
  const from = side === "below" ? x0 : Math.max(x0, lo);
  const to = side === "above" ? x1 : Math.min(x1, hi);
  const bounds = side === "above" ? [lo] : side === "below" ? [hi] : [lo, hi];
  const live = isEnabled("bounds") && state.lock === null;
  const area = areaOf(state);
  const ticks = Array.from({ length: Math.floor((x1 - x0) / 10) + 1 }, (_, i) => Math.ceil(x0 / 10) * 10 + 10 * i).filter((v) => v <= x1);
  // z labels need about 24 px each.
  const perZ = sigma * (f.width / (x1 - x0));
  const zStep = perZ < 26 ? 2 : 1;
  const zs = Array.from({ length: 9 }, (_, i) => i - 4).filter((z) => z % zStep === 0 && X(mu + z * sigma) > f.left + 12 && X(mu + z * sigma) < f.right - 12);
  const inside = (v: number) => X(v) > f.left + 14 && X(v) < f.right - 14;
  return (
    <>
      {state.shade ? (
        <>
          <Caption f={f}>
            {capital(regionText(state))}
            {state.value ? `: ${area.text}` : ""}
          </Caption>
          {state.value && oneIn(area.value) && (
            <Caption f={f} line={1}>
              {oneIn(area.value)}
            </Caption>
          )}
        </>
      ) : (
        <Caption f={f}>
          mean {cm(mu)} cm, SD {cm(sigma)} cm
        </Caption>
      )}
      <g pointerEvents="none">
        {state.shade && to > from && <path d={`${path([[X(from), base], ...curve(from, to, 96), [X(to), base]])}Z`} style={{ fill: cssVar("area"), fillOpacity: 0.35 }} data-testid="nd-area" />}
        <line x1={X(mu)} x2={X(mu)} y1={base} y2={Y(mu)} style={{ stroke: cssVar("output"), strokeWidth: 1.75, strokeDasharray: "5 4" }} />
        <path d={path(curve(x0, x1))} style={{ fill: "none", stroke: cssVar("curve"), strokeWidth: 3 }} data-testid="nd-curve" />
        <line x1={f.left} x2={f.right} y1={base} y2={base} style={{ stroke: AXIS, strokeWidth: 2 }} />
        {ticks.map((v) => (
          <g key={v}>
            <line x1={X(v)} x2={X(v)} y1={base} y2={base + 5} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
            {v % 20 === 10 && inside(v) && (
              <text x={X(v)} y={base + 18} fontSize={13} textAnchor="middle" dominantBaseline="central" style={{ fill: AXIS }}>
                {v}
              </text>
            )}
          </g>
        ))}
        {zAxis ? (
          <>
            {zs.map((z) => (
              <text key={z} x={X(mu + z * sigma)} y={base + 37} fontSize={13} fontWeight={600} textAnchor="middle" dominantBaseline="central" style={{ fill: cssVar("vector") }} data-z={z}>
                {String(z).replace("-", "−")}
              </text>
            ))}
            <text x={(f.left + f.right) / 2} y={base + 54} fontSize={12} textAnchor="middle" dominantBaseline="central">
              <tspan style={{ fill: AXIS }}>top: height in cm</tspan>
              <tspan dx={12} style={{ fill: cssVar("vector") }}>
                bottom: z, in SDs
              </tspan>
            </text>
          </>
        ) : (
          <text x={(f.left + f.right) / 2} y={base + 35} fontSize={13} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-muted)" }}>
            height in cm
          </text>
        )}
        {state.shade && bounds.map((b, i) => <line key={i} x1={X(b)} x2={X(b)} y1={base} y2={Math.min(Y(b), base - 22)} style={{ stroke: cssVar("input"), strokeWidth: 2.25 }} />)}
      </g>
      {state.shade && (
        <DotRows
          rows={[{ id: "b", name: "Bound", values: bounds, positions: bounds, levels: bounds.map(() => 0), color: "input" }]}
          y={base}
          lift={0}
          room={40}
          range={boundRange(state)}
          step={GRID}
          describe={(v) => `${cm(v)} centimeters, ${zText(v, mu, sigma)}`}
          onMove={live ? (_, i, v) => update(side === "below" || i === 1 ? { hi: snap(v) } : { lo: snap(v) }) : undefined}
        />
      )}
    </>
  );
}

/** Coin-flip bars, always four standard deviations to each side, so only their number changes. */
function Flips({ state }: Props) {
  const f = usePixelFrame();
  const { n } = state;
  const sd = flipSd(n);
  const reach = 4.2 * sd;
  const X = (x: number) => (f.left + f.right) / 2 + ((x - n / 2) / reach) * (f.width / 2 - 4);
  const base = f.bottom - 40;
  const top = f.top + 40;
  const max = 1.03 * Math.max(flipChance(n, n / 2), normalPdf(n / 2, n / 2, sd));
  const Y = (v: number) => base - (v / max) * (base - top);
  const heads = Array.from({ length: n + 1 }, (_, k) => k).filter((k) => Math.abs(k - n / 2) + 0.5 <= reach);
  const step = n <= 10 ? 1 : n <= 40 ? 5 : 10;
  const curve = Array.from({ length: 161 }, (_, i): [number, number] => {
    const x = n / 2 - reach + (2 * reach * i) / 160;
    return [X(x), Y(normalPdf(x, n / 2, sd))];
  });
  return (
    <g pointerEvents="none">
      <Caption f={f}>Heads in {n} flips, and a smooth curve</Caption>
      {heads.map((k) => (
        <g key={k} data-bar={k}>
          <rect x={X(k - 0.5) + 0.4} width={X(k + 0.5) - X(k - 0.5) - 0.8} y={Y(flipChance(n, k))} height={base - Y(flipChance(n, k))} style={{ fill: cssVar("area"), fillOpacity: 0.42 }} />
          {k % step === 0 && (
            <text x={X(k)} y={base + 14} fontSize={13} textAnchor="middle" dominantBaseline="central" style={{ fill: AXIS }}>
              {k}
            </text>
          )}
        </g>
      ))}
      <path d={path(curve)} style={{ fill: "none", stroke: cssVar("curve"), strokeWidth: 3 }} />
      <line x1={f.left} x2={f.right} y1={base} y2={base} style={{ stroke: AXIS, strokeWidth: 2 }} />
      <text x={(f.left + f.right) / 2} y={base + 30} fontSize={13} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--el-muted)" }}>
        number of heads
      </text>
    </g>
  );
}

/** One dot per person. A pattern draws them, because 31,574 separate dots would be slow. */
function Crowd({ state }: Props) {
  const f = usePixelFrame();
  const id = useId();
  const total = crowdSize(state.cut);
  const top = f.top + 36;
  const w = f.width - 20;
  const h = f.height - 46;
  let cols = Math.max(1, Math.ceil(Math.sqrt((total * w) / h)));
  while (Math.ceil(total / cols) * (w / cols) > h) cols++;
  const cell = Math.min(w / cols, 34);
  const rows = Math.ceil(total / cols);
  const rest = total - (rows - 1) * cols;
  const x0 = (f.left + f.right) / 2 - (cols * cell) / 2;
  const y0 = top + (h - rows * cell) / 2;
  const [c, r] = [Math.floor(cols * 0.62), Math.floor((rows - 1) * 0.45)];
  const [x, y] = [x0 + (c + 0.5) * cell, y0 + (r + 0.5) * cell];
  const mark = Math.max(cell * 0.38, 4.5);
  return (
    <g pointerEvents="none">
      <Caption f={f}>
        Taller than {state.cut} cm: about 1 in {withCommas(total)}
      </Caption>
      <pattern id={id} x={x0} y={y0} width={cell} height={cell} patternUnits="userSpaceOnUse">
        <circle cx={cell / 2} cy={cell / 2} r={cell * 0.33} style={{ fill: "var(--el-muted)", fillOpacity: 0.55 }} />
      </pattern>
      <rect x={x0} y={y0} width={cols * cell} height={(rows - 1) * cell} fill={`url(#${id})`} data-crowd={total} data-cols={cols} data-rows={rows} data-rest={rest} />
      <rect x={x0} y={y0 + (rows - 1) * cell} width={rest * cell} height={cell} fill={`url(#${id})`} />
      <circle cx={x} cy={y} r={mark + 3} style={{ fill: "var(--el-surface)" }} />
      <circle cx={x} cy={y} r={mark} style={{ fill: cssVar("area") }} />
      <circle cx={x} cy={y} r={mark + 6} style={{ fill: "none", stroke: cssVar("area"), strokeWidth: 2 }} />
    </g>
  );
}

function labelFor(s: NormalState): string {
  if (s.view === "flips") return `Bars for the number of heads in ${s.n} fair flips, with a smooth bell-shaped curve over them. The biggest gap is ${gapText(s.n)} of the tallest bar`;
  if (s.view === "crowd") return `A crowd of ${withCommas(crowdSize(s.cut))} dots with one marked: about 1 adult in ${withCommas(crowdSize(s.cut))} is taller than ${s.cut} centimeters`;
  return `A normal curve of heights with mean ${cm(s.mu)} centimeters and standard deviation ${cm(s.sigma)} centimeters${s.shade ? `. Shaded: ${regionText(s)}${s.value ? `, ${areaOf(s).text} of the area` : ""}` : ""}`;
}

export function Visual(props: Props) {
  const { state } = props;
  const curve = state.view === "curve";
  return (
    <MafsFrame viewBox={{ x: curve ? windowOf(state.wide) : [0, 1], y: [0, 1] }} ratio={0.7} minHeight={260} maxHeight={500} label={labelFor(state)} testId="nd-main">
      {curve ? <Curve {...props} /> : state.view === "flips" ? <Flips {...props} /> : <Crowd {...props} />}
    </MafsFrame>
  );
}
