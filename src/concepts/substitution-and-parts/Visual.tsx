"use client";

import type { ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { Curve, DragDot, T, Ticks, Title, graphIn, textScale, type Area, type Graph } from "@/components/graph/kit";
import { AXIS, Dot, path, stroke, type Px } from "@/components/surface/kit";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame } from "@/lib/hooks/usePixelFrame";
import { num } from "@/lib/math/terms";
import { cssVar, type PaletteName } from "@/lib/palette";
import { DOOR_STEP, HOUR, J_MAX, PEOPLE, angleAt, angleText, arrival, big, cosineSums, crowd, crowdSums, eqAngle, filmOf, nearestStop, onScreen, placeText, stripOf, type Film, type UndoControl, type UndoState } from "./math";

type Props = ConceptViewProps<UndoState, UndoControl>;

/** The line of numbers under the title. */
function Line({ children }: { children: ReactNode }) {
  const f = usePixelFrame();
  return (
    <T x={(f.left + f.right) / 2} y={f.top + 37 * textScale(f)} size={13} testId="un-line">
      {children}
    </T>
  );
}
/** The region between a curve and the axis. */
function Under({ g, y, from, to, color, opacity = 0.2, line, testId }: { g: Graph; y: (x: number) => number; from: number; to: number; color: PaletteName; opacity?: number; line?: number; testId?: string }) {
  if (to <= from) return null;
  const top = Array.from({ length: 97 }, (_, i): Px => {
    const x = from + ((to - from) * i) / 96;
    return [g.X(x), g.Y(y(x))];
  });
  return <path d={path([[g.X(from), g.Y(0)], ...top, [g.X(to), g.Y(0)]], true)} style={{ fill: cssVar(color), fillOpacity: opacity, stroke: line ? cssVar(color) : "none", strokeWidth: line }} data-testid={testId} />;
}
const snapStep = (v: number, step: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(v / step) * step));

// ---------- a film and what it shows ----------

const liters = (v: number) => `${num(v)} ${v === 1 ? "liter" : "liters"}`;

function filmTitle(s: UndoState): string {
  switch (s.look) {
    case "real":
      return "The tap, minute by minute";
    case "guess":
      return "Less water, more, or 8 liters?";
    case "strips":
      return "Strip by strip";
    case "rule":
      return "The height times the film’s speed";
    case "hump":
      return s.both > 0 ? "The sine arch, played as a film" : "A hump with a sharp top";
    case "answer":
      return "Another shape, the same water";
    default:
      return s.scene === "hump" ? "A hump and a sine arch" : "The tap and the film";
  }
}
function filmLine(s: UndoState): string {
  const m = filmOf(s);
  const x = m.xOf(s.u);
  const sum = m.F(s.u);
  if (s.scene === "hump") {
    if (s.look === "hump" && s.both === 0) return "3x² · sin(x³)";
    return `area so far: ${num(sum)} under each`;
  }
  switch (s.look) {
    case "real":
      return `after ${num(s.u)} min: ${liters(sum)}`;
    case "guess":
      return "in reality: 8 liters in 4 minutes";
    case "strips": {
      const p = stripOf(m, s.k);
      return `${num(p.speed)} times as fast: ${liters(p.area)} each`;
    }
    case "rule":
      return `screen: ${num(x)} min, film minute ${num(s.u)}`;
    default:
      return `${liters(sum)} on the screen, ${liters(sum)} in reality`;
  }
}

