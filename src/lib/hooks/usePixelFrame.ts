import { useTransformContext, vec } from "mafs";

export interface PixelFrame {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
}

/** The corners of a MafsFrame whose viewBox is [0, 1] × [0, 1], in SVG pixels: for pictures that only use the plane as a frame. */
export function usePixelFrame(): PixelFrame {
  const { viewTransform } = useTransformContext();
  const [left, bottom] = vec.transform([0, 0], viewTransform);
  const [right, top] = vec.transform([1, 1], viewTransform);
  return { left, right, top, bottom, width: right - left, height: bottom - top };
}
