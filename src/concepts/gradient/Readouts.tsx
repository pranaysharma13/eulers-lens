import type { ReactNode } from "react";
import { Formula } from "@/components/Formula";
import { cssVar, type PaletteName } from "@/lib/palette";
import { A, atSummit, dirText, gradientOf, height, lengthOf, num, plainText, pointText, slopeValue, steepestDir, summitDir, type GradientState } from "./math";

function Row({ label, color, testId, children }: { label: string; color?: PaletteName; testId: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/70 py-1.5 last:border-b-0">
      <dt className="text-muted" style={color ? { color: cssVar(color) } : undefined}>
        {label}
      </dt>
      <dd className="text-right font-mono font-medium tabular-nums" data-testid={testId}>
        {children}
      </dd>
    </div>
  );
}

export function Readouts({ state }: { state: GradientState }) {
  const { hill, p, turn, dir } = state;
  const [gx, gy] = gradientOf(hill, p);
  const top = atSummit(p);
  const a = A[hill] === 1 ? "" : A[hill];
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <dl>
        <Row label={`height at ${pointText(p)}`} testId="ro-height">
          {num(height(hill, p))} m
        </Row>
        <Row label="∂h/∂x, slope to the east" color="basisI" testId="ro-dx">
          {num(gx)}
        </Row>
        <Row label="∂h/∂y, slope to the north" color="basisJ" testId="ro-dy">
          {num(gy)}
        </Row>
        <Row label="gradient ∇h" color="vector" testId="ro-gradient">
          {pointText([gx, gy])}
        </Row>
        <Row label="steepest slope |∇h|" color="vector" testId="ro-length">
          {top ? "0" : lengthOf(hill, p).long}
        </Row>
        {!top && (
          <Row label="steepest direction" color="vector" testId="ro-steepest">
            {dirText(steepestDir(hill, p)!)}
          </Row>
        )}
        {!top && (
          <Row label="slope toward the summit" testId="ro-summit">
            {plainText(slopeValue(hill, p, summitDir(p)!))}
          </Row>
        )}
        {turn && (
          <Row label={`slope toward ${dirText(dir)}`} color="input" testId="ro-dir">
            {plainText(slopeValue(hill, p, dir))}
          </Row>
        )}
      </dl>
      <p className="text-muted">Slopes are in meters up per square of the map.</p>
      <div className="overflow-x-auto">
        <Formula tex={(c) => `h = 12 - x^2 - ${a}y^2,\\quad ${c("vector", "\\nabla h")} = (${c("basisI", "-2x")}, ${c("basisJ", `-${2 * A[hill]}y`)})`} />
      </div>
    </section>
  );
}
