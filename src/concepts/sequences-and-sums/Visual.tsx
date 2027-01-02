"use client";

import type { ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { Curve, Foot, T, Title, graphIn, textScale } from "@/components/graph/kit";
import { AXIS, Dot, path, stroke, type Px } from "@/components/surface/kit";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame } from "@/lib/hooks/usePixelFrame";
import { big, num } from "@/lib/math/terms";
import { cssVar, type PaletteName } from "@/lib/palette";
import { halfSum, halfText, listText, par, stairs, sub, sumOf, sumText, term, termsOf, type SeqControl, type SeqState } from "./math";

type Props = ConceptViewProps<SeqState, SeqControl>;

// ---------- pieces ----------

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Neighbors in a row of pieces get different colors. */
const ROW: readonly PaletteName[] = ["input", "output", "area", "secant", "curve"];
function Block({ x, y, w, h, color, strong = 0.55, gap = 1, testId }: { x: number; y: number; w: number; h: number; color: PaletteName; strong?: number; gap?: number; testId?: string }) {
  const g = Math.min(gap, w / 4);
  return <rect x={x + g / 2} y={y} width={Math.max(0.5, w - g)} height={Math.max(0, h)} rx={Math.min(2, w / 6)} style={{ fill: cssVar(color), fillOpacity: strong }} data-testid={testId} />;
}
/** A bracket-like line with a text, for a length. */
function Measure({ from, to, text, color, testId }: { from: Px; to: Px; text: string; color?: PaletteName; testId?: string }) {
  const k = textScale(usePixelFrame());
  const level = Math.abs(from[1] - to[1]) < 1;
  const [dx, dy] = level ? [0, 4] : [4, 0];
  const line = { stroke: color ? cssVar(color) : AXIS, strokeWidth: 1.5 };
  return (
    <g>
      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} style={line} />
      {[from, to].map(([x, y], i) => (
        <line key={i} x1={x - dx} y1={y - dy} x2={x + dx} y2={y + dy} style={line} />
      ))}
      <T x={(from[0] + to[0]) / 2 + (level ? 0 : 9)} y={(from[1] + to[1]) / 2 + (level ? 13 * k : 0)} anchor={level ? "middle" : "start"} size={13} color={color} bold testId={testId}>
        {text}
      </T>
    </g>
  );
}

// ---------- steps and factors: dots ----------

function DotsView({ state: s }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const add = s.look === "steps";
  const most = add ? 10 : 6;
  const g = graphIn(f, { left: f.left + 14, right: f.right - 18, top: f.top + 48 * k, bottom: f.bottom - 52 * k }, [0.5, most + 0.35], [0, add ? 39 : 96]);
  const values = termsOf(s);
  const at = (i: number): Px => [g.X(i + 1), g.Y(values[i])];
  const base = g.area.bottom;
  return (
    <>
      <Title testId="sq-title">{listText(values)}</Title>
      <g pointerEvents="none">
        <line x1={g.area.left} x2={g.area.right} y1={base} y2={base} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
        {upTo(most).map((i) => (
          <T key={i} x={g.X(i + 1)} y={base + 14 * k} size={11.5}>
            {i + 1}
          </T>
        ))}
        {!add && <Curve g={g} y={(x) => s.first * s.q ** (x - 1)} from={1} to={Math.max(1, s.n)} color="curve" width={1.75} dash="5 5" testId="sq-curve" />}
        {add && s.n > 1 && <path d={path([at(0), at(s.n - 1)])} style={stroke("curve", 1.75, "5 5")} data-testid="sq-line" />}
        {upTo(s.n - 1).map((i) => {
          const [x0, y0] = at(i);
          const [x1, y1] = at(i + 1);
          return (
            <g key={i}>
              <path d={path([[x0, y0], [x1, y0], [x1, y1]])} style={stroke("input", 2)} data-testid="sq-step" />
              <T x={x1 + 4} y={(y0 + y1) / 2 + (add ? 1 : 2)} anchor="start" size={add ? 10.5 : 12} color="input" bold>
                {add ? `+${num(s.d)}` : `×${num(s.q)}`}
              </T>
            </g>
          );
        })}
        {values.map((v, i) => (
          <g key={i}>
            <Dot at={at(i)} color={i === 0 ? "point" : "output"} r={5} testId="sq-dot" />
            <T x={at(i)[0] - 3} y={at(i)[1] - 14 * k} size={12.5} color={i === 0 ? "point" : "output"} bold anchor={i ? "middle" : "start"}>
              {num(v)}
            </T>
          </g>
        ))}
      </g>
      <Foot testId="sq-foot">{s.n === 1 ? "the first term, no step yet" : add ? `term ${s.n}: ${s.n - 1} ${s.n === 2 ? "step" : "steps"} from the first` : `term ${s.n}: ${s.n - 1} ${s.n === 2 ? "doubling" : "doublings"} from the first`}</Foot>
    </>
  );
}

