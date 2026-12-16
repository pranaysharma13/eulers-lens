"use client";

import { useCallback, useEffect, useRef } from "react";
import type { StepKeyframe } from "@/lib/concepts/types";

const DEFAULT_MS = 600;

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export interface TweenSpec<S> {
  from: S;
  keyframes: readonly StepKeyframe<S>[];
  /** Merge + invariants for one keyframe target. */
  resolve: (current: S, to: Partial<S>) => S;
  interpolate: (from: S, to: S, t: number) => S;
  onFrame: (s: S) => void;
  onDone: () => void;
  instant: boolean;
}

/** Folds keyframes instantly (reduced motion, first load). */
export function foldKeyframes<S>(
  from: S,
  keyframes: readonly StepKeyframe<S>[],
  resolve: (current: S, to: Partial<S>) => S,
): S {
  return keyframes.reduce((s, kf) => resolve(s, kf.to), from);
}

/**
 * requestAnimationFrame tween engine. Start it from event handlers only.
 * The last frame of every keyframe assigns the exact target object, so there is no drift.
 */
export function useTween() {
  const raf = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const token = useRef(0);

  const cancel = useCallback(() => {
    token.current++;
    if (raf.current !== null) cancelAnimationFrame(raf.current);
    if (timer.current !== null) clearTimeout(timer.current);
    raf.current = null;
    timer.current = null;
  }, []);

  useEffect(() => cancel, [cancel]);

  const run = useCallback(
    <S,>(spec: TweenSpec<S>) => {
      cancel();
      const my = token.current;
      if (spec.instant) {
        spec.onFrame(foldKeyframes(spec.from, spec.keyframes, spec.resolve));
        spec.onDone();
        return;
      }
      const step = (i: number, current: S) => {
        if (my !== token.current) return;
        if (i >= spec.keyframes.length) {
          spec.onDone();
          return;
        }
        const kf = spec.keyframes[i];
        const target = spec.resolve(current, kf.to);
        const duration = kf.durationMs ?? DEFAULT_MS;
        const next = () => {
          if (my !== token.current) return;
          if (kf.holdMs) timer.current = setTimeout(() => step(i + 1, target), kf.holdMs);
          else step(i + 1, target);
        };
        if (duration <= 0) {
          spec.onFrame(target);
          next();
          return;
        }
        const start = performance.now();
        const frame = (now: number) => {
          if (my !== token.current) return;
          const t = Math.min(1, (now - start) / duration);
          if (t >= 1) {
            spec.onFrame(target);
            next();
          } else {
            spec.onFrame(spec.interpolate(current, target, easeInOut(t)));
            raf.current = requestAnimationFrame(frame);
          }
        };
        raf.current = requestAnimationFrame(frame);
      };
      step(0, spec.from);
    },
    [cancel],
  );

  return { run, cancel };
}
