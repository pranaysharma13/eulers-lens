"use client";

import type { ReactNode } from "react";
import type { StepContent } from "@/lib/concepts/types";
import { Button } from "@/components/controls/Button";

interface PlayerStep<S> {
  id: string;
  title: string;
  body: StepContent<S>;
  instruction: string;
  notice: StepContent<S>;
}

interface GuidedPlayerProps<S> {
  steps: readonly PlayerStep<S>[];
  index: number;
  state: S;
  onGo: (index: number) => void;
  onTrySandbox: () => void;
}

function render<S>(c: StepContent<S>, state: S): ReactNode {
  return typeof c === "function" ? c(state) : c;
}

/** Step card: counter, dots, title, body, instruction, "What to notice", Back/Next. */
export function GuidedPlayer<S>({ steps, index, state, onGo, onTrySandbox }: GuidedPlayerProps<S>) {
  const step = steps[index];
  const last = index === steps.length - 1;
  return (
    <section aria-label="Guided walkthrough" className="rounded-lg border border-border bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted" data-testid="step-counter">
          Step {index + 1} of {steps.length}
        </p>
        <ol className="flex gap-1.5" aria-label="Steps">
          {steps.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onGo(i)}
                aria-label={`Go to step ${i + 1}: ${s.title}`}
                aria-current={i === index ? "step" : undefined}
                className={`block h-2.5 w-2.5 rounded-full border border-accent ${
                  i === index ? "bg-accent" : i < index ? "bg-accent/40" : "bg-transparent"
                }`}
              />
            </li>
          ))}
        </ol>
      </div>
      <div aria-live="polite">
        <h2 className="mt-2 text-lg font-semibold" data-testid="step-title">
          {step.title}
        </h2>
      </div>
      <div className="mt-2 space-y-2 text-sm leading-relaxed">{render(step.body, state)}</div>
      <p className="mt-3 text-sm font-medium">
        <span aria-hidden="true">→ </span>
        {step.instruction}
      </p>
      <div className="el-notice mt-3 rounded-md border-l-4 px-3 py-2 text-sm">
        <p className="text-xs font-semibold uppercase tracking-wide">What to notice</p>
        <div className="mt-1">{render(step.notice, state)}</div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        <Button onClick={() => onGo(index - 1)} disabled={index === 0} data-testid="step-back">
          ← Back
        </Button>
        {last ? (
          <Button variant="primary" onClick={onTrySandbox} data-testid="try-sandbox">
            Try the Sandbox →
          </Button>
        ) : (
          <Button variant="primary" onClick={() => onGo(index + 1)} data-testid="step-next">
            Next →
          </Button>
        )}
      </div>
    </section>
  );
}