// ---------- two staircases ----------

function StairsView({ state: s }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const guess = s.look === "guess";
  const n = s.n;
  const [top, bottom] = [f.top + 38 * k, f.bottom - 52 * k];
  const u = Math.min((bottom - top) / (n + 1), (f.width - 150 * k) / n);
  const left = (f.left + f.right) / 2 - (n * u) / 2 - (guess ? 0 : 22 * k);
  const right = left + n * u;
  const gap = u > 12 ? 2 : u > 5 ? 1 : 0.6;
  // The second staircase comes down from above, upside down.
  const away = (1 - s.fit) * Math.min(90 * k, (n + 1) * u * 0.6);
  const on = s.fit === 1;
  const unit = (v: number) => bottom - v * u;
  return (
    <>
      <Title testId="sq-title">{guess ? "1 + 2 + 3 + … + 40 = ?" : on ? "Two staircases make a rectangle" : `1 + 2 + … + ${n}`}</Title>
      <g pointerEvents="none">
        {upTo(n).map((i) => (
          <Block key={i} x={left + i * u} y={unit(i + 1)} w={u} h={(i + 1) * u} color="area" strong={0.72} gap={gap} testId="sq-column" />
        ))}
        {!guess && s.fit > 0 && (
          <g opacity={s.fit} data-testid="sq-second">
            {upTo(n).map((i) => (
              <Block key={i} x={left + i * u} y={unit(n + 1) - away} w={u} h={(n - i) * u - (u > 5 ? 1 : 0)} color="output" strong={0.34} gap={gap} />
            ))}
          </g>
        )}
        {n <= 8 && upTo(n).map((i) => (
          <T key={i} x={left + (i + 0.5) * u} y={unit(0.5)} size={13} bold>
            {i + 1}
          </T>
        ))}
        <Measure from={[left, bottom + 7]} to={[right, bottom + 7]} text={`${n} columns`} testId="sq-wide" />
        {on && !guess && <Measure from={[right + 9, unit(n + 1)]} to={[right + 9, bottom]} text={`${n + 1} high`} testId="sq-high" />}
        {guess && <Measure from={[right + 9, unit(n)]} to={[right + 9, bottom]} text="40" />}
      </g>
      <Foot testId="sq-foot">{guess ? "how many blocks?" : on ? `${n} × ${n + 1} = ${big(n * (n + 1))}, and half of it is ${big(stairs(n))}` : "a second one, upside down, comes on top"}</Foot>
    </>
  );
}

// ---------- rows of pieces ----------

interface Piece {
  size: number;
  text: string;
}
/** Pieces side by side on a bar that is `whole` long. */
function Row({ pieces, whole, y, h, children }: { pieces: readonly Piece[]; whole: number; y: number; h: number; children?: (X: (v: number) => number) => ReactNode }) {
  const f = usePixelFrame();
  const k = textScale(f);
  const [left, right] = [f.left + 18, f.right - 18];
  const X = (v: number) => left + ((right - left) * v) / whole;
  const starts = pieces.map((_, i) => pieces.slice(0, i).reduce((a, p) => a + p.size, 0));
  return (
    <g pointerEvents="none">
      {pieces.map((p, i) => {
        const w = X(p.size) - left;
        return (
          <g key={i}>
            <Block x={X(starts[i])} y={y} w={w} h={h} color={ROW[i % ROW.length]} testId="sq-piece" />
            {w > p.text.length * 6.6 * k + 2 && (
              <T x={X(starts[i]) + w / 2} y={y - 11 * k} size={12.5} bold color={ROW[i % ROW.length]}>
                {p.text}
              </T>
            )}
          </g>
        );
      })}
      {children?.(X)}
    </g>
  );
}

