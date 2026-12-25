"use client";

import { useEffect, useEffectEvent, useId, useRef, type ReactNode } from "react";
import type { ConceptDefinition, StateUpdate, StepContent, StepKeyframe } from "@/lib/concepts/types";
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { Button } from "@/components/controls/Button";
import { scrollPageTo } from "@/lib/scroll";

/** Arrow keys inside these keep their own meaning (sliders, text fields, Mafs points). */
const IGNORE_KEYS_FROM =
  'input, select, textarea, [role="slider"], [contenteditable=""], [contenteditable="true"], .MafsView';

/** Where a beat becomes active, as a fraction of the viewport height. */
const LINE_DESKTOP = 0.5;
/** On phones the top half is the pinned stage, so the line sits in the visible part below it. */
const LINE_PHONE = 0.7;
/** Scrolling past several beats quickly runs only the one the reader stops on. */
const SETTLE_MS = 120;
/** A Back/Next/keyboard jump ignores the beats it scrolls past for at most this long. */
const NAV_LOCK_MS = 1500;
/** Pressing a beat ignores line crossings that were already waiting to settle. */
const PRESS_LOCK_MS = SETTLE_MS + 80;

function render<S>(c: StepContent<S>, state: S): ReactNode {
  return typeof c === "function" ? c(state) : c;
}

interface StoryProps<S, C extends string, K extends keyof S> {
  definition: ConceptDefinition<S, C, K>;
  stepIndex: number;
  /** The live guided state (drives the stage and the active beat). */
  state: S;
  /** Each beat's end state (its keyframes folded), shown in beats that aren't active. */
  snapshots: readonly S[];
  goTo: (i: number) => void;
  update: (u: StateUpdate<S>) => void;
  play: (keyframes: readonly StepKeyframe<S>[]) => void;
  reduced: boolean;
  onExplore: () => void;
}

/**
 * The scroll story: a sticky stage (step bar + Visual) beside the beats. A beat becomes active when it
 * crosses the activation line, and activating it runs goTo(i), exactly like the step bar and ← →.
 * Scroll triggers beats; it never scrubs an animation.
 */
