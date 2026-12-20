"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { fmt, rel } from "@/lib/format";
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { cssVar } from "@/lib/palette";
import { scrollPageTo } from "@/lib/scroll";
import {
  K_MAX,
  VIEWS,
  W,
  ZW,
  cameraAt,
  exactCos,
  exactSin,
  helixAt,
  lerpCamera,
  progressForView,
  project,
  tText,
  type Camera,
  type Exact,
  type Vec3,
} from "./helix";

/** Where the point comes to rest after its one trip along the helix: t = 7π/3. */
const K_REST = 14;
const INTRO_MS = 3200;
const TURN_MS = 700;

const f4 = (n: number) => n.toFixed(4);
const smooth = (x: number) => x * x * (3 - 2 * x);

function pathOf(pts: readonly Vec3[]) {
  return pts.map((s, i) => `${i ? "L" : "M"}${f4(s[0])} ${f4(s[1])}`).join("");
}

interface Wall {
  corners: Vec3[];
  normal: Vec3;
  label: string;
  color: "basisJ" | "basisI" | "curve";
  labelAt: Vec3;
}

const WALLS: Wall[] = [
  {
    corners: [[W, -W, -ZW], [W, W, -ZW], [W, W, ZW], [W, -W, ZW]],
    normal: [1, 0, 0],
    label: "sin t",
    color: "basisJ",
    labelAt: [W, 1.22, ZW - 0.12],
  },
  {
    corners: [[-W, -W, -ZW], [W, -W, -ZW], [W, -W, ZW], [-W, -W, ZW]],
    normal: [0, 1, 0],
    label: "cos t",
    color: "basisI",
    labelAt: [-1.28, -W, ZW - 0.12],
  },
  {
    corners: [[-W, -W, -ZW], [W, -W, -ZW], [W, W, -ZW], [-W, W, -ZW]],
    normal: [0, 0, 1],
    label: "unit circle",
    color: "curve",
    labelAt: [-1.32, 1.3, -ZW],
  },
];

const SHADOW_N = 220;
const HELIX_N = 288;
const CHUNK = 6;