function DoubleView({ state: s }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const whole = 2 ** s.n;
  const pieces = upTo(s.n).map((i) => ({ size: 2 ** i, text: big(2 ** i) }));
  const h = Math.min(40 * k, f.height * 0.14);
  const y = f.top + f.height * 0.32;
  const low = f.top + f.height * 0.62;
  return (
    <>
      <Title testId="sq-title">{`${sumText(pieces.map((p) => p.text))} = ${big(whole - 1)}`}</Title>
      <Row pieces={pieces} whole={whole} y={y} h={h}>
        {(X) => (
          <>
            <rect x={X(whole - 1) + 0.5} y={y} width={Math.max(1.5, X(whole) - X(whole - 1) - 1)} height={h} style={{ fill: "none", stroke: AXIS, strokeWidth: 1.75, strokeDasharray: s.n < 7 ? "4 3" : undefined }} data-testid="sq-missing" />
            <T x={X(whole)} y={y + h + 13 * k} anchor="end" size={13} bold>
              1 is missing
            </T>
            <rect x={X(0)} y={low} width={X(whole) - X(0)} height={h} rx={2} style={{ fill: AXIS, fillOpacity: 0.22 }} />
            <T x={(X(0) + X(whole)) / 2} y={low + h / 2} size={13.5} bold testId="sq-whole">
              {`the next doubling: ${big(whole)}`}
            </T>
          </>
        )}
      </Row>
      <Foot testId="sq-foot">{`${big(whole)} − 1 = ${big(whole - 1)}`}</Foot>
    </>
  );
}

function HalfView({ state: s }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const pieces = upTo(s.n).map((i) => ({ size: 1 / 2 ** i, text: halfText(i) }));
  const h = Math.min(54 * k, f.height * 0.2);
  const y = f.top + f.height * 0.38;
  const sum = halfSum(s.n);
  return (
    <>
      <Title testId="sq-title">{`${sumText(pieces.map((p) => p.text), 4)}${s.n > 1 ? ` = ${sum.text}` : ""}`}</Title>
      <Row pieces={pieces} whole={2} y={y} h={h}>
        {(X) => (
          <>
            <rect x={X(0)} y={y} width={X(2) - X(0)} height={h} rx={2} style={{ fill: "none", stroke: AXIS, strokeWidth: 1.25, strokeDasharray: "4 4" }} />
            {[0, 1, 2].map((v) => (
              <g key={v}>
                <line x1={X(v)} x2={X(v)} y1={y + h} y2={y + h + 6} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
                <T x={X(v)} y={y + h + 16 * k} size={12.5}>
                  {v}
                </T>
              </g>
            ))}
          </>
        )}
      </Row>
      <Foot testId="sq-foot">{`still missing up to 2: ${halfText(s.n - 1)}`}</Foot>
    </>
  );
}

function CollapseView({ state: s }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const n = s.n;
  const pieces = upTo(n).map((i) => ({ size: 1 / ((i + 1) * (i + 2)), text: `1/${(i + 1) * (i + 2)}` }));
  const h = Math.min(50 * k, f.height * 0.18);
  const y = f.top + f.height * 0.3;
  const line = y + h + 54 * k;
  // 1 − 1/2 + 1/2 − 1/3 + … : all but the two ends cancel.
  const chain = n <= 2 ? upTo(n).flatMap((i) => [i ? `1/${i + 1}` : "1", `1/${i + 2}`]) : ["1", "1/2", "1/2", "1/3", "…", `1/${n}`, `1/${n + 1}`];
  const signs = n <= 2 ? upTo(2 * n).map((i) => (i === 0 ? "" : i % 2 ? " − " : " + ")) : ["", " − ", " + ", " − ", " + ", " + ", " − "];
  return (
    <>
      <Title testId="sq-title">{sumText(upTo(n).map((i) => `1/(${i + 1}·${i + 2})`), 3)}</Title>
      <Row pieces={pieces} whole={1} y={y} h={h}>
        {(X) => (
          <>
            <rect x={X(0)} y={y} width={X(1) - X(0)} height={h} rx={2} style={{ fill: "none", stroke: AXIS, strokeWidth: 1.25, strokeDasharray: "4 4" }} />
            {[0, 1].map((v) => (
              <T key={v} x={X(v)} y={y + h + 15 * k} size={12.5}>
                {v}
              </T>
            ))}
            <line x1={X(n / (n + 1))} x2={X(n / (n + 1))} y1={y - 5} y2={y + h + 8} style={{ stroke: cssVar("area"), strokeWidth: 2.5 }} />
            {X(1) - X(n / (n + 1)) > 30 * k ? (
              <T x={X(n / (n + 1))} y={y + h + 18 * k} size={13.5} color="area" bold testId="sq-sum">
                {`${n}/${n + 1}`}
              </T>
            ) : (
              <T x={X(n / (n + 1)) - 4} y={y + h + 18 * k} anchor="end" size={13.5} color="area" bold testId="sq-sum">
                {`${n}/${n + 1}`}
              </T>
            )}
          </>
        )}
      </Row>
      <text x={(f.left + f.right) / 2} y={line} fontSize={12.5 * k} textAnchor="middle" dominantBaseline="central" pointerEvents="none" data-testid="sq-chain">
        {chain.map((t, i) => {
          const stays = i === 0 || i === chain.length - 1;
          return (
            <tspan key={i} style={{ fill: stays ? cssVar("area") : AXIS }} fontWeight={stays ? 600 : undefined}>
              {signs[i]}
              <tspan textDecoration={stays || t === "…" ? undefined : "line-through"}>{t}</tspan>
            </tspan>
          );
        })}
      </text>
      <Foot testId="sq-foot">{`1 − 1/${n + 1} = ${n}/${n + 1}`}</Foot>
    </>
  );
}

