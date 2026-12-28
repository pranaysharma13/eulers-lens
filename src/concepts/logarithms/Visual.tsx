"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { Caption, Ink, LineDot, LineText, StepArrow } from "@/components/NumberLine";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame, type PixelFrame } from "@/lib/hooks/usePixelFrame";
import { cssVar, type PaletteName } from "@/lib/palette";
import { AB_RANGE, BASES, CHAIN, MICRO, MILLION, doublingsTo, group, isSet, logX, productText, stepsDone, tenths, xText, type LogControl, type LogState } from "./math";

type Props = ConceptViewProps<LogState, LogControl>;

const INK = "var(--mafs-origin-color)";
const LOG2 = Math.log10(2);
const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const width = (text: string, size: number) => text.length * size * 0.6;

/** Takes the numbers in order of importance and keeps those whose text has room. */
function roomy(items: readonly { x: number; text: string }[], size: number, gap = 5) {
  const kept: { x: number; text: string }[] = [];
  for (const it of items) if (kept.every((k) => Math.abs(k.x - it.x) >= (width(k.text, size) + width(it.text, size)) / 2 + gap)) kept.push(it);
  return kept;
}

/** 1, 10, 100, … first, then the 2s and 5s, and so on. */
function marksOf(from: number, to: number): number[] {
  const powers = range(from, to).map((k) => 10 ** k);
  return [...powers, ...[2, 5, 3, 4, 6, 8, 7, 9].flatMap((d) => powers.slice(0, -1).map((p) => d * p))];
}
const plain = (v: number) => group(String(Number(v.toPrecision(6))));

const SMALL = 11;
interface Line {
  x: number;
  color: PaletteName;
}
/** The numbers of a ruler. A line that crosses it hides its neighbors; a number exactly at the line is printed in its color. */
function numbersOf(x: (v: number) => number, marks: readonly number[], lines: readonly Line[]) {
  const at = (px: number) => lines.find((l) => Math.abs(l.x - px) < 0.5);
  const all = marks.map((v) => ({ x: x(v), text: plain(v) }));
  const hit = all.filter((m) => at(m.x));
  return roomy([...hit, ...all.filter((m) => !at(m.x))], SMALL, 3)
    .map((m) => ({ ...m, on: at(m.x) }))
    .filter((m) => m.on || lines.every((l) => Math.abs(l.x - m.x) > width(m.text, SMALL) / 2 + 4));
}
/** An upright line that leaves a gap around a number in its way. */
function Cut({ x, from, to, gaps, color, w }: { x: number; from: number; to: number; gaps: readonly number[]; color: string; w: number }) {
  const stops = [from, ...gaps.flatMap((g) => [g - 9, g + 9]), to];
  return (
    <>
      {range(0, gaps.length).map(
        (i) => stops[2 * i + 1] > stops[2 * i] && <line key={i} x1={x} x2={x} y1={stops[2 * i]} y2={stops[2 * i + 1]} style={{ stroke: color, strokeWidth: w }} />,
      )}
    </>
  );
}

/** The marks of a log ruler along one edge. dir −1: they stand on the edge. dir 1: they hang from it. */
function LogMarks({ x, y, dir, decades, labels = true, lines = [] }: { x: (v: number) => number; y: number; dir: 1 | -1; decades: readonly [number, number]; labels?: boolean; lines?: readonly Line[] }) {
  const marks = marksOf(decades[0], decades[1]);
  const isPower = (v: number) => Math.abs(Math.log10(v) - Math.round(Math.log10(v))) < 1e-9;
  return (
    <>
      {marks.map((v) => (
        <line key={v} x1={x(v)} x2={x(v)} y1={y} y2={y + dir * (isPower(v) ? 13 : 8)} style={{ stroke: INK, strokeWidth: isPower(v) ? 1.75 : 1 }} />
      ))}
      {labels &&
        numbersOf(x, marks, lines).map((m) => (
          <text key={m.text} x={m.x} y={y + dir * 22} fontSize={m.on ? 13 : SMALL} fontWeight={m.on ? 700 : 400} textAnchor="middle" dominantBaseline="central" style={{ fill: m.on ? cssVar(m.on.color) : INK }}>
            {m.text}
          </text>
        ))}
    </>
  );
}

function Band({ x, y, w, h, color }: { x: number; y: number; w: number; h: number; color: PaletteName }) {
  return <rect x={x} y={y} width={w} height={h} rx={5} style={{ fill: cssVar(color), fillOpacity: 0.1, stroke: cssVar(color), strokeWidth: 1.5 }} />;
}

