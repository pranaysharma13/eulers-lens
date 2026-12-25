"use client";

import { useMemo } from "react";
import { MafsFrame } from "@/components/MafsFrame";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { usePixelFrame } from "@/lib/hooks/usePixelFrame";
import { cssVar } from "@/lib/palette";
import { dotsPath, squaresPath, type Pt } from "@/lib/svg";
import { countsOf, layoutFor, type CondControl, type CondState, type Counts } from "./math";

type Props = ConceptViewProps<CondState, CondControl>;

const HEAD = 34;
/** Empty columns between the sick and the healthy, before and after the flagged move together. */
const GAP = 1.6;
const GAP_FLAGGED = 0.35;

const range = (a: number, b: number) => Array.from({ length: b - a }, (_, i) => a + i);

/** Where the people of two groups stand: columns filled from the top, the first group on the left. */
function places(first: number, second: number, box: { x: number; y: number; w: number; h: number }, maxPitch: number, gap: number) {
  const { rows, pitch } = layoutFor([first, second], box.w, box.h, maxPitch, gap);
  const start = first > 0 ? Math.ceil(first / rows) + (second > 0 ? gap : 0) : 0;
  const cols = start + Math.ceil(second / rows);
  const used = Math.min(rows, Math.max(first, second));
  const x0 = box.x + (box.w - cols * pitch) / 2;
  const y0 = box.y + (box.h - used * pitch) / 2;
  const at = (from: number) => (i: number): Pt => [x0 + (from + Math.floor(i / rows) + 0.5) * pitch, y0 + ((i % rows) + 0.5) * pitch];
  return { pitch, first: at(0), second: at(start) };
}

function People({ state }: Props) {
  const f = usePixelFrame();
  const c = countsOf(state);
  const { gather: t, tested } = state;
  const { left, top, width, height } = f;

  const { everyone, flagged, faint } = useMemo(() => {
    const box = { x: left + 8, y: top + HEAD, w: width - 16, h: height - HEAD - 10 };
    const everyone = places(c.sick, c.well, box, 26, GAP);
    const flagged = c.flagged > 0 ? places(c.hit, c.wrong, box, 46, GAP_FLAGGED) : null;
    const r = everyone.pitch * 0.33;
    // The people who are not flagged never move, so their (long) paths are built once.
    return { everyone, flagged, faint: { sick: squaresPath(range(tested === "none" ? 0 : c.hit, c.sick).map(everyone.first), r), well: dotsPath(range(tested === "all" ? c.wrong : 0, c.well).map(everyone.second), r) } };
  }, [left, top, width, height, c.sick, c.well, c.hit, c.wrong, c.flagged, tested]);

  const mix = (a: Pt, b: Pt): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const pitch = flagged ? everyone.pitch + (flagged.pitch - everyone.pitch) * t : everyone.pitch;
  const r = pitch * 0.4;
  const hits = tested === "none" ? [] : range(0, c.hit).map((i) => (flagged ? mix(everyone.first(i), flagged.first(i)) : everyone.first(i)));
  const wrongs = tested === "all" ? range(0, c.wrong).map((i) => (flagged ? mix(everyone.second(i), flagged.second(i)) : everyone.second(i))) : [];

  const only = t === 1;
  const sickText = only ? `Flagged: ${c.hit} sick` : `${c.sick} sick${tested === "none" ? "" : `, ${c.hit} flagged`}`;
  const wellText = only ? `${c.wrong} healthy` : `${c.well} healthy${tested === "all" ? `, ${c.wrong} flagged` : ""}`;
  return (
    <g pointerEvents="none">
      <text x={f.left + 10} y={f.top + 17} fontSize={13} fontWeight={600} dominantBaseline="central" style={{ fill: cssVar("output") }} data-testid="cp-sick">
        {sickText}
      </text>
      <text x={f.right - 10} y={f.top + 17} fontSize={13} fontWeight={600} textAnchor="end" dominantBaseline="central" style={{ fill: cssVar("area") }} data-testid="cp-well">
        {wellText}
      </text>
      <g opacity={1 - t}>
        <path d={faint.well} style={{ fill: "none", stroke: cssVar("area"), strokeWidth: 1, strokeOpacity: 0.75 }} />
        <path d={faint.sick} style={{ fill: "none", stroke: cssVar("output"), strokeWidth: 1.5 }} />
      </g>
      <path d={dotsPath(wrongs, r)} style={{ fill: cssVar("area"), stroke: "none" }} data-testid="cp-wrong" />
      <path d={squaresPath(hits, r)} style={{ fill: cssVar("output"), stroke: "none" }} data-testid="cp-hit" />
    </g>
  );
}

function labelFor(s: CondState, c: Counts): string {
  const who = s.round === 1 ? `${c.all} people` : `${c.all} people who were flagged once`;
  if (s.gather === 1) return `Only the ${c.flagged} flagged ${c.flagged === 1 ? "person is" : "people are"} left: ${c.hit} sick and ${c.wrong} healthy`;
  const sick = `${c.sick} sick (squares)${s.tested === "none" ? "" : `, ${c.hit} of them flagged (filled)`}`;
  const well = `${c.well} healthy (circles)${s.tested === "all" ? `, ${c.wrong} of them flagged (filled)` : ""}`;
  return `${who}: ${sick}; ${well}`;
}

export function Visual(props: Props) {
  return (
    <MafsFrame viewBox={{ x: [0, 1], y: [0, 1] }} ratio={0.8} minHeight={250} maxHeight={560} label={labelFor(props.state, countsOf(props.state))} testId="cp-main">
      <People {...props} />
    </MafsFrame>
  );
}
