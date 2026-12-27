"use client";

import type { ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { Caption, Ink, LineDot, LineText } from "@/components/NumberLine";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame } from "@/lib/hooks/usePixelFrame";
import { cssVar } from "@/lib/palette";
import { amount, compareBig, decimal, firstDouble, firstShown, group, halfText, lineAt, lineText, money, pace, powerOfTwo, squareOfHalf, stepsDone, sup, toNumber, topOf, valueAt, valueText, type GrowthControl, type GrowthState } from "./math";

type Props = ConceptViewProps<GrowthState, GrowthControl>;

const INK = "var(--mafs-origin-color)";
/** Room for a line of text at size 12, in pixels (a close upper estimate). */
const room = (text: string, size = 12) => text.length * size * 0.6;
const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

function Bars({ state }: { state: GrowthState }) {
  const f = usePixelFrame();
  const { from, to, line, goal, curve, factor } = state;
  const done = stepsDone(state);
  const rising = state.n - done > 1e-9 ? state.n - done : 0;
  const top = topOf(state);
  const max = toNumber(top);
  const tickText = (share: number) => {
    const v = { num: top.num * BigInt(share), den: top.den * BigInt(2) };
    return state.money ? money((v.num * BigInt(100)) / v.den) : amount(v).text;
  };
  const ticks = [0, 1, 2].map((share) => ({ share, text: tickText(share) }));
  const gutter = Math.max(...ticks.map((t) => room(t.text))) + 12;
  const left = f.left + gutter;
  const right = f.right - 12;
  const base = f.bottom - 40;
  const slot = (right - left) / (to - from + 1);
  const X = (n: number) => left + (n - from + 0.5) * slot;
  const Y = (v: number) => base - (v / max) * (base - ceiling);
  const value = (n: number) => toNumber(valueAt(state, n));
  // Two bars side by side when there is room, otherwise the line is drawn as a line.
  const pairs = line > 0 && slot >= 24;
  const ceiling = f.top + (line > 0 && !pairs ? 76 : 58);
  const width = pairs ? slot * 0.4 : slot * 0.72;
  const shift = pairs ? width / 2 + 0.5 : 0;
  const first = Math.max(from, firstShown(state));
  const shown = range(first, Math.min(to, done));
  const every = [1, 2, 5, 10].find((k) => k * slot >= 22) ?? 10;
  const backward = from < 0;
  const newest = backward ? first : done;
  const nameOf = (n: number) => (backward ? powerOfTwo(n) : valueText(state, n).text);
  const bar = (n: number, v: number, color: "output" | "area", dx: number, faint = false) => (
    <rect
      key={`${color}-${n}`}
      x={X(n) + dx - width / 2}
      y={Y(v)}
      width={width}
      height={Math.max(0, base - Y(v))}
      style={{ fill: cssVar(color), fillOpacity: faint ? 0.16 : 0.38, stroke: faint ? "none" : cssVar(color), strokeWidth: slot < 14 ? 1 : 1.5 }}
      data-bar={faint ? undefined : `${color}-${n}`}
    />
  );
  const p = pace(factor);
  const crossing = goal > 0 && curve && p && done >= firstDouble(factor) ? p.steps : null;
  const smooth = (a: number, b: number) =>
    Array.from({ length: 121 }, (_, i) => a + ((b - a) * i) / 120)
      .map((x, i) => `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(state.start * factor ** x).toFixed(1)}`)
      .join("");
  const goalText = state.money ? money(BigInt(goal * 100)) : `twice as much`;
  // The newest bar's value. Next to a second bar the caption has both values.
  const label = !backward && !pairs && done >= from ? valueText(state, done).text : null;
  const labelRoom = label ? room(label, 14) / 2 + 2 : 0;
  return (
    <g pointerEvents="none">
      {ticks.map(({ share, text }) => (
        <g key={share}>
          <line x1={left} x2={right} y1={Y((max * share) / 2)} y2={Y((max * share) / 2)} style={{ stroke: "var(--el-border)", strokeWidth: 1 }} />
          <text x={left - 6} y={Y((max * share) / 2)} fontSize={12} textAnchor="end" dominantBaseline="central" style={{ fill: INK }}>
            {text}
          </text>
        </g>
      ))}
      {shown.map((n) => bar(n, value(n), "output", shift))}
      {rising > 0 && done + 1 <= to && bar(done + 1, value(done + 1) * rising, "output", shift, true)}
      {pairs && shown.map((n) => bar(n, line * n, "area", -shift))}
      {curve && done > from && <path d={smooth(from, done)} style={{ fill: "none", stroke: cssVar("output"), strokeWidth: 2.5 }} />}
      <line x1={left - 4} x2={right + 4} y1={base} y2={base} style={{ stroke: INK, strokeWidth: 2 }} />
      {line > 0 && !pairs && (
        <>
          <line x1={X(0)} y1={Y(0)} x2={X(done)} y2={Y(line * done)} style={{ stroke: cssVar("area"), strokeWidth: 3 }} />
          <LineDot x={X(done)} y={Y(line * done)} color="area" r={5} />
        </>
      )}
      {goal > 0 && (
        <>
          <line x1={left} x2={right} y1={Y(goal)} y2={Y(goal)} style={{ stroke: "var(--el-fg)", strokeWidth: 1.5, strokeDasharray: "6 4" }} />
          <LineText x={left + 6} y={Y(goal) - 11} anchor="start" size={13}>
            {goalText}
          </LineText>
        </>
      )}
      {crossing !== null && (
        <>
          <line x1={X(crossing)} x2={X(crossing)} y1={Y(goal)} y2={base} style={{ stroke: cssVar("input"), strokeWidth: 2, strokeDasharray: "5 4" }} />
          <LineDot x={X(crossing)} y={Y(goal)} color="output" />
          <LineText x={X(crossing) - 8} y={Y(goal) - 30} anchor="end" color="input">
            {`≈ ${decimal2(crossing)} years`}
          </LineText>
        </>
      )}
      {range(from, to)
        .filter((n) => n % every === 0)
        .map((n) => (
          <text key={n} x={X(n)} y={base + 14} fontSize={12.5} textAnchor="middle" dominantBaseline="central" style={{ fill: cssVar("input"), fontWeight: n === newest ? 700 : 400 }} data-tick={n}>
            {n < 0 ? `−${-n}` : n}
          </text>
        ))}
      <text x={(left + right) / 2} y={base + 31} fontSize={12} textAnchor="middle" dominantBaseline="central" style={{ fill: INK }}>
        {state.unit}
      </text>
      {backward &&
        shown.map((n) => (
          <LineText key={n} x={X(n)} y={Y(value(n)) - 12} color="output" size={15}>
            {powerOfTwo(n)}
          </LineText>
        ))}
      {label && goal !== 2 && (
        <LineText x={Math.min(right - labelRoom + 8, Math.max(left + labelRoom, X(done)))} y={Y(value(done)) - 12} color="output" size={14}>
          {label}
        </LineText>
      )}
      <Caption x={f.left + f.width / 2} y={f.top + 22}>
        {backward ? (
          <>
            <Ink color="vector">2</Ink>
            <Ink color="input">{sup(newest)}</Ink> = <Ink color="output">{nameOf(newest)}</Ink>
          </>
        ) : pairs ? (
          <>
            Day {done}: <Ink color="output">{valueText(state, done).text}</Ink> or <Ink color="area">{lineText(state, done)}</Ink>
          </>
        ) : goal === 2 ? (
          <>
            {Math.round(factor * 100) - 100}% a year: <Ink color="vector">× {decimal(factor)}</Ink>
          </>
        ) : state.money ? (
          <>
            After <Ink color="input">{done}</Ink> doublings: <Ink color="output">{valueText(state, done).text}</Ink>
          </>
        ) : (
          <>
            {decimal(state.start)} × <Ink color="vector">{decimal(factor)}</Ink>
            <Ink color="input">{sup(done)}</Ink> {amount(valueAt(state, done)).rel} <Ink color="output">{amount(valueAt(state, done)).text}</Ink>
          </>
        )}
      </Caption>
      {pairs && (
        <>
          <LineText x={left + 6} y={ceiling - 8} anchor="start" color="output" size={13}>
            1 cent, doubled
          </LineText>
          <LineText x={left + 6} y={ceiling + 11} anchor="start" color="area" size={13}>
            {`${lineText(state, 1)} a day`}
          </LineText>
        </>
      )}
      {!pairs && line > 0 && (
        <LineText x={left + 6} y={f.top + 44} anchor="start" color="area" size={12.5}>
          {`the line: + ${group(String(line))} each step`}
        </LineText>
      )}
    </g>
  );
}

