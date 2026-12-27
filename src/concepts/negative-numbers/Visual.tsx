"use client";

import { Caption, Guide, Ink, LineDot, LineText, StepArrow } from "@/components/NumberLine";
import { MafsFrame } from "@/components/MafsFrame";
import { DotRows, LineAxis } from "@/components/NumberLineDots";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame } from "@/lib/hooks/usePixelFrame";
import { cssVar } from "@/lib/palette";
import { MAX, PATTERN, TEMPS, inner, moved, num, result, statement, temperature, whenText, type NegControl, type NegState, type Reach } from "./math";

type Props = ConceptViewProps<NegState, NegControl>;

const EVERY: Record<Reach, number> = { 6: 1, 10: 2, 20: 5, 100: 25 };
const viewOf = (reach: Reach): [number, number] => (reach === 6 ? [-6.7, 6.7] : [-reach * 1.06, reach * 1.06]);
const degrees = (t: number) => `${num(t)} °C`;

/** An upright number line with the temperature on it, and the clock next to it when there is one. */
function Thermometer({ state }: { state: NegState }) {
  const f = usePixelFrame();
  const clock = state.view === "clock";
  const t = clock ? temperature(state.hours) : state.a;
  const [lo, hi] = TEMPS;
  const top = f.top + 20;
  const bottom = f.bottom - 14;
  const Y = (v: number) => bottom - ((v - lo) / (hi - lo)) * (bottom - top);
  const x = f.left + f.width * (clock ? 0.3 : 0.4);
  const ticks = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const tubes = 9;
  return (
    <g pointerEvents="none">
      <rect x={x - tubes / 2} y={top - 8} width={tubes} height={bottom - top + 16} rx={tubes / 2} style={{ fill: "var(--el-border)" }} />
      <rect x={x - tubes / 2} y={Y(t)} width={tubes} height={bottom + 8 - Y(t)} rx={tubes / 2} style={{ fill: cssVar("output"), fillOpacity: 0.45 }} />
      {ticks.map((v) => (
        <g key={v}>
          <line x1={x - 16} x2={x - 8} y1={Y(v)} y2={Y(v)} style={{ stroke: "var(--mafs-origin-color)", strokeWidth: 1.5 }} />
          <LineText x={x - 22} y={Y(v)} anchor="end" size={13} weight={v === 0 ? 700 : 400}>
            {num(v)}
          </LineText>
        </g>
      ))}
      <line x1={x - 16} x2={f.right - 16} y1={Y(0)} y2={Y(0)} style={{ stroke: "var(--mafs-origin-color)", strokeWidth: 1.25, strokeDasharray: "3 4" }} />
      <LineDot x={x} y={Y(t)} color="output" r={8} />
      {clock ? (
        <>
          {state.hours !== 0 && (
            <>
              <circle cx={x} cy={Y(-3)} r={5} style={{ fill: "none", stroke: cssVar("point"), strokeWidth: 2 }} />
              <LineText x={x + 18} y={Y(-3)} anchor="start" size={13} weight={400}>
                now: −3 °C
              </LineText>
            </>
          )}
          {/* The label leaves the "now" line free when the two are close. */}
          <LineText x={x + 18} y={Math.abs(t + 3) < 1.2 && state.hours !== 0 ? Y(t) + (t > -3 ? -10 : 10) : Y(t)} anchor="start" color="output" size={15}>
            {whenText(state.hours)}: {degrees(t)}
          </LineText>
        </>
      ) : (
        <LineText x={x + 18} y={Y(t) + (t === 0 ? -13 : 0)} anchor="start" color="output" size={16}>
          {degrees(t)}
        </LineText>
      )}
    </g>
  );
}

/** Adding and subtracting: an arrow to a, then a second one from its tip. */
function Walk({ state }: { state: NegState }) {
  const { a, b, op, walk, reach } = state;
  const view = viewOf(reach);
  const f = usePixelFrame(view);
  const X = (v: number) => f.left + ((v - view[0]) / (view[1] - view[0])) * f.width;
  const y = Math.min(f.bottom - 52, f.top + Math.max(170, f.height * 0.68));
  const yA = y - 34;
  const yB = y - 84;
  const change = op === "add" ? b : -b;
  const r = a + change;
  const tip = a + change * walk;
  const middle = (from: number, to: number) => Math.min(f.right - 46, Math.max(f.left + 46, X((from + to) / 2)));
  const off = Math.abs(r) > reach;
  return (
    <>
      <LineAxis view={view} every={EVERY[reach]} y={y} drop={18} format={num} />
      <Guide x={X(0)} y1={yA} y2={y} />
      <Guide x={X(a)} y1={yB} y2={yA} />
      {walk === 1 && !off && <Guide x={X(r)} y1={yB} y2={y} />}
      <StepArrow x1={X(0)} x2={X(a)} y={yA} color="input" />
      <StepArrow x1={X(a)} x2={X(tip)} y={yB} color="vector" />
      <LineText x={middle(0, a)} y={yA - 15} color="input">
        a = {num(a)}
      </LineText>
      <LineText x={middle(a, r)} y={yB - 15} color="vector">
        {op === "add" ? `add ${num(b)}` : `take away ${num(b)}`}
      </LineText>
      {walk === 1 && !off && <LineDot x={X(r)} y={y} color="output" r={8} />}
      <Caption x={f.left + f.width / 2} y={f.top + 24}>
        <Ink color="input">{num(a)}</Ink> {op === "add" ? "+" : "−"} <Ink color="vector">{inner(b)}</Ink>
        {walk === 1 && (
          <>
            {" "}= <Ink color="output">{num(r)}</Ink>
            {off && ", off this line"}
          </>
        )}
      </Caption>
    </>
  );
}

