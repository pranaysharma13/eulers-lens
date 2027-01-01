"use client";

import type { ComponentProps, ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { AXIS, Arrow, Dot, PAPER, Txt, path, stroke, type Px } from "@/components/surface/kit";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame, type PixelFrame } from "@/lib/hooks/usePixelFrame";
import { change, eq, factor, num, plus, tidy } from "@/lib/math/terms";
import { fmt } from "@/lib/format";
import { cssVar, type PaletteName } from "@/lib/palette";
import { project, type Camera } from "@/lib/project3d";
import { CUPS, CUPS_PER_DOLLAR, FNS, INNER, OUTER, PRICE, cafe, cafeChain, cafeNow, chain, days, divide, dollars, moneyChange, power, product, productNow, productText, type Chain, type Parts, type RulesControl, type RulesState } from "./math";

type Props = ConceptViewProps<RulesState, RulesControl>;
type Part = { state: RulesState; f: PixelFrame };

/** Heights of the title and of the line of text at the bottom. */
const TITLE = 20;
const FOOT = 13;

/** Text in a big picture is a little bigger than on a phone. */
const textScale = (f: PixelFrame) => Math.min(1.3, Math.max(1, f.width / 420));
function T({ size = 12, ...rest }: ComponentProps<typeof Txt>) {
  return <Txt size={size * textScale(usePixelFrame())} {...rest} />;
}
function Title({ children, testId, ...at }: { x: number; y: number; testId: string; children: ReactNode }) {
  return (
    <text {...at} fontSize={14 * textScale(usePixelFrame())} fontWeight={600} textAnchor="middle" dominantBaseline="central" className="mafs-shadow" style={{ fill: "var(--el-fg)" }} pointerEvents="none" data-testid={testId}>
      {children}
    </text>
  );
}

// ---------- the column of text beside a picture ----------

interface Row {
  text: ReactNode;
  color?: PaletteName;
  bold?: boolean;
  size?: number;
  /** A thin line above this row. */
  rule?: boolean;
  id?: string;
}

function Column({ x, right, top, bottom, rows }: { x: number; right: number; top: number; bottom: number; rows: readonly Row[] }) {
  const gap = Math.min(24 * textScale(usePixelFrame()), (bottom - top) / rows.length);
  const y0 = top + (bottom - top - gap * rows.length) / 2 + gap / 2;
  return (
    <g pointerEvents="none" data-testid="dr-column">
      {rows.map((r, i) => (
        <g key={i}>
          {r.rule && <line x1={x} x2={right} y1={y0 + (i - 0.5) * gap} y2={y0 + (i - 0.5) * gap} style={{ stroke: "var(--el-border)", strokeWidth: 1.5 }} />}
          <T x={x} y={y0 + i * gap} anchor="start" size={r.size ?? 13} color={r.color} bold={r.bold} testId={r.id}>
            {r.text}
          </T>
        </g>
      ))}
    </g>
  );
}

// ---------- a product as a rectangle ----------

interface SheetProps {
  p: Parts;
  /** Pixels per unit of the two factors. */
  sx: number;
  sy: number;
  /** The bottom left corner. */
  at: Px;
  middle: string;
  lens?: string;
}

