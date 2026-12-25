"use client";

import { Coordinates, Polygon, Text, Vector, useTransformContext, vec } from "mafs";
import { MafsFrame } from "@/components/MafsFrame";
import { TransformedGrid } from "@/components/TransformedGrid";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { add, col1, col2, norm, sub } from "@/lib/math/linear2d";
import { cssVar, type PaletteName } from "@/lib/palette";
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

type Attach = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";
/** Mafs's Text attach is upside down ("n" puts the label below); labels here use compass directions as read. */
const flip = (a: Attach) => a.replace("n", "S").replace("s", "n").replace("S", "s") as Attach;

const LABEL_MIN_PX = 16;

interface Label {
  at: Vec;
  text: string;
  color: PaletteName;
  attach: Attach;
  opacity?: number;
}

/** Draws labels in order, skipping one that would sit on an earlier one. */
function Labels({ items }: { items: Label[] }) {
  const { viewTransform } = useTransformContext();
  const px = (p: Vec) => vec.transform(p, viewTransform);
  const shown: Label[] = [];
  for (const l of items) if (shown.every((s) => norm(sub(px(s.at), px(l.at))) >= LABEL_MIN_PX)) shown.push(l);
  return (
    <>
      {shown.map((l) => (
        <Text
          key={l.text}
          x={l.at[0]}
          y={l.at[1]}
          attach={flip(l.attach)}
          attachDistance={/[ns]/.test(l.attach) ? 18 : 12}
          color={cssVar(l.color)}
          size={15}
          svgTextProps={{ pointerEvents: "none", opacity: l.opacity }}
        >
          {l.text}
        </Text>
      ))}
    </>
  );
}

/** A label beside the tip of w, pointing away from the origin. */
function tipAttach([x, y]: Vec): Attach {
  const ns = y > 0.3 ? "n" : y < -0.3 ? "s" : "";
  const ew = x > 0.3 ? "e" : x < -0.3 ? "w" : "";
  return ((ns + ew) || "n") as Attach;
}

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

  const labels: Label[] = [
    { at: c1, text: prefix ? `${prefix}·î` : "î", color: "basisI", attach: tipAttach(c1) },
    { at: c2, text: prefix ? `${prefix}·ĵ` : "ĵ", color: "basisJ", attach: tipAttach(c2) },
    ...(g1 ? [{ at: g1, text: `${otherName(state)}·î`, color: "basisI", attach: tipAttach(g1), opacity: 0.75 } as Label] : []),
  ];

  return (
    <MafsFrame
      viewBox={{ x: [-5, 5], y: [-5, 5] }}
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

      <Labels items={labels} />

      <Text x={-4.75} y={4.45} attach="e" attachDistance={0} color={cssVar("point")} size={15} svgTextProps={{ pointerEvents: "none", fontWeight: 600 }}>
        {stageCaption(state)}
      </Text>
    </MafsFrame>
  );
}
