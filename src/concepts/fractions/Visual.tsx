"use client";

import { MafsFrame } from "@/components/MafsFrame";
import { Caption, Guide, Ink, LineDot, LineText } from "@/components/NumberLine";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame, type PixelFrame } from "@/lib/hooks/usePixelFrame";
import { compareFractions } from "@/lib/math/exact";
import { fmt } from "@/lib/format";
import { cssVar, type PaletteName } from "@/lib/palette";
import { LO, combine, comparison, fullText, gapOf, gridOf, halfway, halvingWindow, raw, ratio, windowOf, working, type Frac, type FracControl, type FracState } from "./math";

type Props = ConceptViewProps<FracState, FracControl>;

/** Marks closer together than this many pixels are left out. */
const MIN_GAP = 4;
const INK = "var(--mafs-origin-color)";
const EDGE = 24;

interface Line {
  X: (v: number) => number;
  /** Pixels per 1. */
  unit: number;
  lo: number;
  hi: number;
  f: PixelFrame;
}

function lineOf(f: PixelFrame, [a, b]: [number, number]): Line {
  const unit = (f.width - 2 * EDGE) / (b - a);
  return { X: (v) => f.left + EDGE + (v - a) * unit, unit, lo: a - EDGE / unit, hi: b + EDGE / unit, f };
}

const seen = (l: Line, v: number) => v > l.lo && v < l.hi;
/** The whole numbers k with k·step in view. */
function marks(l: Line, step: number): number[] {
  const first = Math.ceil(l.lo / step - 1e-9);
  const last = Math.floor(l.hi / step + 1e-9);
  return Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => first + i);
}

const Tick = ({ x, y, up = 0, down = 6, color = INK, width = 1.5 }: { x: number; y: number; up?: number; down?: number; color?: string; width?: number }) => (
  <line x1={x} x2={x} y1={y - up} y2={y + down} style={{ stroke: color, strokeWidth: width }} />
);

const gridNumber = (k: number, d: number) => (k % d === 0 ? raw({ n: Math.abs(k / d), d: 1 }) : `${Math.abs(k)}/${d}`);

/** The line with its numbers: whole numbers, and closer up the shared grid (in parts of 1/grid) or decimals. */
function Axis({ l, y, grid }: { l: Line; y: number; grid?: number }) {
  const close = l.unit > 700;
  let numbers: { v: number; text: string }[];
  let minor: number[] = [];
  if (close && grid && l.unit / grid >= MIN_GAP) {
    const every = [1, 2, 5, 10, 20, 50].find((m) => (l.unit / grid) * m >= 54) ?? 100;
    numbers = marks(l, every / grid).map((k) => ({ v: (k * every) / grid, text: `${k < 0 ? "−" : ""}${gridNumber(k * every, grid)}` }));
  } else if (close) {
    // Powers of ten: 0.1, 0.01, …, with ten small marks in between.
    const digits = Math.max(1, Math.floor(Math.log10(l.unit / 44)));
    numbers = marks(l, 10 ** -digits).map((k) => ({ v: k / 10 ** digits, text: fmt(k / 10 ** digits, 6).text }));
    minor = marks(l, 10 ** -(digits + 1)).map((k) => k / 10 ** (digits + 1));
  } else numbers = marks(l, 1).map((k) => ({ v: k, text: fmt(k).text }));
  return (
    <g pointerEvents="none">
      <line x1={l.f.left + 4} x2={l.f.right - 4} y1={y} y2={y} style={{ stroke: INK, strokeWidth: 2 }} />
      {minor.map((v) => (
        <Tick key={v} x={l.X(v)} y={y} down={4} width={1} />
      ))}
      {numbers.map(({ v, text }) => {
        const x = l.X(v);
        const room = 3.6 * text.length;
        return (
          <g key={v}>
            <Tick x={x} y={y} down={8} />
            {x - room > l.f.left && x + room < l.f.right && (
              <LineText x={x} y={y + 20} size={12.5} weight={400}>
                {text}
              </LineText>
            )}
          </g>
        );
      })}
    </g>
  );
}