/** The old rectangle, the strips that are added or taken away, the corner they share, and the new outline. */
function Sheet({ p, sx, sy, at, middle, lens }: SheetProps) {
  const X = (v: number) => at[0] + sx * v;
  const Y = (v: number) => at[1] - sy * v;
  const rect = (a: number, b: number, c: number, d: number) => ({ x: Math.min(X(a), X(b)), y: Math.min(Y(c), Y(d)), width: Math.abs(X(b) - X(a)), height: Math.abs(Y(d) - Y(c)) });
  const look = (color: PaletteName, v: number) => (v > 0 ? { fill: cssVar(color), fillOpacity: 0.55, stroke: "none" } : { fill: cssVar(color), fillOpacity: 0.28, stroke: cssVar(color), strokeWidth: 1, strokeDasharray: "3 3" });
  const { a, b, da, db } = p;
  const both = da !== 0 && db !== 0;
  const R = 27;
  const L: Px = [X(a / 2), Y(b / 2) + 34];
  const C: Px = [X(a + da / 2), Y(b + db / 2)];
  const far = Math.hypot(L[0] - C[0], L[1] - C[1]) || 1;
  // The lens shows the corner's own shape, unless that is too thin to see.
  const [cw, ch] = [Math.abs(da) * sx, Math.abs(db) * sy];
  const k = 30 / Math.max(cw, ch, 1e-9);
  return (
    <g pointerEvents="none">
      <rect {...rect(0, a, 0, b)} style={{ fill: `color-mix(in srgb, ${cssVar("curve")} 10%, ${PAPER})`, stroke: cssVar("curve"), strokeWidth: 1.75 }} data-testid="dr-old" />
      {da !== 0 && <rect {...rect(a, a + da, 0, b)} style={look("input", da)} data-testid="dr-strip-a" />}
      {db !== 0 && <rect {...rect(0, a, b, b + db)} style={look("output", db)} data-testid="dr-strip-b" />}
      {both && <rect {...rect(a, a + da, b, b + db)} style={{ fill: cssVar("highlight"), stroke: "var(--el-fg)", strokeWidth: 0.75 }} data-testid="dr-corner" />}
      {(da !== 0 || db !== 0) && <rect {...rect(0, a + da, 0, b + db)} style={{ fill: "none", stroke: AXIS, strokeWidth: 1.5, strokeDasharray: "5 4" }} data-testid="dr-new" />}
      <T x={X(a / 2)} y={Y(b / 2) - (lens ? 18 : 0)} size={17} color="point">
        {middle}
      </T>
      {lens && both && (
        <g data-testid="dr-lens">
          <line x1={C[0]} y1={C[1]} x2={L[0] + ((C[0] - L[0]) * R) / far} y2={L[1] + ((C[1] - L[1]) * R) / far} style={{ stroke: AXIS, strokeWidth: 1.25 }} />
          <circle cx={L[0]} cy={L[1]} r={R} style={{ fill: PAPER, stroke: AXIS, strokeWidth: 1.5 }} />
          <rect x={L[0] - (cw * k) / 2} y={L[1] - (ch * k) / 2} width={Math.max(3, cw * k)} height={Math.max(3, ch * k)} style={{ fill: cssVar("highlight"), stroke: "var(--el-fg)", strokeWidth: 0.75 }} />
          <T x={L[0]} y={L[1] + R + 11}>
            {lens}
          </T>
        </g>
      )}
    </g>
  );
}

/** "20 − 12 − 4", with one sign in front when a part is rounded. */
function sumText(terms: readonly number[]): string {
  const parts = terms.map((t, i) => (i === 0 ? num(t) : plus(t)));
  const rounded = parts.some((t) => t.includes("≈"));
  return `${rounded ? "≈ " : ""}${parts.join("").replaceAll("≈ ", "")}`;
}

