"use client";

import { ResetButton } from "@/components/controls/Button";
import type { SandboxProps } from "@/lib/concepts/types";
import type { EqControl, EqState } from "./math";

/** One equation, shown as a scale and as two lines at the same time. */
export function Sandbox({ state, update, isEnabled, play, reset, definition }: SandboxProps<EqState, EqControl>) {
  const { Visual, Controls, Readouts } = definition;
  const view = { state, update, isEnabled, play };
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex min-w-0 flex-col gap-4">
        <Visual {...view} state={{ ...state, view: "scale" }} />
        <Visual {...view} state={{ ...state, view: "lines" }} />
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <Controls mode="sandbox" {...view} />
        <div>
          <ResetButton onReset={reset} />
        </div>
        <Readouts state={state} />
      </div>
    </div>
  );
}