/** A piece of the line from a to b, cut into equal parts, with its name at the end. */
function Strip({ l, y, a, b, parts, color, name: full, short }: { l: Line; y: number; a: number; b: number; parts: number; color: PaletteName; name: string; short?: string }) {
  const H = 22;
  const clip = (x: number) => Math.min(l.f.right, Math.max(l.f.left, x));
  const [x1, x2] = [clip(l.X(Math.min(a, b))), clip(l.X(Math.max(a, b)))];
  const cut = Math.abs(b - a) / Math.max(1, parts);
  const cuts = cut * l.unit >= MIN_GAP ? Array.from({ length: Math.max(0, parts - 1) }, (_, i) => l.X(Math.min(a, b) + (i + 1) * cut)).filter((x) => x > l.f.left && x < l.f.right) : [];
  const right = l.X(Math.max(a, b));
  const room = (text: string) => 8 * text.length + 12;
  const name = short && right + room(full) >= l.f.right ? short : full;
  // Beside the end if there is room, otherwise inside the piece; at the edge when the end is out of view.
  const [x, anchor] = right > l.f.right ? [l.f.right - 8, "end" as const] : right < l.f.left ? [l.f.left + 8, "start" as const] : right + room(name) < l.f.right ? [right + 9, "start" as const] : [right - 8, "end" as const];
  return (
    <g pointerEvents="none">
      {x2 > x1 && <rect x={x1} y={y - H / 2} width={x2 - x1} height={H} rx={3} style={{ fill: cssVar(color), fillOpacity: 0.18, stroke: cssVar(color), strokeWidth: 1.5 }} />}
      {cuts.map((c, i) => (
        <line key={i} x1={c} x2={c} y1={y - H / 2} y2={y + H / 2} style={{ stroke: cssVar(color), strokeWidth: 1.25 }} />
      ))}
      <LineText x={x} y={y} anchor={anchor} color={color}>
        {right > l.f.right ? `${name} →` : right < l.f.left ? `← ${name}` : name}
      </LineText>
    </g>
  );
}

/** Cut and count: one fraction, and the same point under other names. */
function One({ state }: { state: FracState }) {
  const f = usePixelFrame();
  const l = lineOf(f, windowOf(state));
  const { p, split } = state;
  const d = p.d * split;
  const n = p.n * split;
  const y = f.top + f.height * 0.64;
  const v = p.n / p.d;
  const wide = l.unit / d;
  const name: Frac = { n, d };
  return (
    <>
      <Axis l={l} y={y} />
      <g pointerEvents="none">
        <rect x={l.X(0)} y={y - 26} width={l.X(v) - l.X(0)} height={26} style={{ fill: cssVar("input"), fillOpacity: 0.18 }} />
        {Array.from({ length: d + 1 }, (_, i) => (
          <Tick key={i} x={l.X(i / d)} y={y} up={i % split === 0 ? 26 : 16} down={i % split === 0 ? 6 : 0} color={i <= n ? cssVar("input") : cssVar("grid")} width={i % split === 0 ? 2 : 1.25} />
        ))}
        {wide >= 16 &&
          Array.from({ length: n }, (_, i) => (
            <LineText key={i} x={l.X((i + 0.5) / d)} y={y - 40} color="input" size={13} weight={400}>
              {i + 1}
            </LineText>
          ))}
      </g>
      <LineDot x={l.X(v)} y={y} color="input" r={8} />
      <Caption x={f.left + f.width / 2} y={f.top + 26} size={20}>
        <Ink color="input">{raw(name)}</Ink>
        {split > 1 && <> = {raw(p)}</>}
      </Caption>
      <LineText x={f.left + f.width / 2} y={f.top + 52} size={13} weight={400}>
        {d === 1 ? "one part" : `cut into ${d} equal parts`}, count {n}
      </LineText>
    </>
  );
}