function cafeRows(s: RulesState): Row[] {
  const p = cafe(s);
  const now = cafeNow(s);
  const head = { text: `${days(s.h)} later`, bold: true, color: "point", id: "dr-when" } as const;
  const change3: Row[] = [
    { text: `price ${moneyChange(p.first)}`, color: "input", id: "dr-first" },
    { text: `cups ${moneyChange(p.second)}`, color: "output", id: "dr-second" },
    { text: `corner ${moneyChange(p.corner)}`, color: "point", id: "dr-third" },
  ];
  switch (s.panel) {
    case "takings":
      return [{ text: "takings", bold: true, color: "point" }, { text: `${dollars(PRICE)} · ${CUPS} cups` }, { text: `= ${dollars(PRICE * CUPS)} a day`, bold: true, color: "point" }];
    case "plan":
      return [{ text: "every day", bold: true, color: "point" }, { text: `price ${moneyChange(s.rise)}`, color: "input" }, { text: `sales ${change(-s.lost)} cups`, color: "output" }, { text: "takings: ?", rule: true, bold: true, color: "slope" }];
    case "change":
      return [head, ...change3, { text: "together", rule: true }, { text: moneyChange(p.total), bold: true, color: "slope", size: 15, id: "dr-total" }];
    case "per-day": {
      const corner = -s.rise * s.lost * s.h;
      return [head, ...change3, { text: "per day", rule: true }, { text: sumText([now.first, now.second, corner]), color: "point", id: "dr-sum" }, { text: `${num(corner).startsWith("≈") ? "" : "= "}${moneyChange(now.total + corner)}`, bold: true, color: "slope", size: 15, id: "dr-average" }];
    }
    case "corner":
      return [
        head,
        { text: `strips ${moneyChange(p.first + p.second)}`, color: "point", id: "dr-strips" },
        { text: `corner ${moneyChange(p.corner)}`, color: "point", bold: true, id: "dr-third" },
        { text: "corner per day", rule: true },
        { text: moneyChange(-s.rise * s.lost * s.h), color: "point", id: "dr-corner-day" },
        { text: "slope · slope", rule: true },
        { text: `${num(s.rise)} · ${factor(-s.lost)} ${eq(-s.rise * s.lost)}`, color: "point", id: "dr-wrong" },
      ];
    case "now":
      return [{ text: "right now, per day", bold: true, color: "point" }, { text: `price ${moneyChange(now.first)}`, color: "input", id: "dr-first" }, { text: `cups ${moneyChange(now.second)}`, color: "output", id: "dr-second" }, { text: "corner: gone" }, { text: `= ${moneyChange(now.total)}`, rule: true, bold: true, color: "slope", size: 16, id: "dr-now" }];
  }
}
const CAFE_TITLES: Record<RulesState["panel"], string> = {
  takings: "Price times cups",
  plan: "Both sides change",
  change: "Two strips and a corner",
  "per-day": "The corner loses the race",
  corner: "What the corner is worth",
  now: "Two strips, no corner",
};

function Cafe({ state, f }: Part) {
  const p = cafe(state);
  const split = f.left + Math.min(0.61 * f.width, f.width - 142);
  const [left, right, top, bottom] = [f.left + 48, split - 12, f.top + 42, f.bottom - 46];
  const sx = (right - left) / Math.max(4, PRICE + p.da);
  const sy = (bottom - top) / CUPS;
  const X = (v: number) => left + sx * v;
  const strip = Math.abs(p.da) * sx;
  const lower = Math.abs(p.db) * sy;
  const foot = state.panel === "now" ? "in a single moment, the corner counts for nothing" : p.da === 0 && p.db === 0 ? "drawn to scale" : state.panel === "corner" ? "the corner grows with the square of the days" : p.corner === 0 ? "drawn to scale" : "the corner is in the price strip, but isn’t sold";
  return (
    <>
      <Title x={(f.left + f.right) / 2} y={f.top + TITLE} testId="dr-title">
        {CAFE_TITLES[state.panel]}
      </Title>
      <Sheet p={p} sx={sx} sy={sy} at={[left, bottom]} middle={dollars(PRICE * CUPS)} lens={state.panel === "corner" ? `corner ${moneyChange(p.corner)}` : undefined} />
      <T x={X(PRICE / 2)} y={bottom + 12} color="input">
        {dollars(PRICE)}
      </T>
      {strip > 46 && (
        <T x={X(PRICE + p.da / 2)} y={bottom + 12} color="input">
          {moneyChange(p.da)}
        </T>
      )}
      <T x={left - 7} y={(top + bottom) / 2 + 2} anchor="end" color="output">
        {CUPS}
      </T>
      <T x={left - 7} y={(top + bottom) / 2 + 16} anchor="end" color="output">
        cups
      </T>
      {lower > 13 && (
        <T x={left - 7} y={top + lower / 2} anchor="end" color="output">
          {change(p.db)}
        </T>
      )}
      <Column x={split + 8} right={f.right - 12} top={top - 4} bottom={bottom + 6} rows={cafeRows(state)} />
      <T x={(f.left + f.right) / 2} y={f.bottom - FOOT} testId="dr-foot">
        {foot}
      </T>
    </>
  );
}

