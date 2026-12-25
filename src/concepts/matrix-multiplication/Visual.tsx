"use client";

import { Coordinates, Polygon, Text, Vector } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import { PlaneLabels, tipAttach, type PlaneLabel } from "@/components/PlaneLabels";
import { TransformedGrid } from "@/components/TransformedGrid";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { add, col1, col2 } from "@/lib/math/linear2d";
import { cssVar } from "@/lib/palette";
import {
  areaAtStop,
  firstName,
  otherName,
  otherProduct,
  productName,
  shownMatrix,
  stageCaption,
  type MMControl,
  type MMState,
  type Vec,
} from "./math";

const VIEW = { x: [-5, 5] as [number, number], y: [-5, 5] as [number, number] };

export function Visual({ state }: ConceptViewProps<MMState, MMControl>) {
  const M = shownMatrix(state);
  const c1 = col1(M);
  const c2 = col2(M);
  const p = state.progress;
  const prefix = p === 0 ? "" : p <= 1 ? firstName(state) : productName(state);
  const area = state.showSquare ? areaAtStop(state) : null;
  const ghost = state.showGhost && p === 2 ? otherProduct(state) : null;
  const g1 = ghost ? col1(ghost) : null;
  const g2 = ghost ? col2(ghost) : null;
  const center: Vec = [(c1[0] + c2[0]) / 2, (c1[1] + c2[1]) / 2];

  const labels: PlaneLabel[] = [
    { at: c1, text: prefix ? `${prefix}·î` : "î", color: "basisI", attach: tipAttach(c1) },
    { at: c2, text: prefix ? `${prefix}·ĵ` : "ĵ", color: "basisJ", attach: tipAttach(c2) },
    ...(g1 ? [{ at: g1, text: `${otherName(state)}·î`, color: "basisI", attach: tipAttach(g1), opacity: 0.75, optional: true } as PlaneLabel] : []),
  ];

  return (
    <MafsFrame
      viewBox={VIEW}
      ratio={1}
      maxHeight={560}
      preserveAspectRatio="contain"
      label="The plane and its grid as one matrix acts and then another, with the images of the basis arrows î and ĵ"
      testId="mm-main"
    >
      <Coordinates.Cartesian subdivisions={false} />
      <TransformedGrid c1={c1} c2={c2} />

      {state.showSquare && <Polygon points={[[0, 0], c1, add(c1, c2), c2]} color={cssVar("area")} fillOpacity={0.22} weight={2} />}

      {ghost && g1 && g2 && (
        <>
          <Polygon points={[[0, 0], g1, add(g1, g2), g2]} color={cssVar("point")} fillOpacity={0} weight={1.5} strokeStyle="dashed" />
          <Vector tip={g1} color={cssVar("basisI")} weight={2.5} style="dashed" opacity={0.75} />
          <Vector tip={g2} color={cssVar("basisJ")} weight={2.5} style="dashed" opacity={0.75} />
        </>
      )}

      {/* The original basis, faint */}
      <Vector tip={[1, 0]} color={cssVar("basisI")} opacity={0.3} weight={2} />
      <Vector tip={[0, 1]} color={cssVar("basisJ")} opacity={0.3} weight={2} />

      <Vector tip={c1} color={cssVar("basisI")} weight={3.5} />
      <Vector tip={c2} color={cssVar("basisJ")} weight={3.5} />

      {area && (
        <Text x={center[0]} y={center[1]} color={cssVar("area")} size={14} svgTextProps={{ pointerEvents: "none", fontWeight: 600 }}>
          {`area ${area.text}${area.flipped ? ", flipped" : ""}`}
        </Text>
      )}

      <PlaneLabels
        items={labels.map((l) => ({ ...l, size: 15, gap: 10 }))}
        view={VIEW}
        ticks={{ x: 1, y: 1 }}
        points={g1 && g2 ? [c1, c2, g1, g2] : [c1, c2]}
        segments={[c1, c2, ...(g1 && g2 ? [g1, g2] : [])].map((t): [Vec, Vec] => [[0, 0], t])}
      />

      <Text x={-4.75} y={4.45} attach="e" attachDistance={0} color={cssVar("point")} size={15} svgTextProps={{ pointerEvents: "none", fontWeight: 600 }}>
        {stageCaption(state)}
      </Text>
    </MafsFrame>
  );
}