/** Two fractions as pieces of the line, and what comes of them. */
function Two({ state }: { state: FracState }) {
  const f = usePixelFrame();
  const l = lineOf(f, windowOf(state));
  const { op, p, q, grid, root, slide, hide } = state;
  const pv = p.n / p.d;
  const qv = q.n / q.d;
  const D = gridOf(op, p, q);
  const r = combine(op, p, q);
  const y = f.bottom - 40;
  const y1 = f.top + 56;
  const y2 = f.top + 90;
  const fine = l.unit / D;
  const settled = slide === 1;
  const middle = f.left + f.width / 2;
  if (hide) {
    return (
      <>
        <Axis l={l} y={y} />
        <Caption x={middle} y={f.top + f.height * 0.36} size={30}>
          <Ink color="input">{raw(p)}</Ink> or <Ink color="vector">{raw(q)}</Ink>?
        </Caption>
      </>
    );
  }
  const start = op === "add" ? pv * slide : op === "sub" ? pv - qv * slide : 0;
  const points: { v: number; color: PaletteName; from: number }[] = [];
  if (op === "cmp") points.push({ v: pv, color: "input", from: y1 }, { v: qv, color: "vector", from: y2 });
  else if (settled) points.push({ v: r.value, color: "output", from: y2 });
  const c = compareFractions(ratio(p), ratio(q));
  const [g1, g2] = [Math.max(f.left, l.X(Math.min(pv, qv))), Math.min(f.right, l.X(Math.max(pv, qv)))];
  const barY = y - 24;
  const showGap = op === "cmp" && c !== 0 && g2 > g1 && l.unit > 700;
  // Above the size of the gap when √2 lies in it or next to it.
  const rootX = l.X(Math.SQRT2);
  const rootY = showGap && rootX > g1 - 40 && rootX < g2 + 40 ? barY - 34 : y - 34;
  return (
    <>
      {grid && fine >= MIN_GAP && (
        <g pointerEvents="none" data-grid={D}>
          {marks(l, 1 / D).map((k) => (
            <Tick key={k} x={l.X(k / D)} y={y} up={14} down={0} color={cssVar("grid")} width={fine > 10 ? 1.5 : 1} />
          ))}
        </g>
      )}
      <Axis l={l} y={y} grid={grid ? D : undefined} />
      {op === "mul" ? (
        <>
          <Strip l={l} y={y1} a={0} b={qv} parts={p.d} color="vector" name={p.d === 1 ? raw(q) : `${raw(q)}, cut into ${p.d}`} short={raw(q)} />
          <Strip l={l} y={y2} a={0} b={r.value} parts={p.n} color="output" name={`${p.n} of these`} />
        </>
      ) : (
        <>
          <Strip l={l} y={y1} a={0} b={pv} parts={p.n} color="input" name={raw(p)} />
          <Strip l={l} y={y2} a={start} b={start + qv} parts={q.n} color="vector" name={raw(q)} />
        </>
      )}
      {points.filter((t) => seen(l, t.v)).map((t, i) => (
        <g key={i}>
          <Guide x={l.X(t.v)} y1={t.from + 11} y2={y} />
          <LineDot x={l.X(t.v)} y={y} color={t.color} r={7} />
        </g>
      ))}
      {root && seen(l, Math.SQRT2) && (
        <>
          <Guide x={rootX} y1={rootY + 8} y2={y} />
          <LineDot x={rootX} y={y} color="area" r={5} />
          <LineText x={rootX} y={rootY} color="area">
            √2
          </LineText>
        </>
      )}
      {showGap && (
        <g pointerEvents="none">
          <line x1={g1} x2={g2} y1={barY} y2={barY} style={{ stroke: cssVar("output"), strokeWidth: 4 }} />
          <LineText x={Math.min(f.right - 40, Math.max(f.left + 40, (g1 + g2) / 2))} y={barY - 14} color="output">
            {gapOf(p, q).text}
          </LineText>
        </g>
      )}
      {grid && fine < MIN_GAP && (
        <LineText x={f.left + 10} y={y - 14} anchor="start" size={12} weight={400}>
          {`parts of 1/${D}: zoom in to see them`}
        </LineText>
      )}
      <Caption x={middle} y={f.top + 22}>
        {op === "cmp" ? (
          <>
            <Ink color="input">{raw(p)}</Ink> {c > 0 ? ">" : c < 0 ? "<" : "="} <Ink color="vector">{raw(q)}</Ink>
          </>
        ) : (
          <>
            <Ink color="input">{raw(p)}</Ink> {op === "add" ? "+" : op === "sub" ? "−" : "×"} <Ink color="vector">{raw(q)}</Ink>
            {settled && (
              <>
                {" "}= <Ink color="output">{r.text}</Ink>
              </>
            )}
          </>
        )}
      </Caption>
    </>
  );
}

/** Halfway between 3/5 and the last point, again and again, each time twice as close up. */
function Between({ state }: { state: FracState }) {
  const f = usePixelFrame();
  const { halvings } = state;
  const l = lineOf(f, halvingWindow(halvings));
  const n = Math.floor(halvings + 1e-9);
  const settled = Number.isInteger(halvings);
  const y = f.top + f.height * 0.6;
  const newest = halfway(n);
  const before = halfway(n - 1);
  const points = [
    { v: 0.6, text: raw(LO), color: "vector" as const },
    { v: before.value, text: before.text, color: "input" as const },
    { v: newest.value, text: newest.text, color: "output" as const },
  ];
  return (
    <>
      <line x1={f.left + 4} x2={f.right - 4} y1={y} y2={y} style={{ stroke: INK, strokeWidth: 2 }} pointerEvents="none" />
      {points.map((p, i) => (
        <g key={i}>
          <Guide x={l.X(p.v)} y1={y - 34} y2={y} />
          <LineDot x={l.X(p.v)} y={y} color={p.color} r={i === 2 ? 8 : 7} />
          <LineText x={l.X(p.v)} y={y - 46} color={p.color} size={i === 2 ? 16 : 14}>
            {p.text}
          </LineText>
        </g>
      ))}
      <Caption x={f.left + f.width / 2} y={f.top + 24}>
        {settled ? (
          <>
            Halfway: <Ink color="output">{newest.text}</Ink>
          </>
        ) : (
          "Closer …"
        )}
      </Caption>
      {settled && (
        <LineText x={f.left + f.width / 2} y={y + 34} size={13} weight={400}>
          {n === 1 ? "between 3/5 and 5/8" : `${2 ** (n - 1)} times as large as the first picture`}
        </LineText>
      )}
    </>
  );
}