/** Two numbers and the distance between them. */
function Gap({ state, update, isEnabled }: Props) {
  const { a, b, reach } = state;
  const view = viewOf(reach);
  const f = usePixelFrame(view);
  const X = (v: number) => f.left + ((v - view[0]) / (view[1] - view[0])) * f.width;
  const y = Math.min(f.bottom - 62, f.top + Math.max(170, f.height * 0.68));
  const bar = y - 46;
  const steps = Math.abs(b - a);
  const lo = Math.min(a, b);
  return (
    <>
      <LineAxis view={view} every={EVERY[reach]} y={y} drop={18} format={num} />
      <Guide x={X(a)} y1={bar} y2={y - 8} />
      <Guide x={X(b)} y1={bar} y2={y - 8} />
      {steps > 0 && <line x1={X(a)} x2={X(b)} y1={bar} y2={bar} style={{ stroke: cssVar("output"), strokeWidth: 4 }} />}
      {Array.from({ length: steps + 1 }, (_, i) => (
        <line key={i} x1={X(lo + i)} x2={X(lo + i)} y1={bar - 6} y2={bar + 6} style={{ stroke: cssVar("output"), strokeWidth: 2 }} />
      ))}
      <LineText x={Math.min(f.right - 40, Math.max(f.left + 40, X((a + b) / 2)))} y={bar - 19} color="output" size={15}>
        {steps} apart
      </LineText>
      <DotRows
        rows={[
          { id: "a", name: "Number a,", values: [a], color: "input" },
          { id: "b", name: "Number b,", values: [b], color: "vector" },
        ]}
        y={y}
        lift={0}
        room={40}
        range={[-MAX, MAX]}
        step={1}
        describe={num}
        onMove={isEnabled("drag") ? (row, _i, v) => update(row === "a" ? { a: v } : { b: v }) : undefined}
      />
      <LineText x={X(a)} y={y + 36} color="input">a</LineText>
      {a !== b && <LineText x={X(b)} y={y + 36} color="vector">b</LineText>}
      <Caption x={f.left + f.width / 2} y={f.top + 24}>
        |<Ink color="vector">{num(b)}</Ink> − <Ink color="input">{inner(a)}</Ink>| = <Ink color="output">{steps}</Ink>
      </Caption>
    </>
  );
}

const MARKS = [-3, -2, -1, 1, 2, 3];

/** Multiplying: every number on the line moves to a times its place. A negative factor turns the line around 0. */
function Multiply({ state }: { state: NegState }) {
  const { a, b, reach, times } = state;
  const view = viewOf(reach);
  const f = usePixelFrame(view);
  const unit = f.width / (view[1] - view[0]);
  const x0 = f.left + f.width / 2;
  const y0 = f.top + 40 + (f.height - 62) / 2;
  const at = (v: number): [number, number] => {
    const [along, up] = moved(v, a, times);
    return [x0 + along * unit, y0 - up * unit];
  };
  const inside = ([x, y]: [number, number]) => x > f.left + 6 && x < f.right - 6 && y > f.top - 6 && y < f.bottom + 6;
  const settled = Number.isInteger(times);
  const final = b * a ** Math.floor(times);
  const off = Math.abs(final) > reach;
  // Close marks would cover each other: on the long lines only b is followed.
  const marks = unit >= 13 ? MARKS.filter((v) => v !== b) : [];
  const line = [at(-3.5), at(3.5)];
  const path = (r: number) => `M${x0 + r} ${y0}A${r} ${r} 0 0 0 ${x0 - r} ${y0}A${r} ${r} 0 0 0 ${x0 + r} ${y0}`;
  const bAt = at(b);
  return (
    <>
      <LineAxis view={view} every={EVERY[reach]} y={y0} drop={22} format={num} />
      {a === -1 && b !== 0 && times > 0 && <path d={path(Math.abs(b) * unit)} style={{ fill: "none", stroke: cssVar("vector"), strokeWidth: 1.25, strokeDasharray: "4 5", strokeOpacity: 0.6 }} pointerEvents="none" />}
      {marks.length > 0 && <line x1={line[0][0]} y1={line[0][1]} x2={line[1][0]} y2={line[1][1]} style={{ stroke: cssVar("input"), strokeWidth: 3, strokeOpacity: 0.55 }} pointerEvents="none" />}
      <LineDot x={x0} y={y0} r={5} />
      {marks.map((v) => ({ v, p: at(v) })).filter(({ p }) => inside(p)).map(({ v, p }) => (
        <g key={v} opacity={0.75}>
          <LineDot x={p[0]} y={p[1]} color="input" r={unit > 20 ? 10 : 7} mark={num(v)} />
        </g>
      ))}
      {inside(bAt) && <LineDot x={bAt[0]} y={bAt[1]} color="vector" r={12} mark={num(b)} />}
      <Caption x={x0} y={f.top + 22}>
        {times > 1 ? (
          <>
            <Ink color="input">{inner(a)}</Ink> × <Ink color="input">{inner(a)}</Ink> × <Ink color="vector">{inner(b)}</Ink>
            {times === 2 && <> = <Ink color="output">{num(final)}</Ink></>}
          </>
        ) : (
          <>
            <Ink color="input">{inner(a)}</Ink> × <Ink color="vector">{inner(b)}</Ink>
            {times === 1 && <> = <Ink color="output">{num(final)}</Ink></>}
          </>
        )}
        {settled && times > 0 && off && ", off this line"}
      </Caption>
      {settled && times > 0 && !off && (
        <LineText x={Math.min(f.right - 60, Math.max(f.left + 60, x0 + final * unit))} y={y0 - 26} color="output">
          {num(b)} is at {num(final)}
        </LineText>
      )}
    </>
  );
}

