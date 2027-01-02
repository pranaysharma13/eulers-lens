"use client";

import { Button } from "@/components/controls/Button";
import { Group } from "@/components/controls/Group";
import { Slider } from "@/components/controls/Slider";
import { Toggle } from "@/components/controls/Toggle";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { num } from "@/lib/math/terms";
import { D_RANGE, FIRST_MAX, GRID, Q_RANGE, nRange, type SeqControl, type SeqState } from "./math";

const KINDS = [
  { id: "add", label: "Steady steps" },
  { id: "times", label: "Steady factors" },
] as const;
const COUNT: Partial<Record<SeqState["look"], string>> = { pair: "Columns", answer: "Columns", diff: "Side of the square" };

export function Controls({ state: s, update, isEnabled, play, mode }: ConceptViewProps<SeqState, SeqControl> & { mode: "guided" | "sandbox" }) {
  const story = mode === "guided";
  const show = {
    kind: !story && isEnabled("kind"),
    first: !story && isEnabled("first"),
    d: !story && isEnabled("d") && s.kind === "add",
    q: !story && isEnabled("q") && s.kind === "times",
    n: isEnabled("n"),
    fit: story && isEnabled("fit"),
    why: !story && isEnabled("why"),
  };
  if (!Object.values(show).some(Boolean)) return null;
  const [lo, hi] = nRange(s);
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.kind && (
        <Group label="From term to term">
          {KINDS.map((k) => (
            <Button key={k.id} aria-pressed={s.kind === k.id} onClick={() => update({ kind: k.id })} data-testid={`kind-${k.id}`}>
              {k.label}
            </Button>
          ))}
        </Group>
      )}
      {show.first && <Slider label="First term" value={s.first} min={-FIRST_MAX} max={FIRST_MAX} step={1} onChange={(first) => update({ first })} display={num(s.first)} testId="first-slider" />}
      {show.d && <Slider label="Step: add" value={s.d} min={D_RANGE[0]} max={D_RANGE[1]} step={GRID} onChange={(d) => update({ d })} display={num(s.d)} testId="d-slider" />}
      {show.q && <Slider label="Factor: multiply by" value={s.q} min={Q_RANGE[0]} max={Q_RANGE[1]} step={GRID} onChange={(q) => update({ q })} display={num(s.q)} testId="q-slider" />}
      {show.fit && (
        <Group label="Second staircase">
          {["away", "on top"].map((text, i) => (
            <Button key={text} aria-pressed={s.fit === i} onClick={() => play([{ to: { fit: i }, durationMs: 900 }])} data-testid={`fit-${i}`}>
              {text}
            </Button>
          ))}
        </Group>
      )}
      {show.n && <Slider label={COUNT[s.look] ?? "Number of terms"} value={s.n} min={lo} max={hi} step={1} onChange={(n) => update({ n })} display={String(s.n)} testId="n-slider" />}
      {show.why && <Toggle label="Show why the sum is short" checked={s.why} onChange={(why) => update({ why })} testId="why-toggle" />}
    </section>
  );
}