/** A side's length in the picture: three digits, so that it fits. */
const sideText = (v: number) => {
  const t = fmt(tidy(v), 3);
  return `${t.approx ? "≈" : ""}${t.text}`;
};

function Functions({ state, f }: Part) {
  const p = product(state);
  const now = productNow(state);
  const split = f.left + Math.min(0.58 * f.width, f.width - 152);
  const [left, right, top, bottom] = [f.left + 48, split - 12, f.top + 46, f.bottom - 46];
  const [W, H] = [Math.max(p.a, p.a + p.da), Math.max(p.b, p.b + p.db)];
  const s = Math.min((right - left) / W, (bottom - top) / H);
  // A very thin rectangle is made thicker, and the picture says so.
  const thin = 0.32;
  const sx = Math.min((right - left) / W, Math.max(s, (thin * H * s) / W));
  const sy = Math.min((bottom - top) / H, Math.max(s, (thin * W * s) / H));
  const same = Math.abs(sx - sy) < 1e-9;
  const per = tidy(p.total) / state.dx;
  const [F, G] = [FNS[state.f], FNS[state.g]];
  const mid = (top + bottom) / 2;
  return (
    <>
      <Title x={(f.left + f.right) / 2} y={f.top + TITLE} testId="dr-title">
        <tspan style={{ fill: cssVar("input") }}>{`f = ${F.label}`}</tspan>
        <tspan>{"  times  "}</tspan>
        <tspan style={{ fill: cssVar("output") }}>{`g = ${G.label}`}</tspan>
      </Title>
      <Sheet p={p} sx={sx} sy={sy} at={[left, mid + (H * sy) / 2]} middle="f · g" />
      <T x={left + (sx * p.a) / 2} y={mid + (H * sy) / 2 + 12} color="input">
        {sideText(p.a)}
      </T>
      <T x={left - 6} y={mid + (H * sy) / 2 - (p.b * sy) / 2} anchor="end" color="output">
        {sideText(p.b)}
      </T>
      <Column
        x={split + 6}
        right={f.right - 10}
        top={top - 6}
        bottom={bottom + 8}
        rows={[
          { text: `x ${eq(state.x)}, dx ${eq(state.dx)}`, bold: true, color: "point" },
          { text: `Δf · g ${eq(p.first)}`, color: "input", id: "dr-first" },
          { text: `f · Δg ${eq(p.second)}`, color: "output", id: "dr-second" },
          { text: `corner ${eq(p.corner)}`, color: "point", id: "dr-third" },
          { text: "all of it ÷ dx", rule: true },
          { text: eq(per), color: "point", id: "dr-average" },
          { text: "slope now", rule: true },
          { text: `f′g + fg′ ${eq(now.total)}`, bold: true, color: "slope", id: "dr-now" },
        ]}
      />
      <T x={(f.left + f.right) / 2} y={f.bottom - FOOT} testId="dr-foot">
        {same ? "both sides have the same scale" : "the thin side is drawn thicker than it is"}
      </T>
    </>
  );
}

// ---------- squares and cubes ----------

const VIEW: Camera = { yaw: -33, pitch: 26 };
const SLABS = ["input", "output", "vector"] as const satisfies readonly PaletteName[];

