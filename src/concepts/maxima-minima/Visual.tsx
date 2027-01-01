"use client";

import type { ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { Curve, DragDot, Strip, T, Tangent, Ticks, Title, graphIn, placeLabels, textScale, type Area, type StripPart } from "@/components/graph/kit";
import { AXIS, Dot, path, stroke, type Px } from "@/components/surface/kit";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame } from "@/lib/hooks/usePixelFrame";
import { num } from "@/lib/math/terms";
import { cssVar } from "@/lib/palette";
import { FAN, apex, atText, bendParts, bestText, candidates, capital, fnOf, jet, landing, oneMore, partner, slopeParts, slopeText, snap, valueText, type Candidate, type HighControl, type HighState, type Part } from "./math";

type Props = ConceptViewProps<HighState, HighControl>;

/** The line of numbers under the title. */
function Line({ children }: { children: ReactNode }) {
  const f = usePixelFrame();
  return (
    <T x={(f.left + f.right) / 2} y={f.top + 37 * textScale(f)} size={13} testId="hl-line">
      {children}
    </T>
  );
}

// ---------- the garden ----------

const GARDEN_TITLE: Partial<Record<HighState["look"], string>> = { one: "One jet, at 30°", guess: "Same water, same speed", partner: "Partners add up to 90°", aim: "How much does 1° matter?" };

function gardenLine(s: HighState): string {
  const d = valueText(fnOf(s), landing(s.x));
  const at = `${num(s.x)}°`;
  if (s.look === "aim") return `${at}: lands ${d} away. 1° more: ${centimeters(oneMore(s.x))}`;
  if (s.look === "partner" && s.x !== 45) return `${at} and ${num(partner(s.x))}°: both land ${d} away`;
  return `${at}: lands ${d} away`;
}
/** "≈ −0.6 cm": one decimal is enough here. */
export function centimeters(cm: number): string {
  const r = Math.round(cm * 10) / 10;
  return `≈ ${r < 0 ? "−" : "+"}${Math.abs(r)} cm`;
}

