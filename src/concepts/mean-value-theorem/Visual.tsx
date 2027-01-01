"use client";

import type { ReactNode } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import { Curve, DragDot, Strip, T, Tangent, Ticks, Title, graphIn, placeLabels, textScale, type Area, type Graph, type StripPart } from "@/components/graph/kit";
import { AXIS, Dot, path, stroke, type Px } from "@/components/surface/kit";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame } from "@/lib/hooks/usePixelFrame";
import { num } from "@/lib/math/terms";
import { cssVar } from "@/lib/palette";
import { GRID, ROAD, T_STEP, atClock, average, biggest, clock, gapAt, howOften, isStraight, km, kmh, momentsOf, placeAt, reachOf, snap, speedAt, speedParts, type MeanControl, type MeanState } from "./math";

type Props = ConceptViewProps<MeanState, MeanControl>;

function Line({ children }: { children: ReactNode }) {
  const f = usePixelFrame();
  return (
    <T x={(f.left + f.right) / 2} y={f.top + 37 * textScale(f)} size={13} testId="mv-line">
      {children}
    </T>
  );
}

function titleOf(s: MeanState): string {
  const v = `${num(average(s))} km/h`;
  switch (s.look) {
    case "photos":
      return `10 km in ${num(s.T)} minutes`;
    case "trips":
      return "Same photos, another trip";
    case "guess":
      return "Can a trip avoid 120?";
    case "slide":
      return "Slide the line until it only touches";
    case "beside":
      return "Beside a car that always drives 120";
    case "break":
      return s.trip === "corner" ? "A corner breaks the promise" : "A gap breaks the promise";
    case "pair":
      return "Two cars, always the same speed";
    case "limit":
      return `Never above ${num(s.limit)} km/h`;
    case "answer":
      return `${v}, ${howOften(s)}`;
    case "free":
      return s.view === "gap" ? "Beside a car that drives the average" : `Average ${v}: shown ${howOften(s)}`;
  }
}
const speedLine = (s: MeanState) => `${atClock(s.t)}: ${kmh(speedAt(s, s.t))}`;
function lineOf(s: MeanState): string {
  switch (s.look) {
    case "photos":
      return `average ${kmh(average(s))}`;
    case "guess":
      return "average 120 km/h";
    case "slide":
      return s.slide === 1 ? "where it touches, the speed is 120 km/h" : "all these lines have the slope 120 km/h";
    case "break":
      return s.trip === "corner" ? (speedAt(s, s.t) === null ? "from 100 to 140 km/h in no time" : speedLine(s)) : speedAt(s, s.t) === null ? "2 km are skipped in no time" : speedLine(s);
    case "pair":
      return `${speedLine(s)}, both`;
    case "limit":
      return `in ${num(s.T)} minutes: at most ${km(reachOf(s))}`;
    case "answer":
      return isStraight(s) ? "the whole trip has the slope 120 km/h" : "green: here the speed is 120 km/h";
    default:
      return s.view === "gap" ? gapLine(s) : speedLine(s);
  }
}
function gapLine(s: MeanState): string {
  const gap = gapAt(s, s.t);
  return `${atClock(s.t)}: ${gap === 0 ? "level" : `${km(Math.abs(gap))} ${gap > 0 ? "ahead" : "behind"}`}`;
}

/** Everything that the pictures share: the frame, the graph's place, and the clock under it. */
function useTripGraph(s: MeanState, y: readonly [number, number], strip: boolean) {
  const f = usePixelFrame();
  const k = textScale(f);
  const bottom = f.bottom - 8 - 22 * k - (strip ? 22 * k : 0);
  const area: Area = { left: f.left + 42 * k, right: f.right - 26 * k, top: f.top + 64 * k, bottom };
  const g = graphIn(f, area, [0, 60 * s.T], y);
  return { f, k, g, bottom };
}
/** A label every minute, as long as there is room. */
const minutes = (T: number) => Array.from({ length: Math.floor(T) + 1 }, (_, i) => 60 * i);
function ClockTicks({ g, T: total }: { g: Graph; T: number }) {
  const per = (g.area.right - g.area.left) / total;
  const all = minutes(total);
  return <Ticks g={g} xs={all.filter((v) => per > 48 || v === 0 || v === all[all.length - 1] || (v % 120 === 0 && 60 * total - v > 60))} xText={clock} />;
}

