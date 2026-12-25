"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { drawHelix } from "@/components/HelixScene";
import { fmt, rel } from "@/lib/format";
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { cssVar } from "@/lib/palette";
import { scrollPageTo } from "@/lib/scroll";
import {
  K_MAX,
  VIEWS,
  cameraAt,
  exactCos,
  exactSin,
  lerpCamera,
  progressForView,
  tText,
  type Camera,
  type Exact,
} from "./helix";

/** Where the point comes to rest after its one trip along the helix: t = 7π/3. */
const K_REST = 14;
const INTRO_MS = 3200;
const TURN_MS = 700;

const smooth = (x: number) => x * x * (3 - 2 * x);

/*
 * Readouts are plain text, not KaTeX, so the landing page ships no formula engine to the browser
 * (the formula e^{it} = cos t + i sin t is rendered on the server and passed in as `formula`).
 */

/** A value at t = kπ/6: "= exact", plus "≈ decimal" when the exact value is irrational. */
function exactText(e: Exact) {
  return `= ${e.text}${e.irrational ? ` ≈ ${fmt(e.value, 3).text}` : ""}`;
}

/** A value between grid points (only while the point travels on first load): "≈ decimal" unless exact. */
function liveText(v: number) {
  const f = fmt(v, 3);
  return `${f.approx ? "≈" : "="} ${f.text}`;
}

