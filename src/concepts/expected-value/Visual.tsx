"use client";

import { useId, useMemo } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { NumberLineDots } from "@/components/NumberLineDots";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame } from "@/lib/hooks/usePixelFrame";
import { cssVar } from "@/lib/palette";
import { FACES, MAX_GAMES, RANGE, TOTALS_36, dollars, eShort, eText, meanOf, rollsOf, runningAverages, standing, totalAfter, type EvControl, type EvState } from "./math";

type Props = ConceptViewProps<EvState, EvControl>;

/** The running average of one run, against the expected value. */
function RunChart({ state }: Props) {
  const f = usePixelFrame();
  const clip = useId();
  const { nets, seed, games } = state;
  const mean = meanOf(nets);
  const left = f.left + 38;
  const right = f.right - 14;
  const top = f.top + 34;
  const bottom = f.bottom - 26;
  const HALF = 1.3;
  const X = (n: number) => left + (n / MAX_GAMES) * (right - left);
  const Y = (v: number) => top + ((mean.value + HALF - v) / (2 * HALF)) * (bottom - top);
  const averages = useMemo(() => runningAverages(nets, seed, MAX_GAMES), [nets, seed]);
  const ticks = Array.from({ length: Math.floor(mean.value + HALF) - Math.ceil(mean.value - HALF) + 1 }, (_, i) => Math.ceil(mean.value - HALF) + i);
  const path = averages.slice(0, games).map((v, i) => `${i ? "L" : "M"}${X(i + 1).toFixed(1)} ${Math.min(1e4, Math.max(-1e4, Y(v))).toFixed(1)}`).join("");
  const now = games > 0 ? averages[games - 1] : null;
  const inView = now !== null && Math.abs(now - mean.value) <= HALF;
  return (
    <g pointerEvents="none">
      <clipPath id={clip}>
        <rect x={left - 1} y={top} width={right - left + 8} height={bottom - top} />
      </clipPath>
      {ticks.map((v) => (
        <g key={v}>
          <line x1={left} x2={right} y1={Y(v)} y2={Y(v)} style={{ stroke: v === 0 ? "var(--mafs-origin-color)" : "var(--el-border)", strokeWidth: v === 0 ? 1.5 : 1 }} />
          <text x={left - 6} y={Y(v)} fontSize={13} textAnchor="end" dominantBaseline="central" style={{ fill: "var(--mafs-origin-color)" }}>
            {dollars(v)}
          </text>
        </g>
      ))}
      {[0, 500, 1000].map((n) => (
        <text key={n} x={X(n)} y={bottom + 14} fontSize={12} textAnchor={n === 1000 ? "end" : n === 0 ? "start" : "middle"} dominantBaseline="central" style={{ fill: "var(--mafs-origin-color)" }}>
          {n === 1000 ? "1000 games" : n}
        </text>
      ))}
      <line x1={left} x2={right} y1={Y(mean.value)} y2={Y(mean.value)} style={{ stroke: cssVar("output"), strokeWidth: 2.5, strokeDasharray: "7 5" }} />
      <g clipPath={`url(#${clip})`}>
        <path d={path} style={{ fill: "none", stroke: cssVar("area"), strokeWidth: 2.25, strokeLinejoin: "round" }} data-testid="ev-path" />
        {inView && <circle cx={X(games)} cy={Y(now)} r={4.5} style={{ fill: cssVar("area") }} />}
      </g>
      <text x={left} y={f.top + 17} fontSize={13} fontWeight={600} dominantBaseline="central" style={{ fill: cssVar("area") }}>
        average so far
      </text>
      <text x={right} y={f.top + 17} fontSize={13} fontWeight={600} textAnchor="end" dominantBaseline="central" style={{ fill: cssVar("output") }}>
        dashed: {eShort(mean)}
      </text>
    </g>
  );
}

export function Visual(props: Props) {
  const { state, update, isEnabled } = props;
  const { view, nets, games, seed } = state;
  if (view === "run") {
    const mean = meanOf(nets);
    const label =
      games === 0
        ? `No games played yet. A dashed line marks the expected value, ${eText(mean)} dollars`
        : `The average per game over the first ${games} ${games === 1 ? "game" : "games"} of run ${seed}, now ${standing(totalAfter(nets, seed, games))}, against the expected value ${eText(mean)} dollars`;
    return (
      <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.7} minHeight={250} maxHeight={480} label={label} testId="ev-main">
        <RunChart {...props} />
      </MafsFrame>
    );
  }
  if (view === "game") {
    const mean = meanOf(nets);
    const last = games > 0 ? rollsOf(seed, games)[games - 1] : null;
    const settled = nets.every(Number.isInteger);
    return (
      <NumberLineDots
        view={[RANGE[0] - 0.7, RANGE[1] + 0.7]}
        every={1}
        range={RANGE}
        step={1}
        describe={dollars}
        dots={{ id: "g", name: "Result of face", values: nets, marks: FACES.map(String), ring: last === null ? undefined : last - 1 }}
        onMove={isEnabled("drag") && settled ? (i, v) => update((s) => ({ ...s, games: 0, nets: s.nets.map((w, j) => (j === i ? v : w)) })) : undefined}
        mean={state.showMean ? { x: mean.value, label: eShort(mean) } : undefined}
        label={`The six faces of a die on a line of dollars: ${nets.map((v, i) => `face ${i + 1} at ${settled ? dollars(v) : "a moving place"}`).join(", ")}${state.showMean ? `. They balance at the expected value, ${eText(mean)}` : ""}${last === null ? "" : `. The last roll was a ${last}`}`}
        testId="ev-main"
      />
    );
  }
  const one = view === "one";
  const values = one ? FACES : TOTALS_36;
  const mean = meanOf(values);
  return (
    <NumberLineDots
      view={one ? [0.3, 6.7] : [1.4, 12.6]}
      every={1}
      range={one ? [1, 6] : [2, 12]}
      step={1}
      describe={String}
      dots={{ id: "d", name: "Outcome", values, marks: one ? FACES.map(String) : undefined }}
      mean={{ x: mean.value, label: one ? "E = 3.5" : "E = 7" }}
      label={one ? "The six faces of a die at 1 to 6. They balance at 3.5" : "The totals of all 36 rolls of two dice, stacked from 2 to 12. They balance at 7"}
      testId="ev-main"
    />
  );
}
