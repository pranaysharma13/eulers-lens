import { useTransformContext, vec } from "mafs";

export interface PixelFrame {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
}

/**
 * The corners of a MafsFrame in SVG pixels, for pictures that only use the plane as a frame. The frame's viewBox is [0, 1] × [0, 1],
 * or `x` × [0, 1] when the picture also needs real values along the x-axis (for draggable dots).
 */
export function usePixelFrame(x: readonly [number, number] = [0, 1]): PixelFrame {
  const { viewTransform } = useTransformContext();
  const [left, bottom] = vec.transform([x[0], 0], viewTransform);
  const [right, top] = vec.transform([x[1], 1], viewTransform);
  return { left, right, top, bottom, width: right - left, height: bottom - top };
}