const decimal2 = (v: number) => String(Number(v.toPrecision(4)));

/** One dot for every doubling, in two groups. */
function Chain({ state }: { state: GrowthState }) {
  const f = usePixelFrame();
  const { split, rest, n } = state;
  const total = split + rest;
  const done = Math.min(total, stepsDone(state));
  const gap = Math.min(76, (f.width - 56) / total);
  const x0 = f.left + (f.width - gap * total) / 2;
  const X = (i: number) => x0 + i * gap;
  const y = f.top + f.height * 0.56;
  const lift = Math.min(26, gap * 0.55);
  const arc = (i: number) => `M${X(i) + 4} ${y - 9}Q${X(i + 0.5)} ${y - 9 - 2 * lift} ${X(i + 1) - 4} ${y - 9}`;
  const part = n - done;
  const brace = (a: number, b: number, level: number, dir: 1 | -1) => `M${X(a) + 4} ${level}v${-8 * dir}H${X(b) - 4}v${8 * dir}`;
  const groupLabel = (a: number, b: number, k: number, color: "output" | "area") =>
    done >= b && (
      <>
        <path d={brace(a, b, y - 9 - lift - 24, 1)} style={{ fill: "none", stroke: cssVar(color), strokeWidth: 2 }} />
        <LineText x={X((a + b) / 2)} y={y - lift - 53} color={color} size={gap * (b - a) > 96 ? 14 : 12.5}>
          {gap * (b - a) > 96 ? `${k} ${k === 1 ? "doubling" : "doublings"}` : `${k}`}
        </LineText>
      </>
    );
  return (
    <g pointerEvents="none">
      {range(0, total - 1).map((i) => (
        <g key={i} style={{ opacity: i < done ? 1 : 0.22 }}>
          <path d={arc(i)} style={{ fill: "none", stroke: cssVar("vector"), strokeWidth: 2 }} />
          <text x={X(i + 0.5)} y={y - 9 - lift - 12} fontSize={12.5} textAnchor="middle" dominantBaseline="central" style={{ fill: cssVar("vector") }}>
            ×2
          </text>
        </g>
      ))}
      {part > 1e-9 && done < total && <LineDot x={X(done) + 4 + part * (gap - 8)} y={y - 9 - 4 * lift * part * (1 - part)} color="vector" r={5} />}
      {range(0, total).map((i) => (
        <g key={i} style={{ opacity: i <= done ? 1 : 0.22 }}>
          <LineDot x={X(i)} y={y} color={i <= split ? "output" : "area"} r={6} />
          {i <= done && (
            <LineText x={X(i)} y={y + 21} size={13.5}>
              {2 ** i}
            </LineText>
          )}
        </g>
      ))}
      {groupLabel(0, split, split, "output")}
      {groupLabel(split, total, rest, "area")}
      {done === total && (
        <>
          <path d={brace(0, total, y + 36, -1)} style={{ fill: "none", stroke: "var(--el-fg)", strokeWidth: 2 }} />
          <LineText x={X(total / 2)} y={y + 60}>{`${total} doublings`}</LineText>
        </>
      )}
      <Caption x={f.left + f.width / 2} y={f.top + 22} size={19}>
        {done === total ? (
          <>
            2<Ink color="output">{sup(split)}</Ink> · 2<Ink color="area">{sup(rest)}</Ink> = 2{sup(total)} = {2 ** total}
          </>
        ) : (
          <>
            2{sup(done)} = {2 ** done}
          </>
        )}
      </Caption>
    </g>
  );
}