// ---------- the trip: place against time ----------

const stripOf = (T: number) => (p: ReturnType<typeof speedParts>[number]): StripPart => ({ from: 60 * T * p.from, to: 60 * T * p.to, strong: p.sign > 0, text: p.sign > 0 ? "faster" : p.sign < 0 ? "slower" : "at the average", short: p.sign > 0 ? "+" : p.sign < 0 ? "−" : "=" });

function TripView({ state, update, isEnabled }: Props) {
  const s = state;
  const { look } = s;
  const pair = look === "pair";
  const free = look === "free";
  const top = pair ? ROAD + 3 : ROAD;
  const { k, g, bottom } = useTripGraph(s, [0, top], free);
  const end = 60 * s.T;
  const at = (t: number): Px => [g.X(t), g.Y(placeAt(s, t))];
  const avg = ROAD / end;
  const marks = look === "answer" || free ? momentsOf(s).at : [];
  const touch = biggest(s);
  const withTrip = look !== "photos" && look !== "limit";
  const withT = withTrip && look !== "guess" && look !== "slide" && look !== "answer";
  const speed = speedAt(s, s.t);
  const broken = s.trip !== "smooth";
  const shift = (d: number) => path([[g.X(0), g.Y(d)], [g.X(end), g.Y(ROAD + d)]]);
  const clipId = `mv-clip-${look}-${s.view}`;
  const reach = reachOf(s);
  const hold = (i: 1 | 2 | 3) => {
    const key = `p${i}` as const;
    const [lo, hi] = [i === 1 ? 0 : i === 2 ? s.p1 : s.p2, i === 1 ? s.p2 : i === 2 ? s.p3 : ROAD];
    const place = (p: Px) => snap(g.yOf(p[1]), GRID, lo, hi);
    const x = g.X((end * i) / 4);
    return <DragDot key={key} g={g} at={[x, g.Y(s[key])]} active snap={(p) => [x, g.Y(place(p))]} onMove={(p) => update({ [key]: place(p) })} color="curve" />;
  };
  return (
    <>
      <Title testId="mv-title">{titleOf(s)}</Title>
      <defs>
        <clipPath id={clipId}>
          <rect x={g.area.left - 6} y={g.area.top - 8} width={g.area.right - g.area.left + 12} height={bottom - g.area.top + 8} />
        </clipPath>
      </defs>
      <g pointerEvents="none">
        <Line>{lineOf(s)}</Line>
        <Ticks g={g} ys={[5, 10]} yText={(v) => `${v} km`} />
        <ClockTicks g={g} T={s.T} />
        <line x1={g.area.left - 4} x2={g.area.right + 4} y1={bottom} y2={bottom} style={{ stroke: AXIS, strokeWidth: 1.5 }} />
        {look === "limit" && (
          <>
            <path d={path([[g.X(0), bottom], [g.X(end), bottom], [g.X(end), g.Y(reach)], [g.X(0), g.Y(0)]], true)} clipPath={`url(#${clipId})`} style={{ fill: cssVar("slope"), fillOpacity: 0.18, stroke: "none" }} data-testid="mv-reach" />
            <path d={path([[g.X(0), g.Y(0)], [g.X(end), g.Y(reach)]])} clipPath={`url(#${clipId})`} style={stroke("slope", 3)} />
            <T x={g.X(0.97 * end)} y={bottom - 32 * k} size={13} anchor="end" color="slope">
              every allowed trip
            </T>
            <T x={g.X(0.97 * end)} y={bottom - 15 * k} size={13} anchor="end" color="slope">
              stays in here
            </T>
          </>
        )}
        {!pair && look !== "limit" && <path d={shift(0)} style={stroke("secant", look === "photos" ? 3.25 : 2, look === "photos" ? undefined : "6 5")} data-testid="mv-average" />}
        {look === "slide" && touch && (
          <g clipPath={`url(#${clipId})`}>
            {[0.25, 0.5, 0.75].filter((v) => v < s.slide).map((v) => (
              <path key={v} d={shift(v * touch.gap)} style={stroke("secant", 1.25)} opacity={0.35} />
            ))}
            <path d={shift(s.slide * touch.gap)} style={stroke("slope", 3)} data-testid="mv-slide" />
          </g>
        )}
        {withTrip && !broken && <Curve g={g} y={(t) => placeAt(s, t)} from={0} to={end} width={3.25} testId="mv-trip" />}
        {pair && (
          <>
            <Curve g={g} y={(t) => placeAt(s, t) + s.lead} from={0} to={end} width={3.25} color="input" testId="mv-trip-2" />
            <path d={path([at(s.t), [g.X(s.t), g.Y(placeAt(s, s.t) + s.lead)]])} style={stroke("output", 3)} />
          </>
        )}
        {s.trip === "corner" && (
          <g data-testid="mv-trip">
            <path d={path([at(0), at(end / 2), at(end)])} style={stroke("curve", 3.25)} />
            <Dot at={at(end / 2)} color="highlight" r={6.5} />
          </g>
        )}
        {s.trip === "skip" && (
          <g data-testid="mv-trip">
            <path d={path([at(0), at(end / 2)])} style={stroke("curve", 3.25)} />
            <path d={path([[g.X(end / 2), g.Y(6)], at(end)])} style={stroke("curve", 3.25)} />
            <path d={path([at(end / 2), [g.X(end / 2), g.Y(6)]])} style={stroke("output", 2, "4 4")} />
          </g>
        )}
        {broken && (
          <>
            <T x={g.X(0.3 * end)} y={g.Y(s.trip === "corner" ? 2.5 : 2.4) + 20 * k} anchor="start" size={13} color="curve">
              {s.trip === "corner" ? "100 km/h" : "96 km/h"}
            </T>
            <T x={g.X(0.78 * end)} y={g.Y(s.trip === "corner" ? 7.4 : 8.2) + 22 * k} anchor="start" size={13} color="curve">
              {s.trip === "corner" ? "140 km/h" : "96 km/h"}
            </T>
          </>
        )}
        {marks.map((u) => (
          <Tangent key={u} g={g} at={[u * end, placeAt(s, u * end)]} slope={avg} reach={34 * k} width={2.75} room={4} />
        ))}
        {marks.map((u) => (
          <Dot key={`d${u}`} at={at(u * end)} color="slope" r={5.5} testId="mv-moment" />
        ))}
        {withT && speed !== null && <Tangent g={g} at={[s.t, placeAt(s, s.t)]} slope={speed / 3600} reach={44 * k} room={4} testId="mv-speed" />}
        {look === "slide" && s.slide === 1 && touch && <Dot at={at(touch.u * end)} color="slope" testId="mv-touch" />}
        {(look === "photos" || look === "guess" || look === "limit") && (
          <T x={g.X(end) - 50 * k} y={g.Y(ROAD) + 13 * k} anchor="end" size={12}>
            {`second photo, ${clock(end)}`}
          </T>
        )}
        {look !== "pair" && (
          <>
            <Dot at={[g.X(0), g.Y(0)]} r={5.5} />
            <Dot at={[g.X(end), g.Y(ROAD)]} r={5.5} />
          </>
        )}
        {pair && (
          <T x={g.X(s.t) + (s.t > 0.75 * end ? -8 : 8)} y={g.Y(placeAt(s, s.t) + s.lead / 2)} anchor={s.t > 0.75 * end ? "end" : "start"} size={13} color="output" bold testId="mv-lead">
            {km(s.lead)}
          </T>
        )}
        {free && <Strip g={g} y={bottom + 22 * k} height={18 * k} color="slope" parts={speedParts(s).map(stripOf(s.T))} testId="mv-strip" />}
      </g>
      {isEnabled("trip") && !broken && withTrip && ([1, 2, 3] as const).map(hold)}
      {withT && (
        <DragDot
          g={g}
          at={at(s.t)}
          active={isEnabled("t")}
          snap={(p) => at(snap(g.xOf(p[0]), T_STEP, 0, end))}
          onMove={(p) => update({ t: snap(g.xOf(p[0]), T_STEP, 0, end) })}
          testId="mv-point"
        />
      )}
    </>
  );
}

