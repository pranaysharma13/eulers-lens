/**
 * 3D pictures drawn as plain SVG: an orthographic camera (no perspective), so parallel lines stay parallel and lengths
 * can be compared. Pure functions only (the QA math checks import this file).
 */

export type Vec3 = readonly [number, number, number];

export interface Camera {
  /** Degrees, turn about the vertical (y) axis. */
  yaw: number;
  /** Degrees, tilt toward looking down. */
  pitch: number;
}

/**
 * Orthographic projection. Returns [screen x, screen y (down), depth (larger = nearer)].
 * The camera turns the world by yaw about y, then by pitch about x.
 */
export function project(p: Vec3, c: Camera): Vec3 {
  const y = (c.yaw * Math.PI) / 180;
  const q = (c.pitch * Math.PI) / 180;
  const cy = Math.cos(y);
  const sy = Math.sin(y);
  const cp = Math.cos(q);
  const sp = Math.sin(q);
  const x1 = p[0] * cy + p[2] * sy;
  const z1 = -p[0] * sy + p[2] * cy;
  const y2 = p[1] * cp - z1 * sp;
  const z2 = p[1] * sp + z1 * cp;
  return [x1, -y2, z2];
}

export function lerpCamera(a: Camera, b: Camera, s: number): Camera {
  return { yaw: a.yaw + (b.yaw - a.yaw) * s, pitch: a.pitch + (b.pitch - a.pitch) * s };
}

/** Projected points cut into overlapping pieces and sorted far to near, so near pieces are painted last. */
export function depthChunks(pts: readonly Vec3[], size: number): { i: number; seg: Vec3[]; z: number }[] {
  const chunks: { i: number; seg: Vec3[]; z: number }[] = [];
  for (let i = 0; i < pts.length - 1; i += size) {
    const seg = pts.slice(i, Math.min(i + size, pts.length - 1) + 1);
    chunks.push({ i, seg, z: seg.reduce((a, q) => a + q[2], 0) / seg.length });
  }
  return chunks.sort((A, B) => A.z - B.z);
}