// ---------- squares and their borders ----------

function SquareView({ state: s }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const n = s.n;
  const [top, bottom] = [f.top + 42 * k, f.bottom - 34 * k];
  const wide = 150 * k;
  const side = Math.min(bottom - top, f.width - wide - 36);
  const u = side / n;
  const left = (f.left + f.right) / 2 - (side + 22 + wide) / 2;
  const list = left + side + 22;
  const squares = upTo(n).map((i) => (i + 1) ** 2);
  const grow = squares.slice(1).map((v, i) => v - squares[i]);
  const mid = (top + bottom) / 2;
  const rows: { label: string; text: string; color?: PaletteName }[] = [
    { label: "squares", text: squares.join(", "), color: "area" },
    { label: "grow by", text: grow.join(", ") || "…", color: "output" },
    { label: "and that grows by", text: grow.slice(1).map((v, i) => v - grow[i]).join(", ") || "…", color: "input" },
  ];
  return (
    <>
      <Title testId="sq-title">{n === 1 ? "1² = 1" : `${sumText(upTo(n).map((i) => String(2 * i + 1)), 6)} = ${n}²`}</Title>
      <g pointerEvents="none">
        {upTo(n).flatMap((row) =>
          upTo(n).map((col) => {
            const ring = Math.max(row, col);
            return <Block key={`${row}-${col}`} x={left + col * u} y={bottom - (row + 1) * u + 1} w={u} h={u - 2} color={ROW[(ring + 4) % ROW.length]} gap={2} strong={0.5} testId="sq-cell" />;
          }),
        )}
        {upTo(n).map((i) => (
          <T key={i} x={left + (i + 0.5) * u} y={bottom - (i + 0.5) * u} size={14} bold testId="sq-ring">
            {2 * i + 1}
          </T>
        ))}
        {rows.map((r, i) => (
          <g key={r.label}>
            <T x={list} y={mid + (i - 1) * 50 * k - 9 * k} anchor="start" size={11.5}>
              {r.label}
            </T>
            <T x={list} y={mid + (i - 1) * 50 * k + 8 * k} anchor="start" size={13} color={r.color} bold testId={`sq-row-${i}`}>
              {r.text}
            </T>
          </g>
        ))}
      </g>
      <Foot testId="sq-foot">{n === 1 ? "one block" : `the last border has ${2 * n - 1} blocks: ${n} + ${n} − 1`}</Foot>
    </>
  );
}

// ---------- Explore ----------