/** 3 × b, 2 × b, 1 × b, … one below the other. */
function Pattern({ state }: { state: NegState }) {
  const { b, rows } = state;
  const f = usePixelFrame();
  const left = f.left + 128;
  const right = f.right - 16;
  const span = 9;
  const X = (v: number) => left + ((v + span) / (2 * span)) * (right - left);
  const top = f.top + 20;
  const gap = Math.min(60, (f.height - 56) / (PATTERN.length - 1));
  const bottom = top + gap * (PATTERN.length - 1);
  const ticks = [-9, -6, -3, 0, 3, 6, 9];
  return (
    <g pointerEvents="none">
      {ticks.map((v) => (
        <g key={v}>
          <line x1={X(v)} x2={X(v)} y1={top - 10} y2={bottom + 10} style={{ stroke: v === 0 ? "var(--mafs-origin-color)" : "var(--el-border)", strokeWidth: v === 0 ? 1.75 : 1 }} />
          <LineText x={X(v)} y={bottom + 22} size={12} weight={400}>
            {num(v)}
          </LineText>
        </g>
      ))}
      {PATTERN.slice(0, rows).map((n, i) => {
        const y = top + i * gap;
        const p = result("mul", n, b);
        const color = n < 0 ? "output" : "input";
        return (
          <g key={n}>
            <text x={f.left + 14} y={y} fontSize={14} fontWeight={600} dominantBaseline="central" style={{ fill: cssVar(color) }}>
              {num(n)} × {inner(b)} = {num(p)}
            </text>
            {p !== 0 && <StepArrow x1={X(0)} x2={X(p)} y={y} color={color} />}
            {p === 0 && <LineDot x={X(0)} y={y} color={color} r={5} />}
          </g>
        );
      })}
    </g>
  );
}

function describe(s: NegState): string {
  if (s.view === "thermo") return `A thermometer at ${degrees(s.a)}`;
  if (s.view === "clock") return `A thermometer with a clock. ${whenText(s.hours)}: ${degrees(temperature(s.hours))}. The temperature falls by 2 degrees every hour`;
  if (s.view === "pattern") return `Products one below the other: ${PATTERN.slice(0, s.rows).map((n) => statement("mul", n, s.b)).join(", ")}`;
  if (s.op === "gap") return `A number line with a at ${num(s.a)} and b at ${num(s.b)}, ${result("gap", s.a, s.b)} apart`;
  if (s.op === "mul") return `A number line whose numbers move to ${num(s.a)} times their place. ${statement("mul", s.a, s.b)}`;
  return `A number line with an arrow from 0 to ${num(s.a)} and a second arrow from there. ${statement(s.op, s.a, s.b)}`;
}

export function Visual(props: Props) {
  const { state } = props;
  const onLine = state.view === "line";
  return (
    <MafsFrame viewBox={{ x: onLine ? viewOf(state.reach) : [0, 1], y: [0, 1] }} ratio={0.72} minHeight={240} maxHeight={380} label={describe(state)} testId="neg-main">
      {state.view === "pattern" ? <Pattern state={state} /> : !onLine ? <Thermometer state={state} /> : state.op === "gap" ? <Gap {...props} /> : state.op === "mul" ? <Multiply state={state} /> : <Walk state={state} />}
    </MafsFrame>
  );
}
