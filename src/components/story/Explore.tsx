"use client";

import { useEffect, useId, useRef, useState, type Ref } from "react";
import type { ConceptDefinition, StateUpdate, StepKeyframe } from "@/lib/concepts/types";

interface ExploreProps<S, C extends string, K extends keyof S> {
  definition: ConceptDefinition<S, C, K>;
  state: S;
  update: (u: StateUpdate<S>) => void;
  play: (keyframes: readonly StepKeyframe<S>[]) => void;
  reset: () => void;
  /** Mount now, even if the section isn't near the viewport yet (e.g. "Show in Explore"). */
  forceMount: boolean;
  headingRef: Ref<HTMLHeadingElement>;
}

/** How far ahead of the viewport the playground mounts, so it's ready before it scrolls into view. */
const MOUNT_MARGIN = "600px 0px";

const allEnabled = () => true;

/**
 * Explore: every control unlocked, live readouts, Reset, and the concept's challenges.
 * The playground (a second visual) mounts only when the section comes near the viewport.
 */
export function Explore<S, C extends string, K extends keyof S>({
  definition,
  state,
  update,
  play,
  reset,
  forceMount,
  headingRef,
}: ExploreProps<S, C, K>) {
  const { Sandbox, challenges } = definition;
  const headingId = useId();
  const slotRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const mounted = near || forceMount;

  // A solved challenge keeps its tick for the rest of the visit (component state only, nothing saved).
  const [solved, setSolved] = useState<ReadonlySet<string>>(() => new Set());
  const newlySolved = challenges?.filter((c) => !solved.has(c.id) && c.check(state)) ?? [];
  if (newlySolved.length > 0) {
    setSolved(new Set([...solved, ...newlySolved.map((c) => c.id)]));
  }

  useEffect(() => {
    const el = slotRef.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setNear(true);
      },
      { rootMargin: MOUNT_MARGIN },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  return (
    <section id="explore" aria-labelledby={headingId} data-testid="explore" className="scroll-mt-(--el-header-h) border-t border-border pt-8">
      <h2 id={headingId} ref={headingRef} tabIndex={-1} className="font-serif text-3xl leading-tight sm:text-4xl">
        Explore
      </h2>
      <p className="mt-2 max-w-3xl text-muted">
        Every control is unlocked here, with the live numbers.{" "}
        {challenges?.length ? "Try the challenges, or just play." : "Change anything and watch the numbers follow."}
      </p>

      {challenges && challenges.length > 0 && (
        <div className="mt-4 rounded-lg border border-border bg-surface p-4">
          <h3 className="el-label">Challenges</h3>
          <ul className="mt-2 flex flex-col gap-2" aria-live="polite">
            {challenges.map((c) => {
              const done = solved.has(c.id) || c.check(state);
              return (
                <li key={c.id} className="flex items-start gap-3 text-sm" data-testid={`challenge-${c.id}`} data-done={done}>
                  <span
                    aria-hidden="true"
                    className={`mt-px inline-flex h-5 w-5 flex-none items-center justify-center rounded-full border text-xs ${
                      done ? "border-fg bg-fg text-bg" : "border-border text-transparent"
                    }`}
                  >
                    ✓
                  </span>
                  <span>
                    {c.prompt}
                    <span className={done ? "ml-2 font-medium" : "sr-only"}>{done ? "Solved" : "Not solved yet"}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-muted">Nothing is saved or scored. A tick appears the moment the picture meets the goal, and stays for this visit.</p>
        </div>
      )}

      <div ref={slotRef} className={`mt-4 ${mounted ? "" : "min-h-[32rem]"}`} data-testid="explore-slot" data-mounted={mounted}>
        {mounted && (
          <Sandbox state={state} update={update} isEnabled={allEnabled} play={play} reset={reset} definition={definition} />
        )}
      </div>
    </section>
  );
}
