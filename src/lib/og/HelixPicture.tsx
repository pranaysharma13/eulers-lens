import { T_MAX, VIEWS, W, ZW, helixAt, project, type Vec3 } from "@/components/landing/helix";
import { cssVar, type PaletteName } from "@/lib/palette";

/** The landing page's helix with its three shadows, as a still picture for the home page's link preview. */
const CAM = VIEWS[0];
const N = 400;
const CHUNK = 8;
/** The point rests at t = 7π/3, as on the landing page. */
const T_POINT = (7 * Math.PI) / 3;

const at = (p: Vec3) => project(p, CAM);
const path = (pts: readonly Vec3[]) => pts.map((s, i) => `${i ? "L" : "M"}${s[0].toFixed(3)} ${s[1].toFixed(3)}`).join("");
const along = (f: (p: Vec3) => Vec3) => Array.from({ length: N + 1 }, (_, i) => at(f(helixAt((T_MAX * i) / N))));

const WALLS: Vec3[][] = [
  [[W, -W, -ZW], [W, W, -ZW], [W, W, ZW], [W, -W, ZW]],
  [[-W, -W, -ZW], [W, -W, -ZW], [W, -W, ZW], [-W, -W, ZW]],
  [[-W, -W, -ZW], [W, -W, -ZW], [W, W, -ZW], [-W, W, -ZW]],
];

const SHADOWS: { onto: (p: Vec3) => Vec3; color: PaletteName; width: number; dash?: string }[] = [
  { onto: ([, y, z]) => [W, y, z], color: "basisJ", width: 0.035 }, // sin t
  { onto: ([x, , z]) => [x, -W, z], color: "basisI", width: 0.035 }, // cos t
  { onto: ([x, y]) => [x, y, -ZW], color: "curve", width: 0.025, dash: "0.06 0.05" }, // the unit circle
];

const corners = WALLS.flat().map(at);
const xs = corners.map((p) => p[0]);
const ys = corners.map((p) => p[1]);
const X0 = Math.min(...xs) - 0.05;
const Y0 = Math.min(...ys) - 0.05;
const WIDTH = Math.max(...xs) + 0.05 - X0;
const HEIGHT = Math.max(...ys) + 0.05 - Y0;
export const HELIX_ASPECT = WIDTH / HEIGHT;

export function HelixPicture() {
  const pts = along((p) => p);
  // Short pieces painted back to front, each over a halo, so crossings read as depth.
  const pieces = Array.from({ length: N / CHUNK }, (_, k) => {
    const seg = pts.slice(k * CHUNK, (k + 1) * CHUNK + 1);
    return { k, seg, back: k > 0 ? [pts[k * CHUNK - 1]] : [], depth: seg.reduce((a, q) => a + q[2], 0) / seg.length };
  }).sort((a, b) => a.depth - b.depth);
  const P = helixAt(T_POINT);
  const p = at(P);

  return (
    <svg viewBox={`${X0} ${Y0} ${WIDTH} ${HEIGHT}`}>
      {WALLS.map((w, i) => (
        <path key={i} d={`${path(w.map(at))}Z`} fill="var(--el-fg)" fillOpacity={0.035} stroke="var(--el-border)" strokeWidth={0.012} />
      ))}
      {SHADOWS.map((s) => (
        <path key={s.color} d={path(along(s.onto))} fill="none" stroke={cssVar(s.color)} strokeWidth={s.width} strokeDasharray={s.dash} />
      ))}
      {pieces.map(({ k, seg, back }) => (
        <g key={k} fill="none" strokeLinejoin="round">
          <path d={path(seg)} stroke="var(--el-surface)" strokeWidth={0.17} />
          <path d={path([...back, ...seg])} stroke={cssVar("curve")} strokeWidth={0.085} strokeLinecap="round" />
        </g>
      ))}
      {SHADOWS.map((s) => {
        const q = at(s.onto(P));
        return (
          <g key={s.color}>
            <path d={path([p, q])} stroke={cssVar(s.color)} strokeWidth={0.02} strokeDasharray="0.05 0.04" />
            <circle cx={q[0]} cy={q[1]} r={0.06} fill={cssVar(s.color)} />
          </g>
        );
      })}
      <circle cx={p[0]} cy={p[1]} r={0.12} fill={cssVar("point")} stroke="var(--el-surface)" strokeWidth={0.04} />
    </svg>
  );
}
