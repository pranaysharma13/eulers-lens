"use client";

import { useId, useState } from "react";

interface NumberFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onCommit: (v: number) => void;
  testId?: string;
  className?: string;
}

/** Keeps local text so partial input ("-", "1.") can be typed; commits only valid numbers, clamped. */
export function NumberField({ label, value, min, max, onCommit, testId, className }: NumberFieldProps) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? String(Object.is(value, -0) ? 0 : value);
  const commit = (raw: string) => {
    const n = Number(raw.trim().replace("−", "-"));
    if (raw.trim() !== "" && Number.isFinite(n)) onCommit(Math.min(max, Math.max(min, n)));
  };
  return (
    <div className={["flex flex-col gap-1", className].filter(Boolean).join(" ")}>
      <label htmlFor={id} className="text-xs text-muted">
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        value={text}
        data-testid={testId}
        onChange={(e) => {
          setDraft(e.target.value);
          commit(e.target.value);
        }}
        onBlur={() => setDraft(null)}
        onKeyDown={(e) => {
          if (e.key === "Enter") setDraft(null);
        }}
        className="w-full rounded-md border border-border bg-surface px-2 py-1 font-mono text-sm tabular-nums"
      />
    </div>
  );
}