function Garden({ state, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const { look, x, flow } = state;
  // One scale for both directions, so 45° looks like 45°.
  const [top, bottom] = [f.top + 50 * k, f.bottom - 30 * k];
  const u = Math.min((f.width - 48) / 10.4, (bottom - top) / 5.25);
  const left = f.left + (f.width - 10.4 * u) / 2 + 0.1 * u;
  const area: Area = { left, right: left + 10.3 * u, top: bottom - 5.25 * u, bottom };
  const g = graphIn(f, area, [0, 10.3], [0, 5.25]);
  const at = ([a, b]: readonly [number, number]): Px => [g.X(a), g.Y(b)];
  const curve = (deg: number, to = 1) => path(Array.from({ length: 61 }, (_, i) => at(jet(deg, (to * i) / 60))));
  const other = partner(x);
  const pair = look === "partner" && Math.abs(other - x) > 0.01;
  // In the story the first jet is already on the ground while its partner is on its way.
  const main = look === "one" || look === "free" || look === "aim" ? flow : 1;
  const water = at(jet(x, main));
  const landed = at([landing(x), 0]);
  const nozzle = 1.5;
  const nose = (deg: number): Px => at([nozzle * Math.cos((deg * Math.PI) / 180), nozzle * Math.sin((deg * Math.PI) / 180)]);
  const snapNose = (p: Px): Px => nose(snap((Math.atan2(Math.max(0, g.yOf(p[1])), Math.max(1e-9, g.xOf(p[0]))) * 180) / Math.PI, 1, [0, 90]));
  const angleOf = (p: Px) => snap((Math.atan2(g.yOf(p[1]), g.xOf(p[0])) * 180) / Math.PI, 1, [0, 90]);
  // The label of the lower jet goes under its top, the one of the higher jet above it.
  const label = (deg: number, above: boolean) => {
    const [lx, ly] = at([landing(deg) / 2, apex(deg)]);
    return (
      <T x={Math.max(lx, area.left + 24)} y={ly + (above ? -11 : 12) * k} size={13} color="input" bold>
        {`${num(deg)}°`}
      </T>
    );
  };
  return (
    <>
      <Title testId="hl-title">{GARDEN_TITLE[look] ?? "The sprinkler"}</Title>
      <g pointerEvents="none">
        <Line>{look === "guess" ? `30°: lands ${valueText(fnOf(state), landing(30))} away` : gardenLine(state)}</Line>
        <Ticks g={g} xs={[0, 2, 4, 6, 8, 10]} xText={(v) => (v === 10 ? "10 m" : String(v))} />
        <line x1={area.left - 6} x2={area.right + 6} y1={bottom} y2={bottom} style={{ stroke: AXIS, strokeWidth: 2 }} />
        <g opacity={0.35} data-testid="hl-fan">
          {FAN.map((deg, i) => {
            const show = Math.min(1, Math.max(0, state.fan - i));
            return show > 0 && <path key={deg} d={curve(deg, show)} style={stroke("curve", 1.25)} />;
          })}
        </g>
        {look === "one" && <path d={curve(x)} style={stroke("input", 1.5, "2 5")} opacity={0.6} />}
        {look === "guess" && (
          <>
            <path d={path([at([0, 0]), at([2.1 * 0.5, 2.1 * (Math.sqrt(3) / 2)])])} style={stroke("curve", 2, "5 4")} />
            <T x={g.X(1.3)} y={g.Y(2.25)} anchor="start" size={13}>
              60°: farther, nearer or the same?
            </T>
          </>
        )}
        {pair && <path d={curve(other, flow)} style={stroke("input", 3, "7 5")} data-testid="hl-partner" />}
        <path d={curve(x, main)} style={stroke("input", 3.5)} data-testid="hl-jet" />
        {label(x, !pair || x > 45)}
        {pair && label(other, other > 45)}
        {look === "one" && flow > 0 && flow < 1 && <Dot at={water} color="input" r={5.5} testId="hl-drop" />}
        {main === 1 && <Dot at={landed} color="output" testId="hl-landing" />}
      </g>
      {isEnabled("x") && look !== "one" && look !== "guess" && <DragDot g={g} at={nose(x)} active snap={snapNose} onMove={(p) => update({ x: angleOf(p) })} color="input" />}
    </>
  );
}

// ---------- a graph with its strips ----------

const GRAPH_TITLE: Record<HighState["look"], string> = {
  one: "",
  guess: "",
  partner: "",
  aim: "",
  flat: "At the top the slope is 0",
  nopeak: "Flat, but no peak",
  ends: "Is the hilltop the highest point?",
  bend: "Which way does it bend?",
  free: "",
};

const signStrip = (p: Part, fine: boolean): StripPart => ({ from: p.from, to: p.to, strong: p.sign > 0, text: p.sign > 0 ? `+ ${fine ? "farther" : "rising"}` : p.sign < 0 ? `− ${fine ? "nearer" : "falling"}` : "flat", short: p.sign > 0 ? "+" : p.sign < 0 ? "−" : "0" });
const bendStrip = (p: Part): StripPart => ({ from: p.from, to: p.to, strong: p.sign > 0, text: p.sign > 0 ? "bends up" : p.sign < 0 ? "bends down" : "straight", short: p.sign > 0 ? "up" : p.sign < 0 ? "down" : "–" });

function GraphView({ state, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const { look, a, b, x } = state;
  const fn = fnOf(state);
  const free = look === "free";
  const withPoint = look !== "ends";
  const withEnds = look === "ends" || free;
  const strips = free ? 2 : look === "ends" ? 0 : 1;
  const bar = 18 * k;
  const bottom = f.bottom - 10 - strips * (bar + 4) - 22 * k;
  const area: Area = { left: f.left + 34 * k, right: f.right - 26 * k, top: f.top + 70 * k, bottom };
  const g = graphIn(f, area, fn.domain, [fn.bottom, fn.top]);
  const at = (v: number): Px => [g.X(v), g.Y(fn.f(v))];
  const from = withEnds ? a : fn.domain[0];
  const to = withEnds ? b : fn.domain[1];
  const slope = fn.d(x);
  const stripY = bottom + 22 * k;
  const list = candidates(state);
  const snapX = (step: number, lo: number, hi: number) => (p: Px) => at(snap(g.xOf(p[0]), step, [lo, hi]));
  const moved = (p: Px, step: number) => snap(g.xOf(p[0]), step, fn.domain);
  const line =
    look === "ends" ? `highest: ${bestText(state, "highest")}`.replace(/ \([^)]*\)/g, "") : slope === null ? `${capital(atText(fn, x))}: ${valueText(fn, fn.f(x))}, a corner, no slope` : `${capital(atText(fn, x))}: ${valueText(fn, fn.f(x))}, slope ${slopeText(fn, x)}`;

  return (
    <>
      <Title testId="hl-title">{GRAPH_TITLE[look] || (fn.id === "sprinkler" ? "How far, for every angle" : fn.ux ? "The trail" : fn.formula.replace("e^(−x²/2)", "The bell curve"))}</Title>
      <g pointerEvents="none">
        <Line>{line}</Line>
        <Ticks g={g} xs={fn.xs} ys={fn.ys} xText={(v) => `${num(v)}${fn.ux === "°" || v === fn.domain[1] ? fn.ux : ""}`} />
        <line x1={area.left - 4} x2={area.right + 4} y1={g.Y(Math.max(0, fn.bottom))} y2={g.Y(Math.max(0, fn.bottom))} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
        {withEnds && (
          <>
            <Curve g={g} y={fn.f} from={fn.domain[0]} to={fn.domain[1]} width={2} opacity={0.3} />
            {[a, b].map((v, i) => (
              <line key={i} x1={g.X(v)} x2={g.X(v)} y1={bottom} y2={g.Y(fn.f(v))} style={{ stroke: cssVar("input"), strokeWidth: 1.75, strokeDasharray: "4 4" }} />
            ))}
          </>
        )}
        <Curve g={g} y={fn.f} from={from} to={to} width={3.25} testId="hl-curve" />
        {(look === "flat" || look === "nopeak" || withEnds) && fn.flats.filter((v) => v > from && v < to).map((v) => <Tangent key={v} g={g} at={[v, fn.f(v)]} slope={0} reach={withEnds ? 20 : 30} width={2.25} />)}
        {look === "bend" && fn.bends.map((v) => <line key={v} x1={g.X(v)} x2={g.X(v)} y1={g.Y(fn.f(v)) + 8} y2={bottom} style={{ stroke: cssVar("area"), strokeWidth: 1.5, strokeDasharray: "3 4" }} />)}
        {withPoint && slope !== null && <Tangent g={g} at={[x, fn.f(x)]} slope={slope} reach={60 * k} testId="hl-tangent" />}
        {withEnds && <Marks list={list} at={at} curve={Array.from({ length: 241 }, (_, i) => at(a + ((b - a) * i) / 240))} edges={{ left: f.left + 6, right: f.right - 6 }} floor={bottom} k={k} words={(c) => `${c.highest && !c.lowest ? "highest: " : c.lowest && !c.highest ? "lowest: " : ""}${valueText(fn, c.y)}`} />}
        {strips > 0 && look !== "bend" && <Strip g={g} y={stripY} height={bar} color="slope" parts={(withEnds ? slopeParts(state) : slopeParts({ fn: fn.id, a: from, b: to })).map((p) => signStrip(p, fn.id === "sprinkler"))} testId="hl-sign" />}
        {(look === "bend" || free) && <Strip g={g} y={stripY + (free ? bar + 4 : 0)} height={bar} color="area" parts={(withEnds ? bendParts(state) : bendParts({ fn: fn.id, a: from, b: to })).map(bendStrip)} testId="hl-bend" />}
      </g>
      {withEnds && (
        <>
          <DragDot g={g} at={at(a)} active={isEnabled("ends")} snap={snapX(fn.endStep, fn.domain[0], b - fn.endStep)} onMove={(p) => update({ a: moved(p, fn.endStep) })} color="input" />
          <DragDot g={g} at={at(b)} active={isEnabled("ends")} snap={snapX(fn.endStep, a + fn.endStep, fn.domain[1])} onMove={(p) => update({ b: moved(p, fn.endStep) })} color="input" />
        </>
      )}
      {withPoint && <DragDot g={g} at={at(x)} active={isEnabled("x")} snap={snapX(fn.step, fn.domain[0], fn.domain[1])} onMove={(p) => update({ x: moved(p, fn.step) })} testId="hl-point" />}
    </>
  );
}

/** The candidates: their heights, and which one is the highest or the lowest of the stretch. */
function Marks({ list, at, curve, edges, floor, k, words }: { list: readonly Candidate[]; at: (x: number) => Px; curve: readonly Px[]; edges: { left: number; right: number }; floor: number; k: number; words: (c: Candidate) => string }) {
  // The highest and the lowest get their places first.
  const order = [...list].sort((p, q) => Number(q.highest || q.lowest) - Number(p.highest || p.lowest));
  const spots = placeLabels(
    order.map((c) => {
      const [x, y] = at(c.x);
      const left = c === list[0];
      const side = left ? 1 : -1;
      const anchor = left ? "start" : "end";
      const above = { x, y: y - 16 * k, anchor: "middle" } as const;
      const below = { x, y: y + 15 * k, anchor: "middle" } as const;
      const under = { x: x + side * 12, y: y - 9 * k, anchor } as const;
      const beside = { x: x + side * 12, y: y + 15 * k, anchor } as const;
      const places = c.kind === "end" ? [above, under, beside] : [above, below];
      return { text: words(c), places: places.filter((p) => p.y + 7 * k < floor || p === above || p === under), optional: !c.highest && !c.lowest };
    }),
    curve,
    edges,
    k,
  );
  return (
    <>
      {order.map((c, i) => {
        const spot = spots[i];
        return (
          <g key={c.x} data-testid={`hl-mark-${c.kind}`}>
            {c.kind !== "end" && <Dot at={at(c.x)} color="slope" r={5} />}
            {spot && (
              <T x={spot.x} y={spot.y} anchor={spot.anchor} size={12.5} bold={c.highest || c.lowest} color="output">
                {spot.text}
              </T>
            )}
          </g>
        );
      })}
    </>
  );
}

// ---------- the page's picture ----------

function labelFor(s: HighState): string {
  const fn = fnOf(s);
  if (s.view === "garden") {
    if (s.look === "guess") return "A garden sprinkler. Its jet at 30 degrees lands about 8.66 meters away. A dashed line shows the direction 60 degrees";
    return `A garden sprinkler. ${gardenLine(s)}`;
  }
  const where = `The graph of ${fn.id === "sprinkler" ? "the distance for every angle" : fn.id === "trail" ? "the trail’s height" : fn.formula}`;
  if (s.look === "ends") return `${where}. Highest on the stretch: ${bestText(s, "highest")}. Lowest: ${bestText(s, "lowest")}`;
  return `${where}. ${capital(atText(fn, s.x))} its height is ${valueText(fn, fn.f(s.x))} and its slope is ${slopeText(fn, s.x)}`;
}

export function Visual(props: Props) {
  const { state } = props;
  return (
    <MafsFrame key={state.view} viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.75} minHeight={240} maxHeight={480} label={labelFor(state)} testId="hl-main">
      {state.view === "garden" ? <Garden {...props} /> : <GraphView {...props} />}
    </MafsFrame>
  );
}