// ---------- the gap to a steady car ----------

function GapView({ state, update, isEnabled }: Props) {
  const s = state;
  const free = s.look === "free";
  const max = biggest(s);
  const reach = Math.max(1, Math.ceil(Math.abs(max?.gap ?? 0) * 2) / 2) * 1.1;
  const { k, g, bottom } = useTripGraph(s, [-reach, reach], free);
  const end = 60 * s.T;
  const at = (t: number): Px => [g.X(t), g.Y(gapAt(s, t))];
  const speed = speedAt(s, s.t) ?? 0;
  // Its name goes where the curve of the gap is out of the way.
  const places = [0.5, 0.3, 0.7, 0.2, 0.8].flatMap((u) => [-12, 13].map((d) => ({ x: g.X(u * end), y: g.Y(0) + d * k, anchor: "middle" as const })));
  const [name] = placeLabels([{ text: "the steady car", places }], Array.from({ length: 201 }, (_, i) => at((end * i) / 200)), g.area, k);
  const marks = free ? momentsOf(s).at : [];
  const y = Math.floor(reach);
  return (
    <>
      <Title testId="mv-title">{titleOf(s)}</Title>
      <g pointerEvents="none">
        <Line>{lineOf(s)}</Line>
        <Ticks g={g} ys={[-y, y]} yText={(v) => `${v > 0 ? "+" : "−"}${Math.abs(v)} km`} />
        <ClockTicks g={g} T={s.T} />
        <path d={path([at(0), [g.X(end), g.Y(0)]])} style={stroke("secant", 2.25, "6 5")} />
        {name && (
          <T x={name.x} y={name.y} anchor={name.anchor} size={13} color="secant">
            {name.text}
          </T>
        )}
        <Curve g={g} y={(t) => gapAt(s, t)} from={0} to={end} width={3.25} testId="mv-gap" />
        {marks.map((u) => (
          <g key={u}>
            <Tangent g={g} at={[u * end, gapAt(s, u * end)]} slope={0} reach={26 * k} width={2.75} />
            <Dot at={at(u * end)} color="slope" r={5.5} />
          </g>
        ))}
        <path d={path([at(s.t), [g.X(s.t), g.Y(0)]])} style={stroke("output", 2.5)} />
        <Tangent g={g} at={[s.t, gapAt(s, s.t)]} slope={(speed - average(s)) / 3600} reach={44 * k} testId="mv-speed" />
        <Dot at={at(0)} r={5.5} />
        <Dot at={[g.X(end), g.Y(0)]} r={5.5} />
        {free && <Strip g={g} y={bottom + 22 * k} height={18 * k} color="slope" parts={speedParts(s).map(stripOf(s.T))} testId="mv-strip" />}
      </g>
      <DragDot g={g} at={at(s.t)} active={isEnabled("t")} snap={(p) => at(snap(g.xOf(p[0]), T_STEP, 0, end))} onMove={(p) => update({ t: snap(g.xOf(p[0]), T_STEP, 0, end) })} testId="mv-point" />
    </>
  );
}