/** The bigger cube, pulled apart: the old cube, three slabs, three rods and a little cube in the corner. */
function Cube({ x, dx, box }: { x: number; dx: number; box: { left: number; right: number; top: number; bottom: number } }) {
  const gap = dx > 0 ? 0.13 * x : 0;
  const full = x + gap + dx;
  // Fitted to the largest step, so the old cube keeps its size while the slabs get thinner.
  const reach = Math.max(full, x * 1.13 + 0.5);
  const corners = [0, reach].flatMap((a) => [0, reach].flatMap((b) => [0, reach].map((c) => project([a, b, c], VIEW))));
  const [x0, x1, y0, y1] = [Math.min(...corners.map((c) => c[0])), Math.max(...corners.map((c) => c[0])), Math.min(...corners.map((c) => c[1])), Math.max(...corners.map((c) => c[1]))];
  const u = Math.min((box.right - box.left) / (x1 - x0), (box.bottom - box.top) / (y1 - y0));
  const at = (a: number, b: number, c: number): Px => {
    const [X, Y] = project([a, b, c], VIEW);
    return [(box.left + box.right) / 2 + u * (X - (x0 + x1) / 2), (box.top + box.bottom) / 2 + u * (Y - (y0 + y1) / 2)];
  };
  const span = (i: number): readonly [number, number] => (i ? [x + gap, full] : [0, x]);
  const cells = [0, 1].flatMap((i) => [0, 1].flatMap((j) => [0, 1].map((k) => ({ i, j, k })))).filter((c) => dx > 0 || c.i + c.j + c.k === 0);
  // Seen from this side, a piece is only ever hidden by pieces farther out, so those are drawn later.
  cells.sort((p, q) => p.i + p.j + p.k - (q.i + q.j + q.k));
  return (
    <g pointerEvents="none" data-testid="dr-cube">
      {cells.map(({ i, j, k }) => {
        const [[a0, a1], [b0, b1], [c0, c1]] = [span(i), span(j), span(k)];
        const out = i + j + k;
        const color = out === 0 ? "curve" : out === 1 ? SLABS[i ? 0 : j ? 1 : 2] : "highlight";
        const faces: [Px[], number][] = [
          [[at(a1, b0, c0), at(a1, b1, c0), at(a1, b1, c1), at(a1, b0, c1)], 62],
          [[at(a0, b1, c0), at(a1, b1, c0), at(a1, b1, c1), at(a0, b1, c1)], 38],
          [[at(a0, b0, c1), at(a1, b0, c1), at(a1, b1, c1), at(a0, b1, c1)], 50],
        ];
        return (
          <g key={`${i}${j}${k}`}>
            {faces.map(([pts, share], n) => (
              <path key={n} d={path(pts, true)} style={{ fill: `color-mix(in srgb, ${cssVar(color)} ${out === 0 ? share / 3 : out > 1 ? share + 30 : share}%, ${PAPER})`, stroke: out > 1 ? "var(--el-fg)" : cssVar(color), strokeWidth: out > 1 ? 0.6 : 1, strokeLinejoin: "round" }} />
            ))}
          </g>
        );
      })}
    </g>
  );
}

