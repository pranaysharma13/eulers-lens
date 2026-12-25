"use client";

import { NumberLineDots, stackLevels } from "@/components/NumberLineDots";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { SHORT_AXIS, distanceOf, distanceText, dollars, dragStep, eqMoney, meanOf, medianOf, type MMControl, type MMState } from "./math";

export function Visual({ state, update, isEnabled }: ConceptViewProps<MMState, MMControl>) {
  const { values, axis, share } = state;
  const mean = meanOf(values);
  const median = medianOf(values);
  const long = axis > 2 * SHORT_AXIS;

  // Sharing out: every dot slides from its own amount to the mean, and they end as one stack.
  const start = stackLevels(values);
  const moved = share > 0;
  const positions = moved ? values.map((v) => v + (mean.value - v) * share) : undefined;
  const levels = moved ? values.map((_, i) => start[i] + (i - start[i]) * share) : undefined;

  const parts = [
    `${values.length} dots on a line of dollars, at ${[...values].sort((a, b) => a - b).map(dollars).join(", ")}`,
    share === 1 && `shared out so that everyone has the mean`,
    state.showMean && `the mean ${eqMoney(mean)}`,
    state.showMedian && `the median ${eqMoney(median)}`,
  ].filter(Boolean);

  return (
    <NumberLineDots
      view={[-0.06 * axis, 1.06 * axis]}
      every={long ? 200 : axis > SHORT_AXIS ? 100 : 40}
      range={[0, axis]}
      step={dragStep(state)}
      describe={dollars}
      dots={{ id: "f", name: "Friend", values, positions, levels }}
      onMove={isEnabled("drag") && !moved ? (i, v) => update((s) => ({ ...s, values: s.values.map((w, j) => (j === i ? v : w)) })) : undefined}
      mean={state.showMean ? { x: mean.value, label: `mean ${eqMoney(mean)}` } : undefined}
      median={state.showMedian ? { x: median.value, label: `median ${eqMoney(median)}` } : undefined}
      distances={state.showDistances && !moved ? values.map((v) => distanceText(distanceOf(v, values))) : undefined}
      label={parts.join("; ")}
      testId="mm-main"
    />
  );
}
