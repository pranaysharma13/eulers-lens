"use client";

import { useId, useState } from "react";
import { Button } from "@/components/controls/Button";

/**
 * A "predict, then see" prompt inside a story beat: the reader commits to a guess before the next
 * beat shows the answer. The guess lives only in this component; nothing is saved or scored.
 */
export function Predict({ options, testId }: { options: readonly string[]; testId?: string }) {
  const [pick, setPick] = useState<number | null>(null);
  const labelId = useId();
  return (
    <div className="flex flex-col gap-2" data-testid={testId} data-pick={pick ?? ""}>
      <p id={labelId} className="el-label">
        Your guess
      </p>
      <div role="group" aria-labelledby={labelId} className="flex flex-wrap gap-2">
        {options.map((o, i) => (
          <Button key={o} aria-pressed={pick === i} onClick={() => setPick(i)} data-testid={testId ? `${testId}-${i}` : undefined}>
            {o}
          </Button>
        ))}
      </div>
      <p className="text-sm text-muted" aria-live="polite">
        {pick === null ? "Pick one before you go on." : `You picked “${options[pick]}”. The next step shows what happens.`}
      </p>
    </div>
  );
}