function Powers({ state, f }: Part) {
  const { n, x, dx } = state;
  const p = power(state);
  const split = f.left + Math.min(0.56 * f.width, f.width - 156);
  const [left, right, top, bottom] = [f.left + 40, split - 14, f.top + 42, f.bottom - 48];
  const u = Math.min(right - left, bottom - top) / Math.max(x + dx, x + 0.5);
  const y0 = (top + bottom) / 2 + (u * (x + 0.5)) / 2;
  const square = n === 2;
  return (
    <>
      <Title x={(f.left + f.right) / 2} y={f.top + TITLE} testId="dr-title">
        {square ? "A square grows by two strips" : "A cube grows by three slabs"}
      </Title>
      {square ? (
        <>
          <Sheet p={{ a: x, b: x, da: dx, db: dx, first: 0, second: 0, corner: 0, total: 0 }} sx={u} sy={u} at={[left, y0]} middle="x²" />
          <T x={left + (u * x) / 2} y={y0 + 12} color="input">
            x
          </T>
          {dx * u > 14 && (
            <T x={left + u * (x + dx / 2)} y={y0 + 12} color="input">
              dx
            </T>
          )}
          <T x={left - 8} y={y0 - (u * x) / 2} anchor="end" color="output">
            x
          </T>
          {dx * u > 14 && (
            <T x={left - 8} y={y0 - u * (x + dx / 2)} anchor="end" color="output">
              dx
            </T>
          )}
        </>
      ) : (
        <Cube x={x} dx={dx} box={{ left: f.left + 14, right: split - 6, top: top - 4, bottom: bottom + 10 }} />
      )}
      <Column
        x={split + 4}
        right={f.right - 10}
        top={top - 4}
        bottom={bottom + 8}
        rows={[
          { text: `x ${eq(x)}, dx ${eq(dx)}`, bold: true, color: "point" },
          { text: square ? `2 strips ${eq(p.sides)}` : `3 slabs ${eq(p.sides)}`, color: "input", id: "dr-first" },
          { text: `${square ? "corner" : "the rest"} ${eq(p.rest)}`, color: "point", id: "dr-third" },
          { text: "all of it ÷ dx", rule: true },
          { text: eq(p.total / dx), color: "point", id: "dr-average" },
          { text: `slope of ${square ? "x²" : "x³"}`, rule: true },
          { text: `${square ? "2x" : "3x²"} ${eq(p.slope)}`, bold: true, color: "slope", id: "dr-now" },
        ]}
      />
      <T x={(f.left + f.right) / 2} y={f.bottom - FOOT} testId="dr-foot">
        {square ? "each strip is x long and dx wide" : "each slab is x by x and dx thick; pulled apart to show it"}
      </T>
    </>
  );
}

// ---------- a rectangle of area 1 ----------

function Divide({ state, f }: Part) {
  const { x, dx } = state;
  const d = divide(state);
  const [left, right, top, bottom] = [f.left + 40, f.right - 12, f.top + 40, f.bottom - 46];
  const [XM, YM] = [3.7, 2.12];
  const u = Math.min((right - left) / XM, (bottom - top) / YM);
  const x0 = (left + right) / 2 - (u * XM) / 2;
  const X = (v: number) => x0 + u * v;
  const Y = (v: number) => bottom - u * v;
  const curve = Array.from({ length: 81 }, (_, i) => {
    const v = (1 / YM) * (XM * YM) ** (i / 80);
    return [X(v), Y(1 / v)] as Px;
  });
  const tall = (d.height - d.next) * u;
  return (
    <>
      <Title x={(f.left + f.right) / 2} y={f.top + TITLE} testId="dr-title">
        A rectangle whose area stays 1
      </Title>
      <g pointerEvents="none">
        <rect x={X(0)} y={Y(d.height)} width={u * x} height={u * d.height} style={{ fill: `color-mix(in srgb, ${cssVar("curve")} 10%, ${PAPER})`, stroke: cssVar("curve"), strokeWidth: 1.75 }} />
        {dx > 0 && <rect x={X(0)} y={Y(d.height)} width={u * x} height={tall} style={{ fill: cssVar("output"), fillOpacity: 0.32, stroke: cssVar("output"), strokeWidth: 1, strokeDasharray: "3 3" }} data-testid="dr-lost" />}
        {dx > 0 && <rect x={X(x)} y={Y(d.next)} width={u * dx} height={u * d.next} style={{ fill: cssVar("input"), fillOpacity: 0.55 }} data-testid="dr-gained" />}
        <path d={`M${X(0)} ${Y(YM)}V${Y(0)}H${X(XM)}`} style={{ fill: "none", stroke: AXIS, strokeWidth: 1.5 }} />
        <path d={path(curve)} style={stroke("curve", 2.5)} data-testid="dr-curve" />
      </g>
      <Dot at={[X(x), Y(d.height)]} />
      <T x={X(x / 2)} y={Y(0) + 13} color="input">
        {`x ${eq(x)}`}
      </T>
      <T x={X(0) - 7} y={Y(d.height / 2)} anchor="end" color="output">
        1/x
      </T>
      <Column
        x={X(1.75)}
        right={f.right - 14}
        top={top}
        bottom={Math.min(Y(0.72), top + 118 * textScale(f))}
        rows={[
          { text: `gained right ${eq(d.moved)}`, color: "input", id: "dr-first" },
          { text: `lost on top ${eq(d.moved)}`, color: "output", id: "dr-second" },
          { text: `change of height ÷ dx: ${num(d.average)}`, color: "point", rule: true, id: "dr-average" },
          { text: `slope −1/x² ${eq(d.slope)}`, color: "slope", bold: true, id: "dr-now" },
        ]}
      />
      <T x={(f.left + f.right) / 2} y={f.bottom - FOOT} testId="dr-foot">
        {`x${plus(dx)} wide, so it must be lower to keep the area`}
      </T>
    </>
  );
}