function BarsView({ state: s }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const values = termsOf(s);
  const [lo, hi] = [Math.min(0, ...values), Math.max(0, ...values)];
  const flat = hi === lo;
  const [top, bottom] = [f.top + 58 * k, f.bottom - 58 * k];
  const Y = (v: number) => (flat ? bottom : bottom - ((v - lo) * (bottom - top)) / (hi - lo));
  const w = Math.min(54 * k, (f.width - 44) / s.n);
  const left = (f.left + f.right) / 2 - (w * s.n) / 2;
  const label = (i: number) => big(values[i]);
  // Every bar gets its number when they all fit, otherwise only the first and the last.
  const roomy = values.every((_, i) => label(i).length * 7 * k < w - 2);
  const x = (i: number) => left + (i + 0.5) * w;
  const inFrame = (i: number) => {
    const half = (label(i).length * 7 * k) / 2;
    return Math.min(f.right - half - 6, Math.max(f.left + half + 6, x(i)));
  };
  return (
    <>
      <Title testId="sq-title">{listText(values)}</Title>
      <g pointerEvents="none">
        {values.map((v, i) => (
          <Block key={i} x={left + i * w} y={Math.min(Y(0), Y(v))} w={w} h={Math.abs(Y(v) - Y(0))} color={i === 0 ? "point" : "output"} gap={w > 10 ? 3 : 1} testId="sq-bar" />
        ))}
        <line x1={left - 6} x2={left + w * s.n + 6} y1={Y(0)} y2={Y(0)} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
        {values.map(
          (v, i) =>
            (roomy || i === s.n - 1 || (i === 0 && inFrame(s.n - 1) - inFrame(0) > (label(0).length + label(s.n - 1).length) * 4 * k + 8)) && (
              <T key={i} x={inFrame(i)} y={Y(v) + (v < 0 ? 13 : -12) * k} size={12.5} bold color={i === 0 ? "point" : "output"} testId="sq-value">
                {label(i)}
              </T>
            ),
        )}
        <T x={(f.left + f.right) / 2} y={f.bottom - 32 * k} size={12}>
          {s.n === 1 ? "one term" : `${s.n} terms`}
        </T>
      </g>
      <Foot testId="sq-foot">{`sum: ${big(sumOf(s))}`}</Foot>
    </>
  );
}

function PairsView({ state: s }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const values = termsOf(s);
  const both = s.first + values[s.n - 1];
  const [top, bottom] = [f.top + 52 * k, f.bottom - 54 * k];
  const w = Math.min(54 * k, (f.width - 130 * k) / s.n);
  const left = (f.left + f.right) / 2 - (w * s.n) / 2 - 30 * k;
  const Y = (v: number) => bottom - (v * (bottom - top)) / (both || 1);
  const gap = w > 10 ? 3 : 1;
  return (
    <>
      <Title testId="sq-title">Once forward, once backward</Title>
      <g pointerEvents="none">
        {values.map((v, i) => (
          <g key={i}>
            <Block x={left + i * w} y={Y(v)} w={w} h={Y(0) - Y(v)} color="area" strong={0.7} gap={gap} testId="sq-column" />
            <Block x={left + i * w} y={Y(both)} w={w} h={Y(v) - Y(both) - 1} color="output" strong={0.34} gap={gap} />
          </g>
        ))}
        <Measure from={[left, bottom + 7]} to={[left + w * s.n, bottom + 7]} text={s.n === 1 ? "1 column" : `${s.n} columns`} />
        <Measure from={[left + w * s.n + 9, Y(both)]} to={[left + w * s.n + 9, bottom]} text={big(both)} testId="sq-high" />
      </g>
      <Foot testId="sq-foot">{`${s.n} × ${big(both)} = ${big(s.n * both)}, and half of it is ${big(sumOf(s))}`}</Foot>
    </>
  );
}

