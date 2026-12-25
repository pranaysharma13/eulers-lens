import type { ReactNode } from "react";
import { add, angleText, eqComplex, lengthText, mul, power, type Complex } from "@/lib/math/complex";
import { cssVar, type PaletteName } from "@/lib/palette";
import type { ComplexState } from "./math";

function Row({ label, color, testId, children }: { label: ReactNode; color?: PaletteName; testId: string; children: ReactNode }) {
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

function Group({ name, id, color, value }: { name: ReactNode; id: string; color: PaletteName; value: Complex }) {
  return (
    <dl>
      <Row label={name} color={color} testId={`ro-${id}`}>{eqComplex(value)}</Row>
      <Row label="length" testId={`ro-${id}-length`}>{lengthText(value)}</Row>
      <Row label="angle" testId={`ro-${id}-angle`}>{angleText(value)}</Row>
    </dl>
  );
}

export function Readouts({ state }: { state: ComplexState }) {
  const { op, z, w } = state;
  const n = Math.floor(state.n + 1e-9);
  return (
    <section aria-label="Readouts" className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <Group name="z" id="z" color="input" value={z} />
      {op !== "pow" && <Group name="w" id="w" color="vector" value={w} />}
      {op === "add" && <Group name="z + w" id="result" color="point" value={add(z, w)} />}
      {op === "mul" && <Group name="w·z" id="result" color="point" value={mul(w, z)} />}
      {op === "pow" && <Group name={<>z<sup>{n}</sup></>} id="result" color="point" value={power(z, n)} />}
      <p className="text-muted">
        {op === "add" ? "The real parts add, and the imaginary parts add." : "The lengths multiply and the angles add, up to full turns of 360°."}
      </p>
    </section>
  );
}
