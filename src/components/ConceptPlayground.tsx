"use client";

import { useEffect, useEffectEvent, useRef, useState, type KeyboardEvent } from "react";
import type { ConceptDefinition, StateUpdate, StepKeyframe } from "@/lib/concepts/types";
import { foldKeyframes, useTween } from "@/lib/hooks/useTween";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { GuidedPlayer } from "./GuidedPlayer";

type Tab = "guided" | "sandbox";
const TABS: readonly { id: Tab; label: string }[] = [
  { id: "guided", label: "Guided" },
  { id: "sandbox", label: "Sandbox" },
];

const IGNORE_KEYS_FROM =
  'input, select, textarea, [role="slider"], [role="tab"], [contenteditable=""], [contenteditable="true"], .MafsView';

function isUpdater<S>(u: StateUpdate<S>): u is (prev: S) => S {
  return typeof u === "function";
}

const IS_DEV = process.env.NODE_ENV !== "production";

/** Owns the guided state, the sandbox state and the active tab. Switching tabs keeps both states. */
export function ConceptPlayground<S, C extends string, K extends keyof S>({
  definition,
}: {
  definition: ConceptDefinition<S, C, K>;
}) {
  const { steps, initialState, normalize, interpolate, Visual, Controls, Readouts, Sandbox } = definition;

  const resolve = (current: S, to: Partial<S>): S => {
    const merged: S = { ...current, ...to };
    return normalize ? normalize(merged, current) : merged;
  };
  const apply = (prev: S, u: StateUpdate<S>): S => {
    const next = isUpdater(u) ? u(prev) : { ...prev, ...u };
    return normalize ? normalize(next, prev) : next;
  };

  const [tab, setTab] = useState<Tab>("guided");
  const [stepIndex, setStepIndex] = useState(0);
  // First load: step 1's keyframes applied instantly (no effect, no animation).
  const [guided, setGuided] = useState<S>(() => foldKeyframes(initialState, steps[0].enter, resolve));
  const [sandbox, setSandbox] = useState<S>(initialState);
  const [animating, setAnimating] = useState(false);
  const reduced = usePrefersReducedMotion();
  const guidedTween = useTween();
  const sandboxTween = useTween();
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ guided: null, sandbox: null });

  const runGuided = (from: S, keyframes: readonly StepKeyframe<S>[]) => {
    setAnimating(true);
    guidedTween.run({
      from,
      keyframes,
      resolve,
      interpolate,
      onFrame: setGuided,
      onDone: () => setAnimating(false),
      instant: reduced,
    });
  };

  const goTo = (i: number) => {
    if (i < 0 || i >= steps.length) return;
    setStepIndex(i);
    runGuided(guided, steps[i].enter);
  };

  const guidedUpdate = (u: StateUpdate<S>) => {
    guidedTween.cancel(); // user input wins
    setAnimating(false);
    setGuided((prev) => apply(prev, u));
  };
  const sandboxUpdate = (u: StateUpdate<S>) => {
    sandboxTween.cancel();
    setSandbox((prev) => apply(prev, u));
  };
  const sandboxPlay = (keyframes: readonly StepKeyframe<S>[]) =>
    sandboxTween.run({
      from: sandbox,
      keyframes,
      resolve,
      interpolate,
      onFrame: setSandbox,
      onDone: () => {},
      instant: reduced,
    });
  const reset = () => {
    sandboxTween.cancel();
    setSandbox(initialState);
  };

  const enabledNow = steps[stepIndex].controls;
  const guidedEnabled = (c: C) => enabledNow.includes(c);
  const allEnabled = () => true;

  // ← → step navigation while the Guided tab is shown. Arrow keys inside sliders,
  // text fields and Mafs points keep their own meaning.
  const onKey = useEffectEvent((e: globalThis.KeyboardEvent) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const target = e.target;
    if (target instanceof Element && target.closest(IGNORE_KEYS_FROM)) return;
    e.preventDefault();
    goTo(stepIndex + (e.key === "ArrowRight" ? 1 : -1));
  });
  useEffect(() => {
    if (tab !== "guided") return;
    const handler = (e: globalThis.KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [tab]);

  const selectTab = (t: Tab, focus = false) => {
    setTab(t);
    if (focus) tabRefs.current[t]?.focus();
  };
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const i = TABS.findIndex((t) => t.id === tab);
    const next =
      e.key === "Home" ? 0 : e.key === "End" ? TABS.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length;
    selectTab(TABS[next].id, true);
  };

  const qa = IS_DEV
    ? {
        "data-guided-state": JSON.stringify(guided),
        "data-sandbox-state": JSON.stringify(sandbox),
        "data-animating": String(animating),
        "data-step": stepIndex,
      }
    : {};

  return (
    <div className="flex flex-col gap-4" data-testid="playground" {...qa}>
      <div role="tablist" aria-label="Mode" className="flex gap-1 self-start rounded-lg border border-border bg-surface p-1" onKeyDown={onTabKey}>
        {TABS.map((t) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[t.id] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            data-testid={`tab-${t.id}`}
            onClick={() => selectTab(t.id)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium ${
              tab === t.id ? "bg-accent text-on-accent" : "text-muted hover:text-fg"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "guided" ? (
        <div role="tabpanel" id="panel-guided" aria-labelledby="tab-guided" className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="min-w-0">
            <Visual state={guided} update={guidedUpdate} isEnabled={guidedEnabled} play={(k) => runGuided(guided, k)} />
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <GuidedPlayer steps={steps} index={stepIndex} state={guided} onGo={goTo} onTrySandbox={() => selectTab("sandbox", true)} />
            <Controls
              mode="guided"
              state={guided}
              update={guidedUpdate}
              isEnabled={guidedEnabled}
              play={(k) => runGuided(guided, k)}
            />
            <Readouts state={guided} />
          </div>
        </div>
      ) : (
        <div role="tabpanel" id="panel-sandbox" aria-labelledby="tab-sandbox">
          <Sandbox
            state={sandbox}
            update={sandboxUpdate}
            isEnabled={allEnabled}
            play={sandboxPlay}
            reset={reset}
            definition={definition}
          />
        </div>
      )}
    </div>
  );
}