/** S and q · S under each other, moved by one place: everything between the two ends cancels. */
function ShiftView({ state: s }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const n = s.n;
  const all = [...upTo(n), n].map((i) => term(s, i + 1));
  const places: (number | null)[] = n <= 4 ? [...upTo(n + 1)] : [0, 1, 2, null, n - 1, n];
  const [left, right] = [f.left + 62 * k, f.right - 12];
  const w = (right - left) / places.length;
  // A number that is too long for its place is called by its name, such as a₂₀.
  const text = (i: number) => {
    const t = big(all[i]);
    return t.length * 7 * k < w - 4 ? t : `a${sub(i + 1)}`;
  };
  const q = par(s.q);
  const rows = [
    { name: "S", y: f.top + f.height * 0.27, has: (i: number) => i < n },
    { name: `${q} · S`, y: f.top + f.height * 0.44, has: (i: number) => i > 0 },
  ];
  const line = f.top + f.height * 0.55;
  const last = f.top + f.height * 0.67;
  const stays = (i: number | null) => i === 0 || i === n;
  return (
    <>
      <Title testId="sq-title">{`Multiply by ${num(s.q)}, shift, subtract`}</Title>
      <g pointerEvents="none">
        {rows.map((r, j) => (
          <g key={j}>
            <T x={f.left + 12} y={r.y} anchor="start" size={13.5} bold>
              {r.name}
            </T>
            {places.map((i, p) =>
              i === null ? (
                <T key={p} x={left + (p + 0.5) * w} y={r.y} size={13}>
                  …
                </T>
              ) : r.has(i) ? (
                <T key={p} x={left + (p + 0.5) * w} y={r.y} size={13} bold={stays(i)} color={stays(i) ? "area" : undefined} opacity={stays(i) ? 1 : 0.75} testId={`sq-shift-${j}`}>
                  {text(i)}
                </T>
              ) : null,
            )}
          </g>
        ))}
        {places.map((i, p) => i !== null && !stays(i) && <line key={p} x1={left + (p + 0.5) * w} x2={left + (p + 0.5) * w} y1={rows[0].y + 11 * k} y2={rows[1].y - 11 * k} style={{ stroke: AXIS, strokeWidth: 1.25, strokeDasharray: "3 3" }} />)}
        <line x1={f.left + 12} x2={right} y1={line} y2={line} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
        <T x={(f.left + f.right) / 2} y={last} size={14.5} color="area" bold testId="sq-difference">
          {`S − ${q} · S = ${num(s.first)} − ${big(all[n]).includes("≈") || all[n] < 0 ? `(${big(all[n])})` : big(all[n])}`}
        </T>
      </g>
      <Foot testId="sq-foot">{s.q === 1 ? "factor 1: both sides are 0, so this is no help" : `the middle cancels, and S ${big(sumOf(s)).startsWith("≈") ? "" : "= "}${big(sumOf(s))}`}</Foot>
    </>
  );
}

function NoteView() {
  const f = usePixelFrame();
  const k = textScale(f);
  const lines = ["This picture needs terms that are 0 or more.", "The formula works with negative terms too:", "first + last is the same for every pair."];
  return (
    <>
      <Title testId="sq-title">Once forward, once backward</Title>
      {lines.map((t, i) => (
        <T key={t} x={(f.left + f.right) / 2} y={(f.top + f.bottom) / 2 + (i - 1) * 24 * k} size={13}>
          {t}
        </T>
      ))}
    </>
  );
}

// ---------- the page's picture ----------

function labelFor(s: SeqState): string {
  const n = s.n;
  switch (s.look) {
    case "steps":
    case "factors":
      return `Dots for the sequence ${listText(termsOf(s))}. Each term is ${s.look === "steps" ? `${num(s.d)} more than` : `${num(s.q)} times`} the one before`;
    case "guess":
      return "A staircase of 40 columns, from 1 block up to 40 blocks";
    case "pair":
    case "answer":
      return s.fit === 1 ? `Two staircases of ${n} columns fit together and make a rectangle, ${n} wide and ${n + 1} high` : `A staircase of ${n} columns, and a second one upside down above it`;
    case "double":
      return `A bar made of ${n} pieces, each twice as long as the one before. Together they are ${big(2 ** n - 1)} long, 1 less than ${big(2 ** n)}`;
    case "half":
      return `A bar made of ${n} pieces, each half as long as the one before. Up to 2, ${halfText(n - 1)} is missing`;
    case "diff":
      return `A square of ${n} by ${n} blocks. Each border around the corner block has 2 more blocks than the one before`;
    case "collapse":
      return `A bar made of ${n} shrinking pieces that ends at ${n}/${n + 1}`;
    default:
      return `The sequence ${listText(termsOf(s))} with ${n} terms. Its sum is ${big(sumOf(s))}`;
  }
}

const VIEWS = { steps: DotsView, factors: DotsView, guess: StairsView, pair: StairsView, answer: StairsView, double: DoubleView, half: HalfView, diff: SquareView, collapse: CollapseView } as const;

export function Visual(props: Props) {
  const s = props.state;
  const View = s.look !== "free" ? VIEWS[s.look] : !s.why ? BarsView : s.kind === "times" ? ShiftView : termsOf(s).some((v) => v < 0) ? NoteView : PairsView;
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.76} minHeight={240} maxHeight={480} label={labelFor(s)} testId="sq-main">
      <View {...props} />
    </MafsFrame>
  );
}