// ---------- the page's picture ----------

function labelFor(s: MeanState): string {
  if (s.view === "gap") return `How far the car is ahead of a car that always drives the average, minute by minute. ${gapLine(s)}`;
  const base = `Place against time for a car between two photos, 10 km and ${num(s.T)} minutes apart`;
  if (s.look === "photos" || s.look === "guess") return `${base}. The straight line between the photos has the slope ${kmh(average(s))}`;
  if (s.look === "limit") return `${base}. At no more than ${num(s.limit)} km/h it gets at most ${km(reachOf(s))} far`;
  if (s.look === "slide") return `${base}. A line with the slope 120 km/h ${s.slide === 1 ? "touches the trip at one place" : "slides toward the trip"}`;
  if (s.look === "pair") return `Two cars that always have the same speed. They stay ${km(s.lead)} apart`;
  const often = s.trip === "smooth" ? ` It shows its average of ${kmh(average(s))} ${howOften(s)}` : " It never shows its average of 120 km/h";
  return `${base}. ${speedLine(s)}.${often}${isStraight(s) ? ", because it is steady" : ""}`;
}

export function Visual(props: Props) {
  const { state } = props;
  return (
    <MafsFrame key={state.view} viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.75} minHeight={240} maxHeight={480} label={labelFor(state)} testId="mv-main">
      {state.view === "gap" ? <GapView {...props} /> : <TripView {...props} />}
    </MafsFrame>
  );
}