// ---------- three number lines ----------

interface Line {
  name: string;
  value: string;
  change: string;
  color: PaletteName;
}

/** How long a step is drawn: longer for a faster rate, but not in proportion (each line has its own scale). */
const drawn = (rate: number, room: number) => (rate === 0 ? 0 : Math.min(room, Math.max(16, 52 * Math.abs(rate) ** 0.3)));

function Lines({ f, title, lines, rates, c, foot }: { f: PixelFrame; title: string; lines: readonly [Line, Line, Line]; rates: readonly [string, string]; c: Chain; foot: string }) {
  const [left, right] = [f.left + 18, f.right - 18];
  const [y1, y3] = [f.top + 66, f.bottom - 62];
  const ys = [y1, (y1 + y3) / 2, y3];
  const mid = (left + right) / 2 - 6;
  const room = (right - left) / 2 - 78;
  const sign = [1, Math.sign(c.du), Math.sign(c.dy)];
  const wide = Math.max(1, f.width / 420);
  const len = [44 * wide, drawn(c.du / c.dx, room / wide) * wide, drawn(c.dy / c.dx, room / wide) * wide];
  const ends = ys.map((_, i) => mid + sign[i] * len[i]);
  return (
    <>
      <Title x={(f.left + f.right) / 2} y={f.top + TITLE} testId="dr-title">
        {title}
      </Title>
      {lines.map((l, i) => (
        <g key={i} pointerEvents="none">
          <line x1={left} x2={right} y1={ys[i]} y2={ys[i]} style={{ stroke: AXIS, strokeWidth: 1.75 }} />
          {len[i] > 0 && <Arrow from={[mid, ys[i]]} to={[ends[i], ys[i]]} color={l.color} width={6} head={14} testId={`dr-step-${i}`} />}
          <Dot at={[mid, ys[i]]} color={l.color} />
          <T x={left} y={ys[i] + 15} anchor="start" size={13} color={l.color}>
            {l.name}
          </T>
          <T x={mid} y={ys[i] + 15} color={l.color} testId={`dr-value-${i}`}>
            {l.value}
          </T>
          <T x={sign[i] < 0 ? ends[i] - 8 : ends[i] + 8} y={ys[i] - 14} anchor={sign[i] < 0 ? "end" : "start"} size={13} color={l.color} bold testId={`dr-change-${i}`}>
            {l.change}
          </T>
        </g>
      ))}
      {rates.map((r, i) => {
        const y = (ys[i] + ys[i + 1]) / 2 + 4;
        return (
          <g key={i} pointerEvents="none">
            <path d={`M${right - 6} ${ys[i] + 9}q12 ${(ys[i + 1] - ys[i]) / 2 - 9} 0 ${ys[i + 1] - ys[i] - 20}`} style={{ fill: "none", stroke: AXIS, strokeWidth: 1.5 }} />
            <path d={`M${right - 6} ${ys[i + 1] - 9}l-1 -9m1 9l8 -5`} style={{ fill: "none", stroke: AXIS, strokeWidth: 1.5, strokeLinecap: "round" }} />
            <T x={right - 12} y={y} anchor="end" size={13} testId={`dr-rate-${i}`}>
              {r}
            </T>
          </g>
        );
      })}
      <T x={(f.left + f.right) / 2} y={f.bottom - 31} size={14} bold color="slope" testId="dr-now">
        {foot}
      </T>
      <T x={(f.left + f.right) / 2} y={f.bottom - FOOT}>
        each line has its own scale
      </T>
    </>
  );
}