/** One whole step, taken as two equal half steps. */
function Half({ state }: { state: GrowthState }) {
  const f = usePixelFrame();
  const { half: g, root } = state;
  const left = f.left + 40;
  const right = f.right - 40;
  const base = f.bottom - 36;
  const ceiling = f.top + 62;
  const X = (t: number) => left + 24 + t * (right - left - 48);
  const Y = (v: number) => base - (v / 2.3) * (base - ceiling);
  const square = squareOfHalf(state);
  const points: { t: number; v: number; step: string; text: ReactNode }[] = [
    { t: 0, v: 1, step: "0", text: "1" },
    { t: 0.5, v: g, step: "1/2", text: root ? "√2 ≈ 1.414" : halfText(state) },
    { t: 1, v: root ? 2 : g * g, step: "1", text: root ? "2" : `${square.rel === "≈" ? "≈ " : ""}${square.decimal}` },
  ];
  const w = Math.min(92, (right - left) * 0.27);
  return (
    <g pointerEvents="none">
      <line x1={left - 24} x2={right + 24} y1={Y(2)} y2={Y(2)} style={{ stroke: "var(--el-fg)", strokeWidth: 1.5, strokeDasharray: "6 4" }} />
      <LineText x={left - 22} y={Y(2) - 11} anchor="start" size={13}>
        2, after a whole step
      </LineText>
      {points.map((p) => (
        <g key={p.step}>
          <rect x={X(p.t) - w / 2} y={Y(p.v)} width={w} height={base - Y(p.v)} style={{ fill: cssVar("output"), fillOpacity: 0.3, stroke: cssVar("output"), strokeWidth: 1.5 }} />
          <text x={X(p.t)} y={base + 14} fontSize={13} textAnchor="middle" dominantBaseline="central" style={{ fill: cssVar("input") }}>
            {p.step}
          </text>
        </g>
      ))}
      {root && (
        <path
          d={Array.from({ length: 61 }, (_, i) => `${i ? "L" : "M"}${X(i / 60).toFixed(1)} ${Y(2 ** (i / 60)).toFixed(1)}`).join("")}
          style={{ fill: "none", stroke: cssVar("output"), strokeWidth: 3 }}
        />
      )}
      {points.map((p) => (
        <LineText key={p.step} x={X(p.t)} y={Y(p.v) + 16} color="output" size={14}>
          {p.text}
        </LineText>
      ))}
      {[0.25, 0.75].map((t) => (
        <LineText key={t} x={X(t)} y={base - 26} color="vector">
          × {halfText(state)}
        </LineText>
      ))}
      <line x1={left - 24} x2={right + 24} y1={base} y2={base} style={{ stroke: INK, strokeWidth: 2 }} />
      <Caption x={f.left + f.width / 2} y={f.top + 22} size={18}>
        <Ink color="vector">{halfText(state)}</Ink> × <Ink color="vector">{halfText(state)}</Ink> {root ? "=" : square.rel} <Ink color="output">{root ? "2" : square.decimal}</Ink>
      </Caption>
      <text x={f.left + f.width / 2} y={f.bottom - 8} fontSize={12} textAnchor="middle" dominantBaseline="central" style={{ fill: INK }}>
        steps
      </text>
    </g>
  );
}