function FilmView({ state: s, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const m: Film = filmOf(s);
  const { look } = s;
  const hump = s.scene === "hump";
  const area: Area = { left: f.left + 32 * k, right: f.right - 24 * k, top: f.top + 70 * k, bottom: f.bottom - 28 * k };
  const g = graphIn(f, area, [0, m.uMax], [0, m.top]);
  const x = m.xOf(s.u);
  const screen = (v: number) => onScreen(m, v);
  const guess = look === "guess";
  const withScreen = look !== "real";
  // The tap is there from the start, and the sine arch fades in.
  const real = hump ? s.both : 1;
  const whole = guess || look === "strips";
  const [xEnd, uEnd] = whole ? [m.xMax, m.uMax] : [x, s.u];
  const strip = look === "strips" || (look === "free" && s.strips) ? stripOf(m, s.k) : null;
  const ends = look === "rule" || look === "free";
  const at: Px = [g.X(x), g.Y(screen(x))];
  const snapX = (p: Px) => nearestStop(m, m.uOf(Math.min(m.xMax, Math.max(0, g.xOf(p[0])))));
  const realAt: Px = [g.X(s.u), g.Y(m.f(s.u))];
  const snapU = (p: Px) => nearestStop(m, g.xOf(p[0]));
  const peak = hump ? 1.24 : 1.549;
  return (
    <>
      <Title testId="un-title">{filmTitle(s)}</Title>
      <g pointerEvents="none">
        <Line>{filmLine(s)}</Line>
        <Ticks g={g} xs={hump ? [0, 3, 6, 9, 12].map(angleAt) : [0, 1, 2, 3, 4]} ys={hump ? [1, 2, 3, 4] : [3, 6, 9]} xText={(v) => (hump ? angleText((v * 12) / Math.PI) : v === 4 ? "4 min" : String(v))} />
        {!hump && (
          <T x={f.left + 8} y={area.top - 11 * k} anchor="start" size={11}>
            liters per minute
          </T>
        )}
        <g opacity={real}>
          <Under g={g} y={m.f} from={0} to={uEnd} color="area" testId="un-real-area" />
          <Curve g={g} y={m.f} from={0} to={m.uMax} color="area" width={look === "real" ? 1.5 : 2.5} opacity={look === "real" ? 0.35 : 1} testId="un-real" />
          {look === "real" && <Curve g={g} y={m.f} from={0} to={s.u} color="area" width={3.25} />}
          {withScreen && (
            <T x={g.X(0.77 * m.uMax)} y={g.Y(m.f(0.77 * m.uMax)) - 17 * k} anchor="start" size={13} color="area">
              {hump ? "sin u" : "in reality"}
            </T>
          )}
        </g>
        {withScreen && (
          <>
            {!guess && <Under g={g} y={screen} from={0} to={xEnd} color="output" testId="un-screen-area" />}
            <Curve g={g} y={screen} from={0} to={m.xMax} color="output" width={2.5} dash={guess ? "6 5" : undefined} n={200} testId="un-screen" />
            <T x={g.X(peak) + 24 * k} y={g.Y(screen(peak)) + 8 * k} anchor="start" size={13} color="output">
              {hump ? "3x² · sin(x³)" : guess ? "on the screen: ?" : "on the screen"}
            </T>
          </>
        )}
        {strip && (
          <g data-testid="un-strips">
            <g opacity={real}>
              <Under g={g} y={m.f} from={strip.u0} to={strip.u1} color="area" opacity={0.55} line={1.5} />
            </g>
            <Under g={g} y={screen} from={strip.x0} to={strip.x1} color="output" opacity={0.6} line={1.5} />
          </g>
        )}
        {ends && (
          <>
            <path d={path([at, [at[0], area.bottom]])} style={stroke("output", 1.75, "4 4")} />
            <path d={path([realAt, [realAt[0], area.bottom]])} style={stroke("area", 1.75, "4 4")} />
          </>
        )}
        <line x1={area.left - 4} x2={area.right + 4} y1={area.bottom} y2={area.bottom} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
        {ends && <Dot at={realAt} color="area" r={5} />}
      </g>
      {look === "real" && <DragDot g={g} at={realAt} active={isEnabled("u")} snap={(p) => [g.X(snapU(p)), g.Y(m.f(snapU(p)))]} onMove={(p) => update({ u: snapU(p) })} color="input" testId="un-point" />}
      {withScreen && !whole && (!hump || s.both > 0) && (
        <DragDot
          g={g}
          at={at}
          active={isEnabled("u")}
          snap={(p) => {
            const v = m.xOf(snapX(p));
            return [g.X(v), g.Y(screen(v))];
          }}
          onMove={(p) => update({ u: snapX(p) })}
          color="input"
          testId="un-point"
        />
      )}
    </>
  );
}

// ---------- the crowd ----------

/** "minute 30", "minute ≈ 41.23" */
export const minute = (t: number) => `minute ${num(t)}`;

function CrowdView({ state: s, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const twice = s.look === "twice";
  const area: Area = { left: f.left + 36 * k, right: f.right - 30 * k, top: f.top + 70 * k, bottom: f.bottom - 28 * k };
  const g = graphIn(f, area, [0, HOUR], [0, PEOPLE]);
  const T0 = s.T;
  const sums = crowdSums(T0);
  const t = arrival(s.person);
  const curve = Array.from({ length: 97 }, (_, i): Px => {
    const v = (T0 * i) / 96;
    return [g.X(v), g.Y(crowd(v))];
  });
  const [right, top] = [g.X(T0), g.Y(sums.people)];
  const rowY = g.Y(s.person);
  // Names go into the two parts only when they fit.
  const roomy = T0 > 42;
  const label = rowY < area.top + 26 * k ? 13 * k : -13 * k;
  const doorStop = (p: Px) => snapStep(g.xOf(p[0]), DOOR_STEP, DOOR_STEP, HOUR);
  return (
    <>
      <Title testId="un-title">{twice ? "Every person: arriving + waiting = 60" : s.look === "parts" ? "One box, two parts" : "The crowd in front of the doors"}</Title>
      <g pointerEvents="none">
        <Line>{twice ? `person ${s.person} comes in ${minute(t)}, waits ${num(HOUR - t)}` : `${num(sums.people)} people wait ${num(sums.average)} min on average`}</Line>
        <Ticks g={g} xs={[0, 10, 20, 30, 40, 50, 60]} ys={[60, 120, 180]} xText={(v) => (v === 60 ? "60 min" : String(v))} />
        <T x={f.left + 8} y={area.top - 20 * k} anchor="start" size={11}>
          people
        </T>
        <path d={path([...curve, [g.X(0), top]], true)} style={{ fill: cssVar("output"), fillOpacity: twice ? 0.1 : 0.24 }} data-testid="un-arrivals" />
        <path d={path([...curve, [right, g.Y(0)]], true)} style={{ fill: cssVar("area"), fillOpacity: twice ? 0.1 : 0.24 }} data-testid="un-waiting" />
        <Curve g={g} y={crowd} from={0} to={HOUR} width={1.5} opacity={0.35} />
        <Curve g={g} y={crowd} from={0} to={T0} width={3} testId="un-crowd" />
        <path d={path([[g.X(0), g.Y(0)], [g.X(0), top], [right, top], [right, g.Y(0)]], true)} style={stroke("curve", 1.5, "5 4")} />
        {twice && (
          <g data-testid="un-row">
            <path d={path([[g.X(0), rowY], [g.X(t), rowY]])} style={{ ...stroke("output", 7), strokeLinecap: "butt" }} />
            <path d={path([[g.X(t), rowY], [right, rowY]])} style={{ ...stroke("area", 7), strokeLinecap: "butt" }} />
            <Dot at={[g.X(t), rowY]} />
            {t > 17 && (
              <T x={g.X(t / 2)} y={rowY + label} size={13} color="output" bold>
                on the way
              </T>
            )}
            {HOUR - t > 12 && (
              <T x={g.X((t + HOUR) / 2)} y={rowY + label} size={13} color="area" bold>
                waiting
              </T>
            )}
          </g>
        )}
        {!twice && roomy && (
          <>
            <T x={g.X(0.3 * T0)} y={g.Y(0.72 * sums.people) - 8 * k} size={13} color="output" bold>
              arrival times
            </T>
            <T x={g.X(0.3 * T0)} y={g.Y(0.72 * sums.people) + 9 * k} size={13} color="output">
              {big(sums.arrivals)}
            </T>
            <T x={g.X(0.78 * T0)} y={g.Y(0.2 * sums.people) - 8 * k} size={13} color="area" bold>
              waiting
            </T>
            <T x={g.X(0.78 * T0)} y={g.Y(0.2 * sums.people) + 9 * k} size={13} color="area">
              {big(sums.waiting)}
            </T>
          </>
        )}
        <line x1={area.left - 4} x2={area.right + 4} y1={area.bottom} y2={area.bottom} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
      </g>
      {!twice && <DragDot g={g} at={[right, top]} active={isEnabled("T")} snap={(p) => [g.X(doorStop(p)), g.Y(crowd(doorStop(p)))]} onMove={(p) => update({ T: doorStop(p) })} color="input" testId="un-point" />}
    </>
  );
}

// ---------- x · cos x ----------

function CosineView({ state: s, update, isEnabled }: Props) {
  const f = usePixelFrame();
  const k = textScale(f);
  const row = s.look === "row";
  const last = row ? 6 : J_MAX;
  const area: Area = { left: f.left + 32 * k, right: f.right - 26 * k, top: f.top + 62 * k, bottom: f.bottom - 28 * k };
  const g = graphIn(f, area, [0, angleAt(last)], row ? [0, 1.02] : [-1.05, 1.05]);
  const c = cosineSums(s.j);
  const { b } = c;
  const inside = s.j <= 6;
  const top = Math.sin(b);
  const at: Px = [g.X(b), g.Y(top)];
  const curve = Array.from({ length: 97 }, (_, i): Px => {
    const v = (b * i) / 96;
    return [g.X(v), g.Y(Math.sin(v))];
  });
  const r = angleAt(s.q);
  const snapJ = (p: Px) => Math.round(Math.min(last, Math.max(0, (g.xOf(p[0]) * 12) / Math.PI)));
  return (
    <>
      <Title testId="un-title">The area for x · cos x</Title>
      <g pointerEvents="none">
        <Line>{`${num(c.box)} − ${c.under < 0 ? `(${num(c.under)})` : num(c.under)} ${num(c.rest).startsWith("≈") ? "" : "= "}${num(c.rest)}`}</Line>
        <Ticks g={g} xs={(row ? [0, 2, 4, 6] : [0, 6, 12, 18]).map(angleAt)} ys={row ? [0.5, 1] : [-1, 1]} xText={(v) => angleText((v * 12) / Math.PI)} />
        {inside && <path d={path([...curve, [g.X(0), at[1]]], true)} style={{ fill: cssVar("output"), fillOpacity: 0.24 }} data-testid="un-rest" />}
        <path d={path([...curve, [at[0], g.Y(0)]], true)} style={{ fill: cssVar("area"), fillOpacity: 0.24 }} data-testid="un-under" />
        <Curve g={g} y={Math.sin} from={0} to={angleAt(last)} width={1.5} opacity={0.35} />
        <Curve g={g} y={Math.sin} from={0} to={b} width={3} testId="un-sine" />
        <path d={path([[g.X(0), g.Y(0)], [g.X(0), at[1]], at, [at[0], g.Y(0)]], true)} style={stroke("curve", 1.5, "5 4")} />
        {row && s.q <= s.j && (
          <g data-testid="un-row">
            <path d={path([[g.X(0), g.Y(Math.sin(r))], [g.X(r), g.Y(Math.sin(r))]])} style={{ ...stroke("output", 6), strokeLinecap: "butt" }} />
            <Dot at={[g.X(r), g.Y(Math.sin(r))]} />
          </g>
        )}
        {row && s.j > 5 && (
          <>
            <T x={g.X(0.2 * b)} y={g.Y(0.61 * top)} size={13} color="output" bold>
              x · cos x
            </T>
            <T x={g.X(0.72 * b)} y={g.Y(0.3)} size={13} color="area" bold>
              under sine
            </T>
          </>
        )}
        {/* In Explore the curve never gets into the upper right corner, so the names of the two parts are there. */}
        {!row && (
          <>
            {inside && s.j > 0 && (
              <T x={g.X(angleAt(J_MAX))} y={g.Y(0.8)} anchor="end" size={13} color="output" bold>
                x · cos x
              </T>
            )}
            {s.j > 0 && (
              <T x={g.X(angleAt(J_MAX))} y={g.Y(0.8) + 18 * k} anchor="end" size={13} color="area" bold>
                under sine
              </T>
            )}
          </>
        )}
        <line x1={area.left - 4} x2={area.right + 4} y1={g.Y(0)} y2={g.Y(0)} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
      </g>
      <DragDot g={g} at={at} active={isEnabled("j")} snap={(p) => [g.X(angleAt(snapJ(p))), g.Y(Math.sin(angleAt(snapJ(p))))]} onMove={(p) => update({ j: snapJ(p) })} color="input" testId="un-point" />
    </>
  );
}

// ---------- the page's picture ----------

function labelFor(s: UndoState): string {
  if (s.scene === "crowd") {
    const c = crowdSums(s.T);
    if (s.look === "twice") return `People in front of the doors, over 60 minutes. Person ${s.person} comes in ${minute(arrival(s.person))} and waits until minute 60`;
    return `People in front of the doors. The doors open after ${num(s.T)} minutes. The box of ${big(c.box)} minutes is cut into ${big(c.arrivals)} minutes of arrival times and ${big(c.waiting)} minutes of waiting`;
  }
  if (s.scene === "cosine") {
    const c = cosineSums(s.j);
    return `The sine curve from 0 to b ${eqAngle(s.j)} in a box of area ${num(c.box)}. Under the curve: ${num(c.under)}. What is left is the area for x times cos x: ${num(c.rest)}`;
  }
  const m = filmOf(s);
  if (s.scene === "hump") return `The curve 3x² times sin(x³)${s.both > 0 ? ` and the sine arch. Up to u = ${placeText(s)} each has the area ${num(m.F(s.u))}` : ""}`;
  if (s.look === "real") return `The flow of a tap over 4 minutes. After ${num(s.u)} minutes ${liters(m.F(s.u))} have run out`;
  if (s.look === "guess") return "The flow of a tap over 4 minutes, and the higher, narrower flow on the screen, over 2 minutes";
  return `The flow of a tap and the flow on the screen. ${filmLine(s)}`;
}

export function Visual(props: Props) {
  const { state } = props;
  const view = state.scene === "crowd" ? <CrowdView {...props} /> : state.scene === "cosine" ? <CosineView {...props} /> : <FilmView {...props} />;
  return (
    <MafsFrame key={state.scene} viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.75} minHeight={240} maxHeight={480} label={labelFor(state)} testId="un-main">
      {view}
    </MafsFrame>
  );
}