/** The scene for camera c with the point at t = kπ/6. Returns the SVG children and the viewBox. */
function drawScene(c: Camera, k: number): { viewBox: string; body: ReactNode } {
  // Fit the view box to the walls' projected corners.
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const w of WALLS)
    for (const p of w.corners) {
      const s = project(p, c);
      x0 = Math.min(x0, s[0]);
      x1 = Math.max(x1, s[0]);
      y0 = Math.min(y0, s[1]);
      y1 = Math.max(y1, s[1]);
    }
  const pad = 0.38;
  const side = Math.max(x1 - x0, y1 - y0) + 2 * pad;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const viewBox = `${f4(cx - side / 2)} ${f4(cy - side / 2)} ${f4(side)} ${f4(side)}`;
  const u = side / 100; // 1% of the view box, for strokes and text

  const faces = WALLS.map((w) => Math.abs(project(w.normal, c)[2])); // 1 = facing us, 0 = edge-on
  const out: ReactNode[] = [];

  WALLS.forEach((w, i) => {
    out.push(
      <path
        key={`wall${i}`}
        d={pathOf(w.corners.map((p) => project(p, c))) + "Z"}
        fill="var(--el-hero-wall)"
        stroke="var(--el-border)"
        strokeWidth={f4(u * 0.25)}
      />,
    );
  });

  // Shadows of the helix on the three walls.
  const sh: Vec3[][] = [[], [], []];
  for (let i = 0; i <= SHADOW_N; i++) {
    const [x, y, z] = helixAt((4 * Math.PI * i) / SHADOW_N);
    sh[0].push(project([W, y, z], c));
    sh[1].push(project([x, -W, z], c));
    sh[2].push(project([x, y, -ZW], c));
  }
  out.push(<path key="shSin" d={pathOf(sh[0])} fill="none" stroke={cssVar("basisJ")} strokeWidth={f4(u * 0.55)} opacity={0.9} data-shadow="sin" />);
  out.push(<path key="shCos" d={pathOf(sh[1])} fill="none" stroke={cssVar("basisI")} strokeWidth={f4(u * 0.55)} opacity={0.9} data-shadow="cos" />);
  out.push(
    <path
      key="shCircle"
      d={pathOf(sh[2])}
      fill="none"
      stroke={cssVar("curve")}
      strokeWidth={f4(u * 0.45)}
      strokeDasharray={`${f4(u)} ${f4(u * 0.8)}`}
      opacity={0.7}
      data-shadow="circle"
    />,
  );

  // Wall labels, only while the wall faces us (so color is never the only cue).
  WALLS.forEach((w, i) => {
    if (faces[i] < 0.25) return;
    const s = project(w.labelAt, c);
    out.push(
      <text
        key={`label${i}`}
        x={f4(s[0])}
        y={f4(s[1])}
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
        fontSize={f4(u * 3.6)}
        fill={cssVar(w.color)}
        opacity={f4(Math.min(1, (faces[i] - 0.25) / 0.1))}
        textAnchor="middle"
      >
        {w.label}
      </text>,
    );
  });

  // The t-axis.
  const a0 = project([0, 0, -ZW], c);
  const a1 = project([0, 0, ZW], c);
  out.push(
    <line
      key="axis"
      x1={f4(a0[0])}
      y1={f4(a0[1])}
      x2={f4(a1[0])}
      y2={f4(a1[1])}
      stroke="var(--el-muted)"
      strokeWidth={f4(u * 0.2)}
      strokeDasharray={`${f4(u * 0.6)} ${f4(u * 0.6)}`}
    />,
  );

  // The helix: short chunks painted back to front, each over a halo, so crossings read as depth.
  // As the view lines up with the sine or cosine wall, the helix takes that shadow's color.
  const sinTint = faces[0] ** 6;
  const cosTint = faces[1] ** 6;
  const ink =
    sinTint > 0.02
      ? `color-mix(in srgb, ${cssVar("basisJ")} ${Math.round(sinTint * 100)}%, ${cssVar("curve")})`
      : cosTint > 0.02
        ? `color-mix(in srgb, ${cssVar("basisI")} ${Math.round(cosTint * 100)}%, ${cssVar("curve")})`
        : cssVar("curve");
  const pts: Vec3[] = [];
  for (let i = 0; i <= HELIX_N; i++) pts.push(project(helixAt((4 * Math.PI * i) / HELIX_N), c));
  const chunks: { i: number; seg: Vec3[]; z: number }[] = [];
  let zmin = Infinity, zmax = -Infinity;
  for (let i = 0; i < HELIX_N; i += CHUNK) {
    const seg = pts.slice(i, Math.min(i + CHUNK, HELIX_N) + 1);
    const z = seg.reduce((a, q) => a + q[2], 0) / seg.length;
    zmin = Math.min(zmin, z);
    zmax = Math.max(zmax, z);
    chunks.push({ i, seg, z });
  }
  chunks.sort((A, B) => A.z - B.z);
  const helix: ReactNode[] = [];
  for (const { i, seg, z } of chunks) {
    const d = zmax - zmin > 1e-6 ? (z - zmin) / (zmax - zmin) : 1;
    const w = u * (1.15 + 0.85 * d);
    const back = i > 0 ? [pts[i - 1]] : []; // overlap one step back to cover the halo's notch
    helix.push(<path key={`h${i}`} d={pathOf(seg)} fill="none" stroke="var(--el-surface)" strokeWidth={f4(w + u * 1.3)} strokeLinejoin="round" />);
    helix.push(
      <path
        key={`i${i}`}
        d={pathOf([...back, ...seg])}
        fill="none"
        stroke={`color-mix(in srgb, ${ink} ${Math.round(62 + 38 * d)}%, var(--el-surface))`}
        strokeWidth={f4(w)}
        strokeLinecap="round"
        strokeLinejoin="round"
      />,
    );
  }
  out.push(<g key="helix" data-helix="">{helix}</g>);

  // The point at t and its three shadows.
  const t = (k * Math.PI) / 6;
  const P = helixAt(t);
  const sp = project(P, c);
  const shadows: [Vec3, "basisJ" | "basisI" | "curve"][] = [
    [[W, P[1], P[2]], "basisJ"],
    [[P[0], -W, P[2]], "basisI"],
    [[P[0], P[1], -ZW], "curve"],
  ];
  shadows.forEach(([Q, col], i) => {
    const s = project(Q, c);
    out.push(
      <g key={`ps${i}`}>
        <line
          x1={f4(sp[0])}
          y1={f4(sp[1])}
          x2={f4(s[0])}
          y2={f4(s[1])}
          stroke={cssVar(col)}
          strokeWidth={f4(u * 0.3)}
          strokeDasharray={`${f4(u * 0.7)} ${f4(u * 0.6)}`}
          opacity={0.85}
        />
        <circle cx={f4(s[0])} cy={f4(s[1])} r={f4(u * 1.1)} fill={cssVar(col)} />
      </g>,
    );
  });
  out.push(<circle key="pt" data-testid="helix-point" cx={f4(sp[0])} cy={f4(sp[1])} r={f4(u * 2)} fill={cssVar("point")} stroke="var(--el-surface)" strokeWidth={f4(u * 0.6)} />);

  return { viewBox, body: out };
}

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

  const scene = useMemo(() => drawScene(cam, k), [cam, k]);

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