const Middle = ({ f, children, size }: { f: PixelFrame; children: ReactNode; size?: number }) => (
  <Caption x={f.left + f.width / 2} y={f.top + 22} size={size}>
    {children}
  </Caption>
);

/** Equal hops of ×2 along a line, with the doublings counted. */
function Hops({ state }: { state: LogState }) {
  const f = usePixelFrame();
  const chain = state.view === "chain";
  const left = f.left + 26;
  const right = f.right - 26;
  const y = f.top + f.height * 0.56;
  // One step is one doubling long. On the ruler that is log 2 of the way from 1 to 10.
  const step = chain ? (right - left) / CHAIN : ((right - left) * LOG2) / (state.zoom * 1.03);
  const X = (i: number) => left + i * step;
  const done = stepsDone(state);
  const part = state.n - done;
  const lift = Math.min(f.height * 0.15, step * 0.5);
  const past = (v: number) => v > right + 1;
  const labels = roomy(range(0, done).reverse().map((i) => ({ x: X(i), text: String(2 ** i) })), 13, 4);
  const ends = range(0, 3).filter((k) => !past(left + (k * step) / LOG2));
  const target = state.zoom < 1.5 ? 10 : 1000;
  return (
    <g pointerEvents="none">
      <line x1={left - 8} x2={right + 12} y1={y} y2={y} style={{ stroke: INK, strokeWidth: 2 }} />
      {range(0, (chain ? CHAIN : done + (part > 1e-9 ? 1 : 0)) - 1).map((i) =>
        past(X(i + 1)) ? null : (
          <g key={i} style={{ opacity: i < done ? 1 : 0.22 }}>
            <path d={`M${X(i)} ${y - 6}Q${X(i + 0.5)} ${y - 6 - 2 * lift} ${X(i + 1)} ${y - 6}`} style={{ fill: "none", stroke: cssVar("vector"), strokeWidth: 2 }} />
            <text x={X(i + 0.5)} y={y - lift - 17} fontSize={12.5} textAnchor="middle" dominantBaseline="central" style={{ fill: cssVar("vector") }}>
              ×2
            </text>
          </g>
        ),
      )}
      {part > 1e-9 && !past(X(state.n)) && <LineDot x={X(state.n)} y={y - 6 - 4 * lift * part * (1 - part)} color="vector" r={5} />}
      {range(0, done).map((i) => !past(X(i)) && <LineDot key={i} x={X(i)} y={y} color="output" r={5} />)}
      {labels
        .filter((l) => !past(l.x))
        .map((l) => (
          <LineText key={l.text} x={l.x} y={y + 19} color="output" size={13}>
            {l.text}
          </LineText>
        ))}
      {chain
        ? range(0, CHAIN).map((i) => (
            <text key={i} x={X(i)} y={y + 44} fontSize={13} textAnchor="middle" dominantBaseline="central" style={{ fill: cssVar("input"), opacity: i <= done ? 1 : 0.35, fontWeight: i === done ? 700 : 400 }}>
              {i}
            </text>
          ))
        : ends.map((k) => (
            <g key={k}>
              <Cut x={left + (k * step) / LOG2} from={y - 13} to={y + 34} gaps={[y + 19]} color="var(--el-fg)" w={1.75} />
              <LineText x={left + (k * step) / LOG2} y={y + 45} size={14}>
                {plain(10 ** k)}
              </LineText>
            </g>
          ))}
      {chain && (
        <text x={(left + right) / 2} y={y + 64} fontSize={12} textAnchor="middle" dominantBaseline="central" style={{ fill: INK }}>
          doublings
        </text>
      )}
      <Middle f={f}>
        {chain ? (
          <>
            log<Ink color="vector">₂</Ink> <Ink color="output">{2 ** done}</Ink> = <Ink color="input">{done}</Ink>
          </>
        ) : (
          <>
            2<Ink color="input">{done === 10 ? "¹⁰" : ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"][done]}</Ink> = <Ink color="output">{2 ** done}</Ink>
            {(done === 3 && target === 10) || done === 10 ? `, ${done === 3 ? "just short of 10" : "just past 1000"}` : ""}
          </>
        )}
      </Middle>
    </g>
  );
}

/** The doubling curve, read from the height to the number of doublings. */
function Curve({ state }: { state: LogState }) {
  const f = usePixelFrame();
  const left = f.left + 40;
  const right = f.right - 18;
  const base = f.bottom - 38;
  const ceiling = f.top + 46;
  const X = (t: number) => left + (t / 4) * (right - left);
  const Y = (v: number) => base - (v / 16) * (base - ceiling);
  const l = doublingsTo(state.h);
  const height = state.h / 10;
  const curve = range(0, 80).map((i) => `${i ? "L" : "M"}${X(i / 20).toFixed(1)} ${Y(2 ** (i / 20)).toFixed(1)}`).join("");
  const guide = { stroke: "var(--el-fg)", strokeWidth: 1.75, strokeDasharray: "5 4" };
  return (
    <g pointerEvents="none">
      {[0, 4, 8, 12, 16].map((v) => (
        <g key={v}>
          <line x1={left} x2={right} y1={Y(v)} y2={Y(v)} style={{ stroke: v ? "var(--el-border)" : INK, strokeWidth: v ? 1 : 2 }} />
          {Math.abs(Y(v) - Y(height)) >= 15 && (
            <text x={left - 8} y={Y(v)} fontSize={12} textAnchor="end" dominantBaseline="central" style={{ fill: INK }}>
              {v}
            </text>
          )}
        </g>
      ))}
      <line x1={left} x2={left} y1={base} y2={ceiling} style={{ stroke: INK, strokeWidth: 1.5 }} />
      {range(0, 4).map((t) => (
        <g key={t}>
          <line x1={X(t)} x2={X(t)} y1={base} y2={base + 5} style={{ stroke: INK, strokeWidth: 1.5 }} />
          {Math.abs(X(t) - X(l.value)) >= 24 && (
            <text x={X(t)} y={base + 15} fontSize={12} textAnchor="middle" dominantBaseline="central" style={{ fill: INK }}>
              {t}
            </text>
          )}
        </g>
      ))}
      <path d={curve} style={{ fill: "none", stroke: cssVar("output"), strokeWidth: 3 }} />
      <line x1={left} x2={X(l.value)} y1={Y(height)} y2={Y(height)} style={guide} />
      <line x1={X(l.value)} x2={X(l.value)} y1={Y(height)} y2={base} style={guide} />
      <LineDot x={X(l.value)} y={Y(height)} color="output" />
      <LineText x={left - 8} y={Y(height)} anchor="end" color="output" size={13}>
        {tenths(state.h)}
      </LineText>
      <LineText x={X(l.value)} y={base + 15} color="input" size={13}>
        {l.text}
      </LineText>
      <text x={(left + right) / 2} y={base + 31} fontSize={12} textAnchor="middle" dominantBaseline="central" style={{ fill: INK }}>
        doublings
      </text>
      <Middle f={f}>
        log<Ink color="vector">₂</Ink> <Ink color="output">{tenths(state.h)}</Ink> {l.rel} <Ink color="input">{l.text}</Ink>
      </Middle>
    </g>
  );
}

/** An ordinary ruler from 0 to 1000 above, and below it the ruler whose marks move to equal steps for equal factors. */
function Rulers({ state }: { state: LogState }) {
  const f = usePixelFrame();
  const left = f.left + 22;
  const right = f.right - 26;
  const w = right - left;
  const top = f.top + f.height * 0.24;
  const low = f.top + f.height * 0.74;
  const flat = (v: number) => left + (v / 1000) * w;
  const X = (v: number) => flat(v) * (1 - state.morph) + (left + (Math.log10(v) / 3) * w) * state.morph;
  const powers = [1, 10, 100, 1000];
  const minor = [2, 3, 4, 5, 6, 7, 8, 9].flatMap((d) => [d, 10 * d, 100 * d]);
  const set = isSet(state.morph);
  const labels = roomy([1000, 100, 10, 1].map((v) => ({ x: X(v), text: String(v) })), 14, 4);
  return (
    <g pointerEvents="none">
      <LineText x={left - 8} y={top - 24} anchor="start" size={12.5} weight={500}>
        ordinary ruler
      </LineText>
      <line x1={left} x2={right} y1={top} y2={top} style={{ stroke: INK, strokeWidth: 2 }} />
      {range(0, 10).map((i) => (
        <g key={i}>
          <line x1={flat(100 * i)} x2={flat(100 * i)} y1={top} y2={top + (i % 5 ? 7 : 11)} style={{ stroke: INK, strokeWidth: 1.25 }} />
          {i % 5 === 0 && (
            <text x={flat(100 * i)} y={top + 21} fontSize={12} textAnchor="middle" dominantBaseline="central" style={{ fill: INK }}>
              {100 * i}
            </text>
          )}
        </g>
      ))}
      {powers.map((v) => (
        <LineDot key={v} x={flat(v)} y={top} color="output" r={4.5} />
      ))}
      <LineText x={left - 8} y={low - (set ? 58 : 24)} anchor="start" size={12.5} weight={500}>
        {set ? "log ruler" : state.morph > 0 ? "marks on the move" : "the same ruler again"}
      </LineText>
      <line x1={left} x2={right} y1={low} y2={low} style={{ stroke: INK, strokeWidth: 2 }} />
      {minor.map((v) => (
        <line key={v} x1={X(v)} x2={X(v)} y1={low} y2={low + 7} style={{ stroke: INK, strokeWidth: 1, strokeOpacity: 0.7 }} />
      ))}
      {powers.map((v) => (
        <LineDot key={v} x={X(v)} y={low} color="output" r={5} />
      ))}
      {labels.map((m) => (
        <LineText key={m.text} x={m.x} y={low + 21} color="output">
          {m.text}
        </LineText>
      ))}
      {set &&
        [0, 1, 2].map((k) => {
          const x1 = X(10 ** k);
          const x2 = X(10 ** (k + 1));
          return (
            <g key={k}>
              <path d={`M${x1 + 3} ${low - 8}Q${(x1 + x2) / 2} ${low - 46} ${x2 - 3} ${low - 8}`} style={{ fill: "none", stroke: cssVar("vector"), strokeWidth: 2 }} />
              <LineText x={(x1 + x2) / 2} y={low - 38} color="vector" size={13}>
                ×10
              </LineText>
            </g>
          );
        })}
    </g>
  );
}

/** Three places for the 2. */
function Guess() {
  const f = usePixelFrame();
  const left = f.left + 28;
  const right = f.right - 28;
  const y = f.top + f.height * 0.55;
  const places = [
    { at: 1 / 9, name: "1/9" },
    { at: 1 / 3, name: "1/3" },
    { at: 1 / 2, name: "1/2" },
  ];
  return (
    <g pointerEvents="none">
      <line x1={left} x2={right} y1={y} y2={y} style={{ stroke: INK, strokeWidth: 2 }} />
      {[1, 10].map((v) => (
        <g key={v}>
          <line x1={v === 1 ? left : right} x2={v === 1 ? left : right} y1={y - 12} y2={y + 12} style={{ stroke: INK, strokeWidth: 2 }} />
          <LineText x={v === 1 ? left : right} y={y + 28} color="output" size={16}>
            {v}
          </LineText>
        </g>
      ))}
      {places.map((p) => (
        <g key={p.name}>
          <LineDot x={left + p.at * (right - left)} y={y} color="highlight" r={11} mark="?" />
          <LineText x={left + p.at * (right - left)} y={y - 28}>
            {p.name}
          </LineText>
        </g>
      ))}
      <Middle f={f}>Where does the 2 go?</Middle>
    </g>
  );
}

/** Two lengths on a log ruler: from 1 to a, and from 1 to b, laid end to end. */
function Sum({ state }: { state: LogState }) {
  const f = usePixelFrame();
  const left = f.left + 24;
  const right = f.right - 28;
  const unit = (right - left) / 2;
  const y = f.top + f.height * 0.72;
  const X = (v: number) => left + unit * Math.log10(v);
  const a = state.a / 10;
  const b = state.b / 10;
  const start = left + state.shift * (X(a) - left);
  const end = start + X(b) - left;
  const set = isSet(state.shift);
  const text = productText(state);
  const rows = [y - 32, y - 66];
  const over = (x1: number, x2: number, t: string) => Math.max(f.left + width(t, 13) / 2 + 6, Math.min(f.right - width(t, 13) / 2 - 6, (x1 + x2) / 2));
  return (
    <g pointerEvents="none">
      <line x1={left} x2={right} y1={y} y2={y} style={{ stroke: INK, strokeWidth: 2 }} />
      <LogMarks x={X} y={y} dir={1} decades={[0, 2]} />
      {[
        { x: X(a), from: rows[0] },
        ...(set ? [{ x: end, from: rows[1] }] : []),
      ].map((g, i) => (
        <line key={i} x1={g.x} x2={g.x} y1={g.from} y2={y} style={{ stroke: "var(--el-fg)", strokeWidth: 1.25, strokeDasharray: "3 4" }} />
      ))}
      <StepArrow x1={left} x2={X(a)} y={rows[0]} color="input" />
      <LineText x={over(left, X(a), `log ${tenths(state.a)}`)} y={rows[0] - 14} color="input" size={13}>
        log {tenths(state.a)}
      </LineText>
      <StepArrow x1={start} x2={end} y={rows[1]} color="vector" />
      <LineText x={over(start, end, `log ${tenths(state.b)}`)} y={rows[1] - 14} color="vector" size={13}>
        log {tenths(state.b)}
      </LineText>
      {set && (
        <>
          <LineDot x={end} y={y} color="output" r={6} />
          <LineText x={end} y={y + 42} color="output" size={16}>
            {text}
          </LineText>
        </>
      )}
      <Middle f={f}>
        {set ? (
          <>
            log <Ink color="input">{tenths(state.a)}</Ink> + log <Ink color="vector">{tenths(state.b)}</Ink> = log <Ink color="output">{text}</Ink>
          </>
        ) : (
          "Two lengths, laid end to end"
        )}
      </Middle>
    </g>
  );
}

interface HandleProps {
  label: string;
  value: number;
  text: string;
  /** Pixels for one factor of ten. */
  unit: number;
  onChange: (v: number) => void;
  focusBox: { x: number; y: number; w: number; h: number };
  testId: string;
  children: ReactNode;
}

/** A part of the slide rule that moves sideways: with a finger, the mouse or the arrow keys. The value is in tenths. */
function Handle({ label, value, text, unit, onChange, focusBox, testId, children }: HandleProps) {
  const start = useRef<{ x: number; log: number } | null>(null);
  const [active, setActive] = useState(false);
  // The focus frame is for the keyboard: a press with the finger or the mouse hides it.
  const [pressed, setPressed] = useState(false);
  const clamp = (v: number) => Math.min(AB_RANGE[1], Math.max(AB_RANGE[0], Math.round(v)));
  const px = (e: PointerEvent<SVGGElement>) => {
    const m = e.currentTarget.ownerSVGElement?.getScreenCTM();
    return m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).x : null;
  };
  const end = () => {
    if (!start.current) return;
    start.current = null;
    setActive(false);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const to: Partial<Record<string, number>> = { ArrowRight: value + 1, ArrowUp: value + 1, ArrowLeft: value - 1, ArrowDown: value - 1, PageUp: value + 10, PageDown: value - 10, Home: AB_RANGE[0], End: AB_RANGE[1] };
    const next = to[e.key];
    if (next === undefined) return;
    setPressed(false);
    e.preventDefault();
    e.stopPropagation();
    onChange(clamp(next));
  };
  return (
    <g
      className="mafs-movable-point"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={AB_RANGE[0] / 10}
      aria-valuemax={AB_RANGE[1] / 10}
      aria-valuenow={value / 10}
      aria-valuetext={text}
      data-testid={testId}
      style={{ cursor: active ? "grabbing" : "grab", touchAction: "none", outline: "none" }}
      onKeyDown={onKeyDown}
      onBlur={() => setPressed(false)}
      onPointerDown={(e) => {
        const x = px(e);
        if (e.button !== 0 || x === null) return;
        start.current = { x, log: Math.log10(value) };
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.focus({ preventScroll: true });
        e.preventDefault();
        e.stopPropagation();
        setActive(true);
        setPressed(true);
      }}
      onPointerMove={(e) => {
        const x = px(e);
        if (start.current && x !== null) onChange(clamp(10 ** (start.current.log + (x - start.current.x) / unit)));
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
    >
      {children}
      {!pressed && <rect className="mafs-movable-point-focus" x={focusBox.x} y={focusBox.y} width={focusBox.w} height={focusBox.h} rx={7} style={{ fill: "none", pointerEvents: "none" }} data-focus="" />}
    </g>
  );
}

function SlideRule({ state, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const left = f.left + 20;
  const right = f.right - 24;
  const unit = (right - left) / 2;
  const edge = f.top + f.height * 0.54;
  const h = Math.min(64, f.height * 0.18);
  const lower = (v: number) => left + unit * Math.log10(v);
  const a = state.a / 10;
  const b = state.b / 10;
  const offset = state.shift * unit * Math.log10(a);
  const upper = (v: number) => lower(v) + offset;
  const set = isSet(state.shift);
  const cursor = upper(b);
  const text = productText(state);
  const canA = isEnabled("a");
  const canB = isEnabled("b");
  const ones: Line[] = [{ x: upper(1), color: "input" }];
  const reading: Line[] = [{ x: cursor, color: "vector" }];
  const lowerLines: Line[] = [...ones, { x: cursor, color: "output" }];
  const gapsAt = (x: number) => [
    ...(marksOf(0, 1).some((v) => Math.abs(upper(v) - x) < 0.5) ? [edge - 22] : []),
    ...(marksOf(0, 2).some((v) => Math.abs(lower(v) - x) < 0.5) ? [edge + 22] : []),
  ];
  const slider = (
    <>
      <Band x={left - 7 + offset} y={edge - h} w={unit + 18} h={h} color="vector" />
      <LogMarks x={upper} y={edge} dir={-1} decades={[0, 1]} lines={reading} />
    </>
  );
  const glass = (
    <>
      <rect x={cursor - 22} y={edge - h - 34} width={44} height={2 * h + 34} style={{ fill: "transparent" }} />
      <Cut x={cursor} from={edge - h - 18} to={edge + h + 26} gaps={[...gapsAt(cursor), ...(set && cursor - upper(1) < 16 ? [edge + h + 18] : [])]} color="var(--el-fg)" w={2} />
      <LineDot x={cursor} y={edge - h - 18} color="vector" r={canB ? 7 : 5} />
      <LineText x={cursor} y={edge - h - 36} color="vector" size={16}>
        {tenths(state.b)}
      </LineText>
    </>
  );
  return (
    <g>
      <g pointerEvents="none">
        <Band x={left - 7} y={edge} w={2 * unit + 22} h={h} color="input" />
        <LogMarks x={lower} y={edge} dir={1} decades={[0, 2]} lines={lowerLines} />
      </g>
      {canA ? (
        <Handle label="Upper ruler: the place of its 1" value={state.a} text={`its 1 is at ${tenths(state.a)}`} unit={unit} onChange={(v) => update({ a: v, shift: 1 })} focusBox={{ x: left - 11 + offset, y: edge - h - 4, w: unit + 26, h: h + 6 }} testId="drag-a">
          {slider}
        </Handle>
      ) : (
        <g pointerEvents="none">{slider}</g>
      )}
      <g pointerEvents="none">
        <Cut x={upper(1)} from={edge - 13} to={edge + h + 8} gaps={gapsAt(upper(1)).filter((g) => g > edge)} color={cssVar("input")} w={2.5} />
        {set && (
          <LineText x={upper(1)} y={edge + h + 18} color="input" size={15}>
            {tenths(state.a)}
          </LineText>
        )}
      </g>
      {canB ? (
        <Handle label="Reading line: the number on the upper ruler" value={state.b} text={`at ${tenths(state.b)} on the upper ruler, ${text} on the lower ruler`} unit={unit} onChange={(v) => update({ b: v, shift: 1 })} focusBox={{ x: cursor - 18, y: edge - h - 48, w: 36, h: 2 * h + 78 }} testId="drag-b">
          {glass}
        </Handle>
      ) : (
        <g pointerEvents="none">{glass}</g>
      )}
      <g pointerEvents="none">
        {set && (
          <LineText x={Math.min(f.right - width(text, 17) / 2 - 4, cursor)} y={edge + h + 39} color="output" size={17}>
            {text}
          </LineText>
        )}
        <Middle f={f}>
          {set ? (
            <>
              <Ink color="input">{tenths(state.a)}</Ink> × <Ink color="vector">{tenths(state.b)}</Ink> = <Ink color="output">{text}</Ink>
            </>
          ) : (
            <>
              Slide the 1 to the <Ink color="input">{tenths(state.a)}</Ink>
            </>
          )}
        </Middle>
      </g>
    </g>
  );
}

const CENTS = ["1¢", "10¢", "$1", "$10", "$100", "$1000", "$10,000", "$100,000", "$1,000,000"];

/** Eight factors of ten above, the doublings they are worth below. */
function Million({ state }: { state: LogState }) {
  const f = usePixelFrame();
  const left = f.left + 18;
  const right = f.right - 14;
  const unit = (right - left) / 28;
  const X = (d: number) => left + d * unit;
  const ten = 1 / LOG2;
  const top = f.top + f.height * 0.42;
  const low = f.top + f.height * 0.74;
  const done = stepsDone(state);
  const all = done === MILLION;
  const now = X(state.n * ten);
  const lift = Math.min(18, ten * unit * 0.45);
  const total = done * ten;
  const labels = roomy(range(0, MILLION).filter((k) => k % 2 === 0).reverse().map((k) => ({ x: k === MILLION ? Math.min(X(k * ten), f.right - width(CENTS[k], 12) / 2 - 4) : X(k * ten), text: CENTS[k] })), 12, 3);
  return (
    <g pointerEvents="none">
      <line x1={left} x2={X(MILLION * ten)} y1={top} y2={top} style={{ stroke: INK, strokeWidth: 2 }} />
      {range(0, MILLION - 1).map((k) => (
        <g key={k} style={{ opacity: k < done ? 1 : 0.25 }}>
          <path d={`M${X(k * ten) + 2} ${top - 6}Q${X((k + 0.5) * ten)} ${top - 6 - 2 * lift} ${X((k + 1) * ten) - 2} ${top - 6}`} style={{ fill: "none", stroke: cssVar("vector"), strokeWidth: 2 }} />
          <text x={X((k + 0.5) * ten)} y={top - lift - 16} fontSize={12} textAnchor="middle" dominantBaseline="central" style={{ fill: cssVar("vector") }}>
            ×10
          </text>
        </g>
      ))}
      {range(0, MILLION).map((k) => (
        <LineDot key={k} x={X(k * ten)} y={top} color="output" r={4} />
      ))}
      {labels.map((m) => (
        <LineText key={m.text} x={m.x} y={top + 18} color="output" size={12}>
          {m.text}
        </LineText>
      ))}
      <line x1={left} x2={X(27.6)} y1={low} y2={low} style={{ stroke: INK, strokeWidth: 2 }} />
      <line x1={left} x2={now} y1={low} y2={low} style={{ stroke: cssVar("input"), strokeWidth: 5 }} />
      {range(0, 27).map((d) => (
        <line key={d} x1={X(d)} x2={X(d)} y1={low} y2={low + (d % 5 === 0 || d === 27 ? 11 : 7)} style={{ stroke: INK, strokeWidth: d === 27 ? 2.5 : 1.25 }} />
      ))}
      {[0, 5, 10, 15, 20, 27].map((d) => (
        <text key={d} x={X(d)} y={low + 22} fontSize={12.5} textAnchor="middle" dominantBaseline="central" style={{ fill: cssVar("input"), fontWeight: d === 27 ? 700 : 400 }}>
          {d}
        </text>
      ))}
      <text x={X(13.5)} y={low + 39} fontSize={12} textAnchor="middle" dominantBaseline="central" style={{ fill: INK }}>
        doublings
      </text>
      <line x1={now} x2={now} y1={top + (labels.length ? 28 : 6)} y2={low} style={{ stroke: "var(--el-fg)", strokeWidth: 1.5, strokeDasharray: "4 4" }} />
      <Middle f={f} size={16}>
        {done === 0 ? (
          "Start: 1 cent"
        ) : (
          <>
            {done} <Ink color="vector">× 10</Ink>: ≈ <Ink color="input">{Number(total.toPrecision(4))}</Ink> doublings{all ? ", so 27" : ""}
          </>
        )}
      </Middle>
    </g>
  );
}

/** One number on a log ruler, and below it the count for the chosen base. */
function One({ state }: { state: LogState }) {
  const f = usePixelFrame();
  const left = f.left + 24;
  const right = f.right - 30;
  const unit = (right - left) / 6;
  const X = (v: number) => left + unit * (Math.log10(v) + 2);
  const base = BASES[state.base];
  const per = Math.log10(base.value);
  const C = (k: number) => left + unit * (k * per + 2);
  const l = logX(state, state.base);
  const x = X(state.x / MICRO);
  const top = f.top + f.height * 0.42;
  const low = f.top + f.height * 0.76;
  const counts = range(Math.ceil(-2 / per - 1e-9), Math.floor(4 / per + 1e-9));
  const order = [0, ...counts.filter((k) => k !== 0 && k % 5 === 0), ...counts.filter((k) => k % 2 === 0 && k % 5 !== 0), ...counts.filter((k) => k % 2 !== 0 && k % 5 !== 0)];
  const near = (at: number, size: number, text: string, mark: string) => Math.abs(at - x) < (width(text, size) + width(mark, 14)) / 2 + 3;
  const name = xText(state);
  const inside = (text: string) => Math.max(f.left + width(text, 15) / 2 + 4, Math.min(f.right - width(text, 15) / 2 - 4, x));
  return (
    <g pointerEvents="none">
      <line x1={left - 8} x2={right + 8} y1={top} y2={top} style={{ stroke: INK, strokeWidth: 2 }} />
      <LogMarks x={X} y={top} dir={1} decades={[-2, 4]} labels={false} />
      {range(-2, 4).map((k) => {
        const text = plain(10 ** k);
        return (
          <text key={k} x={X(10 ** k)} y={top + 23} fontSize={11.5} textAnchor="middle" dominantBaseline="central" style={{ fill: INK }}>
            {text}
          </text>
        );
      })}
      <LineDot x={x} y={top} color="output" r={7} />
      <LineText x={inside(name)} y={top - 20} color="output" size={15}>
        {name}
      </LineText>
      <line x1={x} x2={x} y1={top + 32} y2={low - 8} style={{ stroke: "var(--el-fg)", strokeWidth: 1.5, strokeDasharray: "4 4" }} />
      <line x1={left - 8} x2={right + 8} y1={low} y2={low} style={{ stroke: INK, strokeWidth: 2 }} />
      <StepArrow x1={C(0)} x2={x} y={low - 9} color="input" />
      {counts.map((k) => (
        <line key={k} x1={C(k)} x2={C(k)} y1={low} y2={low + (k === 0 ? 11 : 7)} style={{ stroke: INK, strokeWidth: k === 0 ? 2 : 1.25 }} />
      ))}
      {roomy(order.map((k) => ({ x: C(k), text: k < 0 ? `−${-k}` : `${k}` })), 11.5, 5)
        .filter((m) => !near(m.x, 11.5, m.text, l.text))
        .map((m) => (
          <text key={m.text} x={m.x} y={low + 20} fontSize={11.5} textAnchor="middle" dominantBaseline="central" style={{ fill: INK }}>
            {m.text}
          </text>
        ))}
      <LineText x={inside(l.text)} y={low + 20} color="input" size={14}>
        {l.text}
      </LineText>
      <text x={f.left + f.width / 2} y={low + 39} fontSize={12} textAnchor="middle" dominantBaseline="central" style={{ fill: INK }}>
        factors of {base.text}
      </text>
      <Middle f={f}>
        <Ink color="vector">{base.name}</Ink> <Ink color="output">{name}</Ink> {l.rel} <Ink color="input">{l.text}</Ink>
      </Middle>
    </g>
  );
}

function describe(s: LogState): string {
  const n = stepsDone(s);
  switch (s.view) {
    case "chain":
      return `Equal hops along a line, each times 2. ${n} ${n === 1 ? "hop leads" : "hops lead"} from 1 to ${2 ** n}`;
    case "curve":
      return `The doubling curve. The height ${tenths(s.h)} belongs to ${doublingsTo(s.h).rel === "≈" ? "about " : ""}${doublingsTo(s.h).text} doublings`;
    case "rulers":
      return isSet(s.morph) ? "An ordinary ruler from 0 to 1000, and a log ruler on which 1, 10, 100 and 1000 are equally far apart" : "Two rulers from 0 to 1000. On an ordinary ruler 1, 10 and 100 are squeezed together at the left end";
    case "guess":
      return "A log ruler from 1 to 10, with question marks at one ninth, one third and half of the way";
    case "hops":
      return `A log ruler from 1 to ${s.zoom < 1.5 ? 10 : 1000}. ${n} doublings lead to ${2 ** n}`;
    case "sum":
    case "slide": {
      const [a, b] = [tenths(s.a), tenths(s.b)];
      if (!isSet(s.shift)) return s.view === "sum" ? `Two lengths on a log ruler, from 1 to ${a} and from 1 to ${b}` : `Two log rulers. The upper one slides until its 1 is at ${a}`;
      return s.view === "sum" ? `The lengths for ${a} and ${b}, laid end to end on a log ruler, end at ${productText(s)}` : `A slide rule. The 1 of the upper ruler is at ${a}. Below its ${b} is ${productText(s)}`;
    }
    case "million":
      return `${n} of 8 factors of ten on the way from 1 cent to 1 million dollars. Together they are ${n ? "about " : ""}${Number((n / LOG2).toPrecision(4))} doublings`;
    default: {
      const l = logX(s, s.base);
      return `The number ${xText(s)} on a log ruler. Its logarithm to the base ${s.base} is ${l.rel === "≈" ? "about " : ""}${l.text}`;
    }
  }
}

export function Visual(props: Props) {
  const { state } = props;
  const picture = () => {
    switch (state.view) {
      case "chain":
      case "hops":
        return <Hops state={state} />;
      case "curve":
        return <Curve state={state} />;
      case "rulers":
        return <Rulers state={state} />;
      case "guess":
        return <Guess />;
      case "sum":
        return <Sum state={state} />;
      case "slide":
        return <SlideRule {...props} />;
      case "million":
        return <Million state={state} />;
      default:
        return <One state={state} />;
    }
  };
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.62} minHeight={240} maxHeight={380} label={describe(state)} testId="log-main">
      {picture()}
    </MafsFrame>
  );
}
