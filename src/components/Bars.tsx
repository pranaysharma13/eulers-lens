"use client";

import { useTransformContext, vec } from "mafs";
import { cssVar, type PaletteName } from "@/lib/palette";
import { MafsFrame } from "./MafsFrame";

export interface Bar {
  /** The bar's place on the number line. */
  x: number;
  value: number;
  /** A dashed outline to compare with, such as the predicted share. */
  outline?: number;
  /** Text above the bar (an exact share, a count). Leave it out for no text. */
  text?: string;
}

interface BarsProps {
  bars: readonly Bar[];
  /** The value at the top of the picture. */
  max: number;
  /** Bar width on the number line (default 0.8, so neighbors one apart don't touch). */
  width?: number;
  color?: PaletteName;
  /** Numbers under the bars. */
  name?: (x: number) => string;
  /** A curve drawn over the bars, in the same units as the values. */
  curve?: (x: number) => number;
  /** For screen readers: what the bars show right now. */
  label: string;
  testId?: string;
}

const BELOW = 28;
const ABOVE = 22;

function BarsPicture({ bars, max, width = 0.8, color = "area", name = String, curve }: BarsProps) {
  const { viewTransform } = useTransformContext();
  const px = (x: number, y: number) => vec.transform([x, y], viewTransform);
  const top = px(0, 1)[1] + ABOVE;
  const base = px(0, 0)[1] - BELOW;
  const X = (x: number) => px(x, 0)[0];
  const Y = (v: number) => base - (v / max) * (base - top);
  const [x0, x1] = [bars[0].x - 0.5, bars[bars.length - 1].x + 0.5];
  const N = 160;
  return (
    <g pointerEvents="none">
      {bars.map((b) => {
        const [l, r] = [X(b.x - width / 2), X(b.x + width / 2)];
        return (
          <g key={b.x} data-bar={b.x} data-value={b.value}>
            <rect x={l} width={r - l} y={Y(b.value)} height={Math.max(0, base - Y(b.value))} rx={2} style={{ fill: cssVar(color), fillOpacity: 0.45, stroke: cssVar(color), strokeWidth: 1.5 }} />
            {b.outline !== undefined && (
              <rect x={l - 2} width={r - l + 4} y={Y(b.outline)} height={base - Y(b.outline)} rx={2} style={{ fill: "none", stroke: cssVar("point"), strokeWidth: 1.75, strokeDasharray: "4 3" }} />
            )}
            {b.text && (
              <text x={X(b.x)} y={Y(Math.max(b.value, b.outline ?? 0)) - 9} fontSize={12} textAnchor="middle" dominantBaseline="central" className="mafs-shadow" style={{ fill: "var(--el-fg)" }}>
                {b.text}
              </text>
            )}
            <text x={X(b.x)} y={base + 14} fontSize={14} textAnchor="middle" dominantBaseline="central" style={{ fill: "var(--mafs-origin-color)" }}>
              {name(b.x)}
            </text>
          </g>
        );
      })}
      <line x1={X(x0)} x2={X(x1)} y1={base} y2={base} style={{ stroke: "var(--mafs-origin-color)", strokeWidth: 2 }} />
      {curve && (
        <path
          d={Array.from({ length: N + 1 }, (_, i) => {
            const x = x0 + ((x1 - x0) * i) / N;
            return `${i ? "L" : "M"}${X(x).toFixed(2)} ${Y(curve(x)).toFixed(2)}`;
          }).join("")}
          style={{ fill: "none", stroke: cssVar("curve"), strokeWidth: 3 }}
        />
      )}
    </g>
  );
}

/** A bar chart for probabilities, shares or counts, one bar per whole number. */
export function Bars(props: BarsProps) {
  const { bars, label, testId } = props;
  return (
    <MafsFrame viewBox={{ x: [bars[0].x - 0.7, bars[bars.length - 1].x + 0.7], y: [0, 1] }} ratio={0.8} minHeight={250} maxHeight={560} label={label} testId={testId}>
      <BarsPicture {...props} />
    </MafsFrame>
  );
}