function CafeChain({ state, f }: Part) {
  const c = cafeChain(state);
  return (
    <Lines
      f={f}
      title="Rates multiply"
      c={c}
      lines={[
        { name: "days", value: "0", change: change(c.dx), color: "point" },
        { name: "price", value: dollars(PRICE), change: moneyChange(c.du), color: "input" },
        { name: "cups", value: num(CUPS), change: change(c.dy), color: "output" },
      ]}
      rates={[`× ${num(state.rise)} dollars per day`, `× (−${CUPS_PER_DOLLAR}) cups per dollar`]}
      foot={`${num(state.rise)} · (−${CUPS_PER_DOLLAR}) ${eq(c.total)} cups per day`}
    />
  );
}

function FunctionChain({ state, f }: Part) {
  const c = chain(state);
  return (
    <Lines
      f={f}
      title={`y = ${OUTER[state.outer].label}  with  u = ${INNER[state.inner].label}`}
      c={c}
      lines={[
        { name: "x", value: num(c.x), change: change(c.dx), color: "point" },
        { name: `u = ${INNER[state.inner].label}`, value: num(c.u), change: change(c.du), color: "input" },
        { name: `y = ${OUTER[state.outer].label}`, value: num(c.y), change: change(c.dy), color: "output" },
      ]}
      rates={[`slope now ${num(c.inner)}`, `slope now ${num(c.outer)}`]}
      foot={productText(c.inner, c.outer)}
    />
  );
}

// ---------- the page's picture ----------

function Picture({ state }: Props) {
  const f = usePixelFrame();
  const Part = { cafe: Cafe, functions: Functions, powers: Powers, divide: Divide, "cafe-chain": CafeChain, chain: FunctionChain }[state.view];
  return <Part state={state} f={f} />;
}

function labelFor(s: RulesState): string {
  switch (s.view) {
    case "cafe": {
      const p = cafe(s);
      const now = `A rectangle for the café’s takings: 3 dollars wide, 200 cups tall, 600 dollars`;
      return s.h === 0 ? now : `${now}. After ${days(s.h)} the price strip is ${moneyChange(p.first)}, the cups strip ${moneyChange(p.second)} and the corner ${moneyChange(p.corner)}`;
    }
    case "functions": {
      const now = productNow(s);
      return `A rectangle f by g with f = ${FNS[s.f].label} and g = ${FNS[s.g].label} at x = ${num(s.x)}. The slope of the product is ${num(now.total)}`;
    }
    case "powers":
      return `A ${s.n === 2 ? "square" : "cube"} with side ${num(s.x)} that grows by ${num(s.dx)} on ${s.n === 2 ? "two sides" : "three faces"}. The slope is ${num(power(s).slope)}`;
    case "divide":
      return `A rectangle ${num(s.x)} wide and 1/x tall under the curve y = 1/x. Its area is 1. The slope of the curve is ${num(divide(s).slope)}`;
    case "cafe-chain":
      return `Three number lines: days, price and cups. The price changes by ${num(s.rise)} dollars per day and the cups by −40 per dollar, together ${num(cafeChain(s).total)} cups per day`;
    case "chain": {
      const c = chain(s);
      return `Three number lines: x, u = ${INNER[s.inner].label} and y = ${OUTER[s.outer].label}. The slopes are ${num(c.inner)} and ${num(c.outer)}, together ${num(c.total)}`;
    }
  }
}

export function Visual(props: Props) {
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.75} minHeight={262} maxHeight={480} label={labelFor(props.state)} testId="dr-main">
      <Picture {...props} />
    </MafsFrame>
  );
}
