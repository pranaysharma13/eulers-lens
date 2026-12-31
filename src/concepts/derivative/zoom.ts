// Pure math for the zoom picture in Going deeper. No imports, so Node can run it directly.

/** How far the picture zooms in on (0, 0). All exact, so the slider never shows a rounded zoom. */
export const ZOOMS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000] as const;

/** Points per half swing. */
const PER_SWING = 14;
/** Swings closer together than this many pixels are drawn as a filled shape between their limits. */
const MIN_GAP_PX = 2;

export interface ZoomedSwings {
  /** Half of the filled part's width, in window units (0: nothing is filled; 1: the whole window). */
  fillTo: number;
  /** The curve for u from fillTo to 1 (window units). The left half mirrors it. */
  points: [number, number][];
}

/**
 * f(x) = xᵖ · sin(π/x) seen in the window |x| ≤ 1/z, |y| ≤ 1/z, scaled to [−1, 1]²: with x = u/z the height is
 * z · f(u/z) = uᵖ · z^(1 − p) · sin(πz/u). Half swings near u are about u²/z wide, so close to 0 they are finer
 * than any screen. `halfPx` is half the window's width in pixels.
 */
export function zoomedSwings(power: 1 | 2, z: number, halfPx: number): ZoomedSwings {
  const fillTo = Math.min(1, Math.sqrt((MIN_GAP_PX * z) / halfPx));
  const points: [number, number][] = [];
  if (fillTo < 1) {
    const from = z; // phase πz/u in units of π, at u = 1 …
    const to = z / fillTo; // … and at u = fillTo
    const n = Math.ceil((to - from) * PER_SWING);
    for (let i = n; i >= 0; i--) {
      const phase = from + ((to - from) * i) / n;
      const u = z / phase;
      points.push([u, envelope(power, z, u) * Math.sin(Math.PI * phase)]);
    }
  }
  return { fillTo, points };
}

/** The height the swings reach at u, in window units: u for x · sin(π/x), u²/z for x² · sin(π/x). */
export const envelope = (power: 1 | 2, z: number, u: number) => (power === 1 ? u : (u * u) / z);