export function Story<S, C extends string, K extends keyof S>({
  definition,
  stepIndex,
  state,
  snapshots,
  goTo,
  update,
  play,
  reduced,
  onExplore,
}: StoryProps<S, C, K>) {
  const { steps, Visual, Controls, meta } = definition;
  const stepper = meta.phoneStory === "stepper";
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const scrollDriven = isDesktop || !stepper;
  const headingId = useId();

  const storyRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const beatRefs = useRef<(HTMLElement | null)[]>([]);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navLock = useRef<{ target: number; until: number } | null>(null);
  const storyVisible = useRef(false);
  /** Set while a pointer press is focusing something inside a beat. */
  const pointerInBeat = useRef(false);

  const enabled = steps[stepIndex].controls;
  const isEnabled = (c: C) => enabled.includes(c);
  const noop = () => {};

  const lineY = () => window.innerHeight * (isDesktop ? LINE_DESKTOP : LINE_PHONE);

  const scrollToBeat = (i: number) => {
    const el = beatRefs.current[i];
    if (!el) return;
    if (!scrollDriven) {
      // Phone stepper: keep the stage in view; the new beat appears right under it.
      const stage = stageRef.current;
      if (stage && stage.getBoundingClientRect().top < 0) {
        scrollPageTo(stage, { instant: reduced });
      }
      return;
    }
    // Put the beat's top a little above the activation line (and below the pinned stage on phones),
    // so the beat crosses the line and is fully readable. A function, so a smooth glide can re-measure
    // when it ends, in case the page's layout moved while it ran.
    const top = () => {
      const headerBottom = document.querySelector("body > header")?.getBoundingClientRect().bottom ?? 52;
      const stageBottom = !isDesktop && stageRef.current ? stageRef.current.getBoundingClientRect().bottom : headerBottom;
      const topInView = Math.max(stageBottom + 12, lineY() - 120);
      return Math.max(0, window.scrollY + el.getBoundingClientRect().top - topInView);
    };
    scrollPageTo(top, { instant: reduced });
  };

  /** Back/Next, ← → and focusing a beat: run the beat now, then scroll it into place. */
  const navigate = (i: number) => {
    if (i < 0 || i >= steps.length) return;
    navLock.current = { target: i, until: performance.now() + NAV_LOCK_MS };
    goTo(i);
    scrollToBeat(i);
  };

  const onLineCrossed = useEffectEvent((i: number) => {
    const lock = navLock.current;
    if (lock) {
      if (performance.now() > lock.until) {
        navLock.current = null;
      } else {
        // The jump already ran its beat; ignore the beats it scrolls past.
        if (i === lock.target) navLock.current = null;
        return;
      }
    }
    if (i !== stepIndex) goTo(i);
  });

  // Scroll activation: a beat is a candidate while it covers the activation line.
  useEffect(() => {
    if (!scrollDriven) return;
    const line = isDesktop ? LINE_DESKTOP : LINE_PHONE;
    const pct = (x: number) => `${Math.round(x * 1000) / 10}%`;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).map((e) => Number((e.target as HTMLElement).dataset.beat));
        if (hit.length === 0) return;
        const i = hit[hit.length - 1];
        if (settleTimer.current !== null) clearTimeout(settleTimer.current);
        settleTimer.current = setTimeout(() => {
          settleTimer.current = null;
          onLineCrossed(i);
        }, SETTLE_MS);
      },
      { rootMargin: `-${pct(line)} 0px -${pct(1 - line)} 0px`, threshold: 0 },
    );
    for (const el of beatRefs.current) if (el) io.observe(el);
    return () => {
      io.disconnect();
      if (settleTimer.current !== null) clearTimeout(settleTimer.current);
    };
  }, [scrollDriven, isDesktop]);

  // ← → move between beats while the story is on screen.
  useEffect(() => {
    const el = storyRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      storyVisible.current = e.isIntersecting;
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (!storyVisible.current) return;
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const target = e.target;
    if (target instanceof Element && target.closest(IGNORE_KEYS_FROM)) return;
    const next = stepIndex + (e.key === "ArrowRight" ? 1 : -1);
    if (next < 0 || next >= steps.length) return;
    e.preventDefault();
    navigate(next);
  });
  useEffect(() => {
    const handler = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const last = stepIndex === steps.length - 1;
  const current = steps[stepIndex];

  return (
    <section
      id="story"
      ref={storyRef}
      aria-labelledby={headingId}
      data-testid="story"
      data-phone-story={stepper ? "stepper" : "sticky"}
      className="scroll-mt-(--el-header-h)"
    >
      <h2 id={headingId} className="font-serif text-3xl leading-tight sm:text-4xl">
        Story
      </h2>
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-10">
        <div
          ref={stageRef}
          data-testid="story-stage"
          data-mode={stepper ? "stepper" : "sticky"}
          className={`el-story-stage top-(--el-header-h) z-20 min-w-0 bg-bg py-2 lg:sticky lg:self-start lg:py-4 ${
            stepper ? "" : "sticky"
          }`}
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="el-label" data-testid="step-counter">
              Step {stepIndex + 1} of {steps.length}
            </p>
            <div className="flex gap-2">
              <Button onClick={() => navigate(stepIndex - 1)} disabled={stepIndex === 0} data-testid="step-back">
                ← Back
              </Button>
              {last ? (
                <Button variant="primary" onClick={onExplore} data-testid="step-explore">
                  Explore ↓
                </Button>
              ) : (
                <Button variant="primary" onClick={() => navigate(stepIndex + 1)} data-testid="step-next">
                  Next →
                </Button>
              )}
            </div>
          </div>
          <p className="sr-only" aria-live="polite">
            Step {stepIndex + 1} of {steps.length}: {current.title}
          </p>
          <Visual state={state} update={update} isEnabled={isEnabled} play={play} />
        </div>

        <ol
          aria-label="Story steps"
          className={`flex min-w-0 flex-col ${
            stepper ? "gap-[25svh] pb-[40svh] max-lg:gap-0 max-lg:pb-0" : "gap-[25svh] pb-[40svh]"
          } lg:gap-[35svh] lg:pb-[45svh] lg:pt-4`}
        >
          {steps.map((step, i) => {
            const active = i === stepIndex;
            const s = active ? state : snapshots[i];
            const beatEnabled = (c: C) => step.controls.includes(c);
            return (
              <li key={step.id} className={stepper && !active ? "max-lg:hidden" : undefined}>
                <section
                  ref={(el) => {
                    beatRefs.current[i] = el;
                  }}
                  tabIndex={0}
                  data-beat={i}
                  data-testid={`beat-${i}`}
                  data-active={active}
                  aria-current={active ? "step" : undefined}
                  aria-labelledby={`${headingId}-beat-${i}`}
                  onPointerDown={() => {
                    pointerInBeat.current = true;
                  }}
                  onFocus={() => {
                    // Focus anywhere in an inactive beat activates it. Keyboard focus (Tab) also scrolls the
                    // beat into place; a click doesn't, so the page never moves under the pointer.
                    const byPointer = pointerInBeat.current;
                    pointerInBeat.current = false;
                    if (active) return;
                    if (byPointer) {
                      // A beat that crossed the line just before the press must not take over from this one.
                      navLock.current = { target: i, until: performance.now() + PRESS_LOCK_MS };
                      goTo(i);
                    } else navigate(i);
                  }}
                  className={`rounded-lg border bg-surface p-5 transition-colors ${
                    active ? "border-fg shadow-[var(--el-shadow-stage)]" : "border-border"
                  }`}
                >
                  <p className="el-label">
                    Step {i + 1} of {steps.length}
                  </p>
                  <h3 id={`${headingId}-beat-${i}`} className="mt-1 font-serif text-2xl leading-tight" data-testid="step-title">
                    {step.title}
                  </h3>
                  <div className="mt-2 space-y-2 leading-relaxed">{render(step.body, s)}</div>
                  <p className="mt-3 text-sm font-medium">
                    <span aria-hidden="true">→ </span>
                    {step.instruction}
                  </p>
                  {/* Every beat shows its own controls, so beats keep their height when they activate.
                      Inactive beats show them faded and inert. Empty when the beat has none. */}
                  <div inert={!active} className={`mt-3 empty:hidden ${active ? "" : "opacity-50"}`} data-testid="beat-controls">
                    <Controls
                      mode="guided"
                      state={s}
                      update={active ? update : noop}
                      isEnabled={beatEnabled}
                      play={active ? play : noop}
                    />
                  </div>
                  <div className="el-notice mt-3 rounded-lg px-3 py-2.5 text-sm">
                    <p className="el-label text-fg!">What to notice</p>
                    <div className="mt-1">{render(step.notice, s)}</div>
                  </div>
                </section>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