/** children: the headline and intro (server-rendered). formula: e^{it} = cos t + i sin t, color-linked (server-rendered KaTeX). */
export function HelixHero({ children, formula }: { children: ReactNode; formula: ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const wide = useMediaQuery(DESKTOP_QUERY);
  const scrollMode = wide && !reduced;

  const sectionRef = useRef<HTMLElement>(null);
  const stickRef = useRef<HTMLDivElement>(null);
  const [cam, setCam] = useState<Camera>(VIEWS[0]);
  const [view, setView] = useState(0);
  const [k, setK] = useState(K_REST);
  const camRef = useRef(cam);
  const applyCam = useCallback((c: Camera) => {
    camRef.current = c;
    setCam(c);
  }, []);
  const turnRaf = useRef(0);
  const introRaf = useRef(0);

  // One trip along the helix on first load (3.2 s, then it stops). Skipped under reduced motion.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t0 = -1;
    const step = (now: number) => {
      if (t0 < 0) t0 = now;
      const s = Math.min(1, (now - t0) / INTRO_MS);
      setK(s < 1 ? K_REST * smooth(s) : K_REST);
      if (s < 1) introRaf.current = requestAnimationFrame(step);
    };
    introRaf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(introRaf.current);
  }, []);

  // Scroll-driven camera (laptops, no reduced motion).
  const progress = useCallback(() => {
    const sec = sectionRef.current;
    const stick = stickRef.current;
    if (!sec || !stick) return 0;
    const top = parseFloat(getComputedStyle(stick).top) || 0;
    const total = sec.offsetHeight - stick.offsetHeight;
    if (total <= 0) return 0;
    return Math.min(1, Math.max(0, (top - sec.getBoundingClientRect().top) / total));
  }, []);

  useEffect(() => {
    if (!scrollMode) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        cancelAnimationFrame(turnRaf.current);
        const { cam: c, view: v } = cameraAt(progress());
        applyCam(c);
        setView(v);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [scrollMode, progress, applyCam]);

  function turnTo(i: number) {
    setView(i);
    cancelAnimationFrame(turnRaf.current);
    const from = camRef.current;
    const to = VIEWS[i];
    if (reduced) {
      applyCam(to);
      return;
    }
    let t0 = -1;
    const step = (now: number) => {
      if (t0 < 0) t0 = now;
      const s = Math.min(1, (now - t0) / TURN_MS);
      applyCam(lerpCamera(from, to, smooth(s)));
      if (s < 1) turnRaf.current = requestAnimationFrame(step);
    };
    turnRaf.current = requestAnimationFrame(step);
  }

  function chooseView(i: number) {
    const sec = sectionRef.current;
    const stick = stickRef.current;
    if (scrollMode && sec && stick) {
      // The page scroll is the camera here: scroll to where this view holds.
      const top = parseFloat(getComputedStyle(stick).top) || 0;
      const total = sec.offsetHeight - stick.offsetHeight;
      const y = sec.getBoundingClientRect().top + window.scrollY - top + progressForView(i) * total;
      scrollPageTo(y);
      setView(i);
    } else {
      turnTo(i);
    }
  }

  const scene = useMemo(() => drawHelix(cam, (k * Math.PI) / 6), [cam, k]);

  const onGrid = Number.isInteger(k);
  const t = (k * Math.PI) / 6;
  const tLine = onGrid ? `t = ${tText(k)}${k === 0 ? "" : ` ≈ ${fmt(t, 4).text}`}` : `t ${rel(t)} ${fmt(t, 4).text}`;
  const cosLine = onGrid ? exactText(exactCos(k)) : liveText(Math.cos(t));
  const sinLine = onGrid ? exactText(exactSin(k)) : liveText(Math.sin(t));
  const kShown = Math.round(k);

  return (
    <section ref={sectionRef} aria-labelledby="hero-title" className="el-hero" data-scroll-mode={scrollMode ? "on" : "off"} data-testid="hero">
      {/* Phones: text, picture, controls. Laptops: text and controls on the left, the picture on the right. */}
      <div
        ref={stickRef}
        className="el-hero-stick mx-auto grid w-full max-w-6xl items-center gap-x-8 gap-y-6 px-4 pt-10 pb-12 lg:grid-cols-[5fr_7fr] lg:py-6"
      >
        {/* On phones both column wrappers dissolve (display: contents) and `order` stacks: text, picture, caption,
            view buttons and slider, then the values, so a tapped view is in sight. */}
        <div className="contents lg:flex lg:flex-col lg:gap-6">
        <div className="order-1 flex flex-col gap-6">{children}</div>
        <div className="order-4 flex flex-col gap-6">
          <div className="flex flex-wrap gap-2" role="group" aria-label="View the helix">
            {VIEWS.map((v, i) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={view === i}
                onClick={() => chooseView(i)}
                data-testid={`view-${v.id}`}
                className="inline-flex min-h-9 items-center rounded-full border border-border bg-surface px-4 text-sm font-medium transition-colors hover:border-fg aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent pointer-coarse:min-h-11"
              >
                {v.label}
              </button>
            ))}
          </div>
          <div className="el-glass flex w-full max-w-sm flex-col gap-1 rounded-2xl p-4">
            <label htmlFor="hero-t" className="text-sm font-medium">
              Move the point along the helix: <span className="font-mono">t</span>
            </label>
            <input
              id="hero-t"
              type="range"
              min={0}
              max={K_MAX}
              step={1}
              value={kShown}
              aria-valuetext={`t = ${tText(kShown)}`}
              onChange={(e) => {
                cancelAnimationFrame(introRaf.current);
                setK(Number(e.target.value));
              }}
              className="el-range el-hero-range w-full"
              data-testid="hero-t"
            />
            <p className="font-mono text-sm tabular-nums" data-testid="hero-t-value">
              {tLine}
            </p>
          </div>
          {scrollMode && (
            <p className="el-label flex items-center gap-2" aria-hidden="true">
              <svg viewBox="0 0 14 20" className="h-5 w-3.5">
                <rect x="1" y="1" width="12" height="18" rx="6" fill="none" stroke="currentColor" />
                <line x1="7" y1="5" x2="7" y2="8" stroke="currentColor" strokeLinecap="round" />
              </svg>
              Scroll to turn it
            </p>
          )}
        </div>
        </div>

        <div className="contents lg:relative lg:block lg:w-full">
          <div className="el-hero-scene relative order-2 mx-auto aspect-square w-full max-w-xl lg:max-w-none">
            <svg
              viewBox={scene.viewBox}
              role="img"
              aria-label={`${VIEWS[view].caption} The point is at t = ${tText(kShown)}.`}
              className="block size-full overflow-visible"
              data-testid="helix-svg"
              data-yaw={cam.yaw.toFixed(3)}
              data-pitch={cam.pitch.toFixed(3)}
            >
              {scene.body}
            </svg>
          </div>
          <div className="el-glass order-5 mx-auto flex w-full max-w-xl flex-col rounded-2xl p-4 lg:absolute lg:right-0 lg:bottom-10 lg:w-72" data-testid="hero-values">
            <div className="pb-2 text-lg">{formula}</div>
            <div className="flex items-baseline justify-between gap-3 border-t border-border/70 py-1.5">
              <span className="font-mono text-sm" style={{ color: cssVar("basisI") }}>
                cos t
              </span>
              <span className="font-mono text-sm tabular-nums" style={{ color: cssVar("basisI") }} data-testid="hero-cos">
                {cosLine}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-3 border-t border-border/70 py-1.5">
              <span className="font-mono text-sm" style={{ color: cssVar("basisJ") }}>
                sin t
              </span>
              <span className="font-mono text-sm tabular-nums" style={{ color: cssVar("basisJ") }} data-testid="hero-sin">
                {sinLine}
              </span>
            </div>
          </div>
          <p className="order-3 -mt-4 text-center text-sm text-muted lg:mt-1" aria-live="polite" data-testid="hero-caption">
            {VIEWS[view].caption}
          </p>
        </div>
      </div>
    </section>
  );
}
