import type { ReactNode } from "react";
import { Formula, type ColorFn } from "@/components/Formula";
import { Readout } from "@/components/Readout";
import { fmt } from "@/lib/format";
import { cssVar, type PaletteName } from "@/lib/palette";
import {
  BREAK_LABEL,
  CONT_FUNCTIONS,
  TEMP_TARGET,
  TEMP_TIMES,
  bisectF,
  bracketsRoot,
  classify,
  clockText,
  halvings,
  tempVisits,
  type ContState,
} from "./math";

/** lim_{x→c} f(x) = f(c), color-linked: x (input), f (output), the limit (limit). */
export function continuityTex(c: ColorFn, at = "c"): string {
  return `\\lim_{${c("input", "x")} \\to ${at}} ${c("output", "f(x)")} = ${c("output", `f(${at})`)}`;
}

/** A label/value row whose value is text (e.g. "undefined"). */
function TextRow({ label, value, color, testId }: { label: ReactNode; value: string; color?: PaletteName; testId?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/70 py-1.5 text-sm last:border-b-0">
      <dt className="text-muted" style={color ? { color: cssVar(color) } : undefined}>
        {label}
      </dt>
      <dd className="font-mono font-medium tabular-nums" data-testid={testId}>
        {value}
      </dd>
    </div>
  );
}

const show = (v: number | null, none: string) => (v === null ? none : `= ${fmt(v).text}`);

function GraphReadouts({ state }: { state: ContState }) {
  const s = CONT_FUNCTIONS[state.fn];
  const info = classify(state.fn, state.patchOn, state.patch);
  const c = s.c;
  const tick = (ok: boolean) => (ok ? "✓ yes" : "✗ no");
  return (
    <>
      <p className="text-sm">
        <Formula tex={`f(x) = ${s.tex}`} />
        {state.fn === "hole" && <> for x ≠ 1, and f(1) is {info.value === null ? "not defined" : `defined as ${fmt(info.value).text}`}.</>}
      </p>
      <dl className="divide-y divide-border">
        <TextRow label={`f(${c})`} value={show(info.value, "undefined")} color="output" testId="ro-value" />
        <TextRow label="limit from the left" value={show(s.leftLimit, "grows without bound")} color="limit" testId="ro-left" />
        <TextRow label="limit from the right" value={show(s.rightLimit, "grows without bound")} color="limit" testId="ro-right" />
      </dl>
      <ol className="flex flex-col gap-1 text-sm" data-testid="ro-conditions">
        <li>1. f({c}) is defined: {tick(info.defined)}</li>
        <li>2. the limit at {c} exists: {tick(info.limitExists)}</li>
        <li>3. they are equal: {tick(info.equal)}</li>
      </ol>
      <Formula display tex={(col) => continuityTex(col, String(c))} />
      <p className="text-sm font-medium" data-testid="ro-verdict">
        {info.continuous
          ? `Continuous at x = ${c}${info.kind === "corner" ? " (with a corner)" : ""}.`
          : `Not continuous at x = ${c}: ${BREAK_LABEL[info.kind]}.`}
      </p>
    </>
  );
}

function BisectReadouts({ state }: { state: ContState }) {
  const { lo, hi } = state;
  const ok = bracketsRoot(lo, hi);
  return (
    <>
      <p className="text-sm">
        Halving <Formula tex="f(x) = x^2 - 2" /> on [1, 2]. Its root is √2.
      </p>
      <dl className="divide-y divide-border">
        <Readout label="a (left end)" value={lo} sig={8} color="input" testId="ro-lo" />
        <Readout label="b (right end)" value={hi} sig={8} color="input" testId="ro-hi" />
        <Readout label="width b − a" value={hi - lo} sig={8} testId="ro-width" />
        <Readout label="f(a)" value={bisectF(lo)} sig={6} color="output" testId="ro-fa" />
        <Readout label="f(b)" value={bisectF(hi)} sig={6} color="output" testId="ro-fb" />
        <Readout label="√2" value={Math.SQRT2} sig={6} testId="ro-sqrt2" />
      </dl>
      <p className="text-sm" data-testid="ro-verdict">
        {ok
          ? `f(a) < 0 < f(b), so the root √2 is inside [a, b]. Halvings: ${halvings(lo, hi)}.`
          : "f(a) and f(b) have the same sign, so this interval comes with no guarantee: a wrong half was kept. Start over, or keep the half whose ends have opposite signs."}
      </p>
    </>
  );
}

function TempReadouts({ state }: { state: ContState }) {
  const visits = tempVisits(state.temps);
  return (
    <>
      <p className="text-sm">From 10 °C at 6 a.m. to 24 °C at noon, through your five readings (joined by straight pieces).</p>
      <dl className="divide-y divide-border">
        {TEMP_TIMES.map((t, i) => (
          <TextRow key={t} label={`${t} a.m.`} value={`${fmt(state.temps[i]).text} °C`} color="output" testId={`ro-temp-${t}`} />
        ))}
        <TextRow label={`separate times at ${TEMP_TARGET} °C`} value={String(visits.length)} testId="ro-visits" />
      </dl>
      <p className="text-sm" data-testid="ro-verdict">
        The day reads {TEMP_TARGET} °C at {visits.length === 1 ? "1 separate time" : `${visits.length} separate times`} (
        {visits
          .map(([a, b]) => {
            const t0 = clockText(a);
            if (b === a) return `${t0.approx ? "≈ " : ""}${t0.text}`;
            const t1 = clockText(b);
            return `${t0.approx ? "≈ " : ""}${t0.text} to ${t1.approx ? "≈ " : ""}${t1.text}`;
          })
          .join("; ")}
        ). However you drag, it can&rsquo;t skip {TEMP_TARGET} °C without a jump.
      </p>
    </>
  );
}

export function Readouts({ state }: { state: ContState }) {
  return (
    <section aria-label="Readouts" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4" data-testid="readouts">
      {state.mode === "graph" && <GraphReadouts state={state} />}
      {state.mode === "bisect" && <BisectReadouts state={state} />}
      {state.mode === "temp" && <TempReadouts state={state} />}
      <p className="text-xs text-muted">≈ marks a rounded value.</p>
    </section>
  );
}
