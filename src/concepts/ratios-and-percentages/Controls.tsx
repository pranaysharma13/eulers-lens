"use client";

import { Button } from "@/components/controls/Button";
import { Group } from "@/components/controls/Group";
import { Slider } from "@/components/controls/Slider";
import type { ConceptViewProps } from "@/lib/concepts/types";
import { num } from "@/lib/math/terms";
import {
  CM_MAX,
  CM_STEP,
  COPY_MAX,
  K_MAX,
  K_MIN,
  K_STEP,
  PARK_SQUARES,
  PRICE_MAX,
  PRICE_MIN,
  P_MAX,
  P_MIN,
  P_STEP,
  RATE_MAX,
  SHAPES,
  SHAPES_MAX,
  SHAPES_MIN,
  SHAPE_NAMES,
  changeText,
  money,
  snapTo,
  whole,
  type RatioControl,
  type RatioState,
} from "./math";

export function Controls({ state: s, update, isEnabled, mode }: ConceptViewProps<RatioState, RatioControl> & { mode: "guided" | "sandbox" }) {
  const story = mode === "guided";
  const percent = s.view === "percent";
  const can = (c: RatioControl, free: boolean) => isEnabled(c) && (story || free);
  const show = {
    view: !story && isEnabled("view"),
    shape: can("shape", !percent),
    cm: can("cm", false),
    k: can("k", !percent),
    n: can("n", false),
    count: can("count", false),
    copy: can("copy", false),
    price: can("price", percent),
    p1: can("p1", percent),
    p2: can("p2", percent),
    rate: can("rate", false),
  };
  if (!Object.values(show).some(Boolean)) return null;
  const [kMin, kMax, kStep] = s.look === "shapes" ? [SHAPES_MIN, SHAPES_MAX, K_STEP] : s.look === "copies" ? [1, K_MAX, 0.5] : [K_MIN, K_MAX, K_STEP];
  // In the step about the sale the old price stays near the answer, and the second change is only ever a cut.
  const [low, high] = s.look === "before" ? [60, 100] : [PRICE_MIN, PRICE_MAX];
  const top = s.look === "updown" ? 0 : P_MAX;
  return (
    <section aria-label="Controls" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      {show.view && (
        <Group label="Picture">
          <Button aria-pressed={!percent} onClick={() => update({ view: "scale" })} data-testid="view-scale">
            Scale a shape
          </Button>
          <Button aria-pressed={percent} onClick={() => update({ view: "percent" })} data-testid="view-percent">
            Change a price
          </Button>
        </Group>
      )}
      {show.shape && (
        <Group label="Shape">
          {SHAPE_NAMES.map((name) => (
            <Button key={name} aria-pressed={s.shape === name} onClick={() => update({ shape: name })} data-testid={`shape-${name}`}>
              {SHAPES[name].label}
            </Button>
          ))}
        </Group>
      )}
      {show.cm && <Slider label="Ruler on the map" value={snapTo(s.cm, CM_STEP, 0, CM_MAX)} min={0} max={CM_MAX} step={CM_STEP} onChange={(cm) => update({ cm })} display={`${num(s.cm)} cm`} testId="cm-slider" />}
      {show.k && <Slider label="Every length times" value={snapTo(s.k, kStep, kMin, kMax)} min={kMin} max={kMax} step={kStep} onChange={(k) => update({ k })} display={num(s.k)} testId="k-slider" />}
      {show.n && <Slider label="Colored squares" value={whole(s.n)} min={0} max={100} step={1} onChange={(n) => update({ n, copy: 100 })} display={`${whole(s.n)} of 100`} testId="n-slider" />}
      {show.copy && <Slider label="Copy at" value={snapTo(s.copy, 10, 100, COPY_MAX)} min={100} max={COPY_MAX} step={10} onChange={(copy) => update({ copy })} display={`${num(s.copy)}%`} testId="copy-slider" />}
      {show.count && <Slider label="Map squares counted" value={whole(s.n)} min={0} max={PARK_SQUARES} step={1} onChange={(n) => update({ n })} display={String(whole(s.n))} testId="count-slider" />}
      {show.price && <Slider label="Price before" value={snapTo(s.price, 1, low, high)} min={low} max={high} step={1} onChange={(price) => update({ price })} display={money(s.price)} testId="price-slider" />}
      {show.p1 && <Slider label="First change" value={snapTo(s.p1, P_STEP, P_MIN, P_MAX)} min={P_MIN} max={P_MAX} step={P_STEP} onChange={(p1) => update({ p1 })} display={changeText(s.p1)} testId="p1-slider" />}
      {show.p2 && <Slider label={story ? "Then" : "Second change"} value={snapTo(s.p2, P_STEP, P_MIN, top)} min={P_MIN} max={top} step={P_STEP} onChange={(p2) => update({ p2 })} display={changeText(s.p2)} testId="p2-slider" />}
      {show.rate && <Slider label="New rate" value={whole(s.rate)} min={0} max={RATE_MAX} step={1} onChange={(rate) => update({ rate })} display={`${whole(s.rate)}%`} testId="rate-slider" />}
    </section>
  );
}
