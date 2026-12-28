import { Formula } from "@/components/Formula";
import { ValueRow as Row } from "@/components/ValueRow";
import { change, num } from "@/lib/math/terms";
import { AVERAGE, FRACTION, TOP, VOLUME_TEXT, amount, baseArea, boxError, boxSum, boxesOf, levelArea, sliceArea, volumeBelow, volumeOf, volumeUpTo, type DoubleState, type ShapeId } from "./math";

const TEX: Record<ShapeId, string> = {
  hill: "12 - x^2 - 2y^2",
  cone: "12 - \\sqrt{12\\,(x^2 + 2y^2)}",
  dome: "\\sqrt{12\\,(12 - x^2 - 2y^2)}",
  land: "xy",
};

export function Readouts({ state }: { state: DoubleState }) {
  const { shape, mode, grid, axis, cut, z, flat } = state;
  const V = volumeOf(shape);
  const flatVolume = flat * baseArea(shape);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <div className="overflow-x-auto">
        <Formula tex={(c) => `${c("output", "h")} = ${TEX[shape]}`} />
      </div>
      <dl>
        <Row label="base" testId="ro-base">
          {shape === "land" ? "6 squares" : "6√2 π ≈ 26.66 squares"}
        </Row>
        <Row label="volume" testId="ro-volume">
          {VOLUME_TEXT[shape]} blocks
        </Row>
        {shape !== "land" && (
          <Row label="share of the can" testId="ro-share">
            {FRACTION[shape]}
          </Row>
        )}
        {mode === "boxes" && (
          <>
            <Row label="boxes" testId="ro-boxes">
              {boxesOf(shape, grid).length}
            </Row>
            <Row label="all boxes together" testId="ro-sum">
              {amount(boxSum(shape, grid), "block")}
            </Row>
            <Row label="compared with the volume" testId="ro-error">
              {boxError(shape, grid) === 0 ? "exact" : `${change(boxError(shape, grid))}%`}
            </Row>
          </>
        )}
        {mode === "upright" && (
          <>
            <Row label={`slice at ${axis} = ${num(cut)}`} color="area" testId="ro-slice">
              {amount(sliceArea(shape, axis, cut), "tile")}
            </Row>
            <Row label="slices so far" testId="ro-so-far">
              {amount(volumeUpTo(shape, axis, cut), "block")}
            </Row>
          </>
        )}
        {mode === "level" && (
          <>
            <Row label={`slice at ${num(z)} m`} color="area" testId="ro-slice">
              {amount(levelArea(shape, z), "square")}
            </Row>
            <Row label="volume below it" testId="ro-below">
              {amount(volumeBelow(shape, z), "block")}
            </Row>
            <Row label="volume above it" testId="ro-above">
              {amount(V - volumeBelow(shape, z), "block")}
            </Row>
          </>
        )}
        {mode === "flat" && (
          <>
            <Row label="flat block" color="area" testId="ro-flat">
              {amount(flatVolume, "block")}
            </Row>
            <Row label="compared with the volume" testId="ro-flat-diff">
              {flat === AVERAGE[shape] ? "the same" : `${change(flatVolume - V)} blocks`}
            </Row>
          </>
        )}
        {mode !== "flat" && (
          <Row label="highest point" color="output" testId="ro-top">
            {TOP[shape]} m
          </Row>
        )}
      </dl>
      <p className="text-muted">A block covers one square of the map and is 1 m tall: 100 m³.{mode === "upright" ? " A tile is one square wide and 1 m tall: 10 m²." : ""}</p>
    </section>
  );
}
