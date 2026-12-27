import { cssVar, type PaletteName } from "@/lib/palette";
import { num, statement, type NegState, type Op } from "./math";

function Row({ label, value, color, strong, testId }: { label: string; value: string; color?: PaletteName; strong?: boolean; testId: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/70 py-1.5 last:border-b-0">
      <dt className={strong ? "font-medium" : "text-muted"} style={color ? { color: cssVar(color) } : undefined}>
        {label}
      </dt>
      <dd className={`text-right font-mono tabular-nums ${strong ? "font-semibold" : ""}`} data-testid={testId}>
        {value}
      </dd>
    </div>
  );
}

const ROWS: readonly { op: Op; label: string }[] = [
  { op: "add", label: "a + b" },
  { op: "sub", label: "a − b" },
  { op: "mul", label: "a × b" },
];

export function Readouts({ state }: { state: NegState }) {
  const { a, b, op } = state;
  return (
    <section aria-label="Readouts" className="rounded-lg border border-border bg-surface p-4 text-sm" data-testid="readouts">
      <dl>
        <Row label="a" value={`${num(a)}, distance to 0: ${num(Math.abs(a))}`} color="input" testId="ro-a" />
        <Row label="b" value={`${num(b)}, distance to 0: ${num(Math.abs(b))}`} color="vector" testId="ro-b" />
        {ROWS.map((r) => (
          <Row key={r.op} label={r.label} value={statement(r.op, a, b)} strong={r.op === op} testId={`ro-${r.op}`} />
        ))}
        <Row label="From a to b" value={statement("gap", a, b)} testId="ro-gap" />
      </dl>
    </section>
  );
}
