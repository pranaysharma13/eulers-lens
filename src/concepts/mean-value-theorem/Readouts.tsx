import { ValueRow } from "@/components/ValueRow";
import { cssVar } from "@/lib/palette";
import { average, clock, extremes, gapAt, howOften, km, kmh, momentsOf, placeAt, speedAt, type MeanState } from "./math";

const TOP = 240;
/** From 210° (0 km/h) clockwise to −30° (240 km/h). */
const spot = (v: number, r: number): [number, number] => {
  const a = ((210 - (240 * Math.min(TOP, v)) / TOP) * Math.PI) / 180;
  return [80 + r * Math.cos(a), 74 - r * Math.sin(a)];
};
const arc = () => `M${Array.from({ length: 49 }, (_, i) => spot((TOP * i) / 48, 60).map((c) => c.toFixed(1)).join(" ")).join("L")}`;

/** The car's speedometer, with a mark at the average. The number is in the table, so the drawing is decoration for screen readers. */
function Speedometer({ speed, mean }: { speed: number; mean: number }) {
  const [x, y] = spot(speed, 50);
  const [a, b] = [spot(mean, 54), spot(mean, 68)];
  return (
    <svg viewBox="0 0 160 112" className="mx-auto w-44" aria-hidden="true" data-testid="mv-speedometer">
      <path d={arc()} fill="none" stroke="var(--el-border)" strokeWidth={5} strokeLinecap="round" />
      {[0, 60, 120, 180, 240].map((v) => {
        const [tx, ty] = spot(v, 43);
        return (
          <text key={v} x={tx} y={ty} fontSize={9} textAnchor="middle" dominantBaseline="central" fill="var(--el-muted)">
            {v}
          </text>
        );
      })}
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={cssVar("secant")} strokeWidth={3.5} strokeLinecap="round" />
      <line x1={80} y1={74} x2={x} y2={y} stroke={cssVar("slope")} strokeWidth={3} strokeLinecap="round" />
      <circle cx={80} cy={74} r={5} fill={cssVar("point")} />
      <text x={80} y={100} fontSize={10} textAnchor="middle" dominantBaseline="central" fill="var(--el-muted)">
        {speed > TOP ? "km/h, off the scale" : "km/h"}
      </text>
    </svg>
  );
}

export function Readouts({ state: s }: { state: MeanState }) {
  const { slow, fast } = extremes(s);
  const { at, whole } = momentsOf(s);
  const gap = gapAt(s, s.t);
  const speed = speedAt(s, s.t) ?? 0;
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <Speedometer speed={speed} mean={average(s)} />
      <dl>
        <ValueRow label={`Speed at ${clock(s.t)}`} color="slope" testId="ro-speed">
          {kmh(speed)}
        </ValueRow>
        <ValueRow label="Place" color="output" testId="ro-place">
          {km(placeAt(s, s.t))}
        </ValueRow>
        <ValueRow label={gap < 0 ? "Behind a steady car by" : "Ahead of a steady car by"} testId="ro-gap">
          {km(Math.abs(gap))}
        </ValueRow>
        <ValueRow label="Average speed" color="secant" testId="ro-average">
          {kmh(average(s))}
        </ValueRow>
        <ValueRow label="Slowest and fastest" testId="ro-extremes">
          {`${kmh(slow)}, ${kmh(fast)}`}
        </ValueRow>
        <ValueRow label={`Shows the average ${howOften(s)}`} color="slope" testId="ro-moments">
          {whole === 4 ? "steady" : at.map((u) => clock(u * 60 * s.T).replace(" ", "\u00a0")).join(", ")}
        </ValueRow>
      </dl>
    </section>
  );
}
