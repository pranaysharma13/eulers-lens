import type { ReactNode } from "react";
import { T_MAX, W, ZW, helixAt, project } from "@/components/landing/helix";
import { cssVar } from "@/lib/palette";
import { depthChunks, type Camera, type Vec3 } from "@/lib/project3d";

/**
 * The helix (cos t, sin t, t) between three walls that carry its shadows: the sine wave, the cosine wave and the unit circle.
 * Shared by the landing page and the page on Euler's formula. Plain SVG, painted back to front.
 */

const f4 = (n: number) => n.toFixed(4);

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
    label: "sin",
    color: "basisJ",
    labelAt: [W, 1.22, ZW - 0.12],
  },
  {
    corners: [[-W, -W, -ZW], [W, -W, -ZW], [W, -W, ZW], [-W, -W, ZW]],
    normal: [0, 1, 0],
    label: "cos",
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

interface HelixOptions {
  /** The helix runs over t from 0 to tMax. Default: two full turns. */
  tMax?: number;
  /** The letter for the angle on the walls. */
  symbol?: string;
}

/** The scene for camera c with the point at angle t. Returns the SVG children and the viewBox. */
export function drawHelix(c: Camera, t: number, { tMax = T_MAX, symbol = "t" }: HelixOptions = {}): { viewBox: string; body: ReactNode } {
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
    const [x, y, z] = helixAt((tMax * i) / SHADOW_N, tMax);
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
        {w.label === "unit circle" ? w.label : `${w.label} ${symbol}`}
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
  for (let i = 0; i <= HELIX_N; i++) pts.push(project(helixAt((tMax * i) / HELIX_N, tMax), c));
  const chunks = depthChunks(pts, CHUNK);
  const zmin = chunks[0].z;
  const zmax = chunks[chunks.length - 1].z;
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
  const P = helixAt(t, tMax);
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