function describe(s: GrowthState): string {
  const done = stepsDone(s);
  if (s.view === "chain") {
    const total = s.split + s.rest;
    const at = Math.min(done, total);
    return `A chain of ${total} doublings, starting at 1. After ${at} of them: ${2 ** at}`;
  }
  if (s.view === "half") return s.root ? "Two half steps, each times the square root of 2, take 1 to exactly 2" : `Two half steps, each times ${halfText(s)}, take 1 to ${squareOfHalf(s).full.replace("≈", "about")}. A whole step should give 2`;
  if (s.from < 0) return `Bars for the powers of 2, from step ${firstShown(s)} to step ${done}. The first bar is ${powerOfTwo(firstShown(s))}`;
  const v = valueText(s, done);
  const race = s.line > 0 ? ` The straight line is at ${lineText(s, done)}. ${compareBig(valueAt(s, done), lineAt(s, done)) > 0 ? "Multiplying is ahead" : "The line is ahead"}` : "";
  return `Bars that start at ${s.money ? "1 cent" : decimal(s.start)} and are multiplied by ${decimal(s.factor)} at every step. After ${done} ${s.unit}: ${v.rel === "≈" ? "about " : ""}${v.text}.${race}`;
}

export function Visual({ state }: Props) {
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.7} minHeight={240} maxHeight={420} label={describe(state)} testId="growth-main">
      {state.view === "chain" ? <Chain state={state} /> : state.view === "half" ? <Half state={state} /> : <Bars state={state} />}
    </MafsFrame>
  );
}
