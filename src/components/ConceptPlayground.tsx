"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { ConceptDefinition, StateUpdate, StepKeyframe } from "@/lib/concepts/types";
import { foldKeyframes, useTween } from "@/lib/hooks/useTween";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { SHOW_IN_EXPLORE_EVENT, type ShowInExploreDetail } from "@/lib/concepts/events";
import { scrollPageTo } from "@/lib/scroll";
import { Explore } from "./story/Explore";
import { Story } from "./story/Story";

function isUpdater<S>(u: StateUpdate<S>): u is (prev: S) => S {
  return typeof u === "function";
}

const IS_DEV = process.env.NODE_ENV !== "production";

/**
 * Owns the story (guided) state and the Explore state, and renders both sections of the one-scroll
 * page. The two states are separate: playing in Explore never changes the story, and vice versa.
 */
export function ConceptPlayground<S, C extends string, K extends keyof S>({
  definition,
}: {
  definition: ConceptDefinition<S, C, K>;
}) {
  const { steps, initialState, normalize, interpolate, meta } = definition;

  const resolve = (current: S, to: Partial<S>): S => {
    const merged: S = { ...current, ...to };
    return normalize ? normalize(merged, current) : merged;
  };
  const apply = (prev: S, u: StateUpdate<S>): S => {
    const next = isUpdater(u) ? u(prev) : { ...prev, ...u };
    return normalize ? normalize(next, prev) : next;
  };

  const [stepIndex, setStepIndex] = useState(0);
  // First load: step 1's keyframes applied instantly (no effect, no animation).
  const [guided, setGuided] = useState<S>(() => foldKeyframes(initialState, steps[0].enter, resolve));
  // Each beat's end state, so beats that aren't active show correct, static numbers.
  const [snapshots] = useState<readonly S[]>(() => steps.map((s) => foldKeyframes(initialState, s.enter, resolve)));
  const [sandbox, setSandbox] = useState<S>(initialState);
  const [animating, setAnimating] = useState(false);
  const [forceMountExplore, setForceMountExplore] = useState(false);
  const reduced = usePrefersReducedMotion();
  const guidedTween = useTween();
  const sandboxTween = useTween();
  const exploreHeading = useRef<HTMLHeadingElement>(null);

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

  const scrollToExplore = () => {
    setForceMountExplore(true);
    const h = exploreHeading.current;
    if (!h) return;
    h.focus({ preventScroll: true });
    scrollPageTo(h, { instant: reduced });
  };

  // "Show in Explore" buttons in the server-rendered Theory section send a state for this concept.
  const onShowInExplore = useEffectEvent((e: Event) => {
    const detail = (e as CustomEvent<ShowInExploreDetail>).detail;
    if (!detail || detail.slug !== meta.slug) return;
    sandboxTween.cancel();
    const next: S = { ...initialState, ...(detail.state as Partial<S>) };
    setSandbox(normalize ? normalize(next, initialState) : next);
    scrollToExplore();
  });
  useEffect(() => {
    const handler = (e: Event) => onShowInExplore(e);
    window.addEventListener(SHOW_IN_EXPLORE_EVENT, handler);
    return () => window.removeEventListener(SHOW_IN_EXPLORE_EVENT, handler);
  }, []);

  const qa = IS_DEV
    ? {
        "data-guided-state": JSON.stringify(guided),
        "data-sandbox-state": JSON.stringify(sandbox),
        "data-animating": String(animating),
        "data-step": stepIndex,
      }
    : {};

  return (
    <div className="flex flex-col gap-10" data-testid="playground" {...qa}>
      <Story
        definition={definition}
        stepIndex={stepIndex}
        state={guided}
        snapshots={snapshots}
        goTo={goTo}
        update={guidedUpdate}
        play={(k) => runGuided(guided, k)}
        reduced={reduced}
        onExplore={scrollToExplore}
      />
      <Explore
        definition={definition}
        state={sandbox}
        update={sandboxUpdate}
        play={sandboxPlay}
        reset={reset}
        forceMount={forceMountExplore}
        headingRef={exploreHeading}
      />
    </div>
  );
}
