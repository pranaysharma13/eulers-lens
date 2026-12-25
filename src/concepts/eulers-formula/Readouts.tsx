import type { ReactNode } from "react";
import { eqComplex } from "@/lib/math/complex";
import { exactTrig } from "@/lib/math/exact";
import { fmt } from "@/lib/format";
import { cssVar, type PaletteName } from "@/lib/palette";
import { distanceText, eqUnit, rad, thetaText, unitText, walkEnd, type EulerState } from "./math";

function Row({ label, color, testId, children }: { label: ReactNode; color?: PaletteName; testId: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/70 py-1.5 last:border-b-0">
      <dt className="shrink-0 text-muted" style={color ? { color: cssVar(color) } : undefined}>
        {label}
      </dt>
      <dd className="text-right font-mono font-medium tabular-nums" data-testid={testId}>
        {children}
      </dd>
    </div>
  );
}

const trigText = (deg: number, which: "cos" | "sin") => {
  const e = exactTrig(deg);
  return e ? `= ${e[which].text}` : `≈ ${fmt(which === "cos" ? Math.cos(rad(deg)) : Math.sin(rad(deg))).text}`;
};

export function Readouts({ state }: { state: EulerState }) {
  const { view, n, deg, chain, picked } = state;
  const power = (
    <>
      e<sup>iθ</sup>
    </>
  );
  return (
    <section aria-label="Readouts" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      {view === "roots" ? (
        <dl>
          <Row label="Points selected" testId="ro-count">{picked.length}</Row>
          {picked.map((k) => (
            <Row key={k} label={`at ${30 * k}°`} color="point" testId={`ro-root-${k}`}>
              {unitText(30 * k).text}
            </Row>
          ))}
        </dl>
      ) : (
        <dl>
          <Row label="θ" color="area" testId="ro-theta">
            = {thetaText(deg)}
            {deg > 0 && ` ≈ ${fmt(rad(deg)).text}`}
          </Row>
          <Row label="cos θ" color="basisI" testId="ro-cos">{trigText(deg, "cos")}</Row>
          <Row label="sin θ" color="basisJ" testId="ro-sin">{trigText(deg, "sin")}</Row>
          <Row label={power} color="point" testId="ro-target">{eqUnit(deg)}</Row>
          {view === "walk" && chain && (
            <>
              <Row label="steps n" color="input" testId="ro-n">{n}</Row>
              <Row label="the walk ends at" color="vector" testId="ro-end">{eqComplex(walkEnd(n, deg))}</Row>
              <Row label={<>distance to {power}</>} testId="ro-distance">{distanceText(n, deg)}</Row>
            </>
          )}
        </dl>
      )}
    </section>
  );
}
