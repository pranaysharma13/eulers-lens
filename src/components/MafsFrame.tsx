"use client";

import { Mafs, type MafsProps } from "mafs";
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { useElementSize } from "@/lib/hooks/useElementSize";

interface MafsFrameProps {
  viewBox: { x: [number, number]; y: [number, number] };
  /** height = clamp(minHeight, width × ratio, maxHeight) */
  ratio: number;
  minHeight?: number;
  maxHeight: number;
  preserveAspectRatio?: MafsProps["preserveAspectRatio"];
  label: string;
  children: ReactNode;
  testId?: string;
  /**
   * Share of the story stage's height cap this frame may use (default 1). A visual with two
   * stacked frames splits the cap, e.g. 0.65 + 0.35. Has no effect outside the story stage.
   */
  stageShare?: number;
  /** Only the frame: the children are drawn as they are, not on a Mafs plane. */
  plain?: boolean;
}

/**
 * Responsive Mafs wrapper. The box size comes from CSS (aspect-ratio + min/max height),
 * so space is reserved before Mafs mounts (no layout shift). Pan and zoom are off.
 * Theme colors come from the shared variables in globals.css.
 */
export function MafsFrame({
  viewBox,
  ratio,
  minHeight = 240,
  maxHeight,
  preserveAspectRatio = false,
  label,
  children,
  testId,
  stageShare = 1,
  plain = false,
}: MafsFrameProps) {
  const [sizeRef, size] = useElementSize<HTMLDivElement>();
  const boxRef = useRef<HTMLDivElement | null>(null);
  // Stable, so the size observer isn't re-created on every render.
  const ref = useCallback(
    (el: HTMLDivElement | null) => {
      boxRef.current = el;
      return sizeRef(el);
    },
    [sizeRef],
  );

  // The plane lets a vertical swipe scroll the page (touch-action: pan-y in globals.css). Mafs marks its
  // draggable points touch-action: none, but browsers ignore touch-action on SVG elements, so a vertical
  // drag on a point would also scroll the page. A touch that starts on a point cancels the scroll instead.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    let onPoint = false;
    const start = (e: TouchEvent) => {
      onPoint = e.target instanceof Element && e.target.closest(".mafs-movable-point") !== null;
    };
    const move = (e: TouchEvent) => {
      if (onPoint && e.cancelable) e.preventDefault();
    };
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
    };
  }, []);
  // Inside the story stage, --el-stage-max-h caps the height so the pinned visual fits the screen.
  // The width shrinks with it (max-width = cap / ratio), so the picture keeps its shape.
  const cap = `calc(var(--el-stage-max-h, 100000px) * ${stageShare})`;
  return (
    <div
      ref={ref}
      role="figure"
      aria-label={label}
      data-testid={testId}
      className="el-mafs-frame el-stage w-full overflow-hidden border border-border bg-surface"
      style={{
        aspectRatio: `${1 / ratio}`,
        minHeight: `min(${minHeight}px, ${cap})`,
        maxHeight: `min(${maxHeight}px, ${cap})`,
        maxWidth: `calc(${cap} / ${ratio})`,
        marginInline: "auto",
      }}
    >
      {plain && children}
      {!plain && size.height > 0 && (
        <Mafs
          width="auto"
          height={size.height}
          pan={false}
          zoom={false}
          viewBox={{ ...viewBox, padding: 0 }}
          preserveAspectRatio={preserveAspectRatio}
        >
          {children}
        </Mafs>
      )}
    </div>
  );
}