/** The unit square with its diagonal, which swings down onto the line. */
function Root({ state }: { state: FracState }) {
  const f = usePixelFrame();
  const { swing, zoom } = state;
  const base = Math.min((f.width - 76) / 2, f.height - 78);
  const y = f.bottom - 38;
  const x0 = f.left + (f.width - 2 * base) / 2;
  const at = x0 + Math.SQRT2 * base;
  const unit = base * zoom;
  const X = (v: number) => at + (v - Math.SQRT2) * unit;
  const l: Line = { X, unit, lo: Math.SQRT2 - (at - f.left) / unit, hi: Math.SQRT2 + (f.right - at) / unit, f };
  const fade = Math.max(0, 1 - (zoom - 1) / 3);
  const angle = (Math.PI / 4) * (1 - swing);
  const R = Math.SQRT2 * base;
  const tip = [x0 + R * Math.cos(angle), y - R * Math.sin(angle)];
  const corner = [x0 + base, y - base];
  return (
    <>
      <Axis l={l} y={y} />
      {fade > 0 && (
        <g pointerEvents="none" opacity={fade}>
          <rect x={x0} y={y - base} width={base} height={base} style={{ fill: cssVar("area"), fillOpacity: 0.08, stroke: INK, strokeWidth: 1.5 }} />
          <LineText x={x0 - 12} y={y - base / 2} size={13} weight={400}>1</LineText>
          {swing > 0 && <path d={`M${corner[0]} ${corner[1]}A${R} ${R} 0 0 1 ${tip[0]} ${tip[1]}`} style={{ fill: "none", stroke: cssVar("area"), strokeWidth: 1.75, strokeDasharray: "5 4" }} />}
          <line x1={x0} y1={y} x2={tip[0]} y2={tip[1]} style={{ stroke: cssVar("area"), strokeWidth: 4, strokeLinecap: "round" }} />
        </g>
      )}
      {swing === 1 ? (
        <>
          <LineDot x={at} y={y} color="area" r={7} />
          <LineText x={at + (zoom > 4 ? 0 : 12)} y={y - 22} anchor={zoom > 4 ? "middle" : "start"} color="area" size={16}>
            √2
          </LineText>
        </>
      ) : null}
      <Caption x={f.left + f.width / 2} y={f.top + 20}>
        {swing < 1 ? "The diagonal of a 1 by 1 square" : zoom === 1 ? "The diagonal, laid on the line" : [10, 100, 1000].includes(zoom) ? `${zoom} times larger` : "Closer …"}
      </Caption>
    </>
  );
}

function describe(s: FracState): string {
  if (s.view === "one") {
    const f: Frac = { n: s.p.n * s.split, d: s.p.d * s.split };
    return `A number line from 0 to 1, cut into ${f.d} equal parts. ${raw(f)} is marked${s.split > 1 ? `, the same point as ${raw(s.p)}` : ""}`;
  }
  if (s.view === "between") {
    const n = Math.floor(s.halvings + 1e-9);
    return `A number line close to 3/5. Halfway between 3/5 and ${halfway(n - 1).text} lies ${halfway(n).text}`;
  }
  if (s.view === "root") return s.swing < 1 ? "A square with sides of length 1 on a number line, and its diagonal" : "The diagonal of the unit square, laid on the number line. Its end is at the square root of 2, between 1.41 and 1.42";
  if (s.hide) return `An empty number line, and the question: ${raw(s.p)} or ${raw(s.q)}?`;
  return `Two fractions on a number line: ${fullText(s.p)} and ${fullText(s.q)}. ${s.op === "cmp" ? comparison(s.p, s.q) : working(s.op, s.p, s.q)}${s.root ? ". The square root of 2 is marked too" : ""}`;
}

export function Visual({ state }: Props) {
  const { view } = state;
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.66} minHeight={230} maxHeight={380} label={describe(state)} testId="frac-main">
      {view === "one" ? <One state={state} /> : view === "two" ? <Two state={state} /> : view === "between" ? <Between state={state} /> : <Root state={state} />}
    </MafsFrame>
  );
}
