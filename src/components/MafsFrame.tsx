"use client";

import { Mafs, type MafsProps } from "mafs";
import type { ReactNode } from "react";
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
}: MafsFrameProps) {
  const [ref, size] = useElementSize<HTMLDivElement>();
  return (
    <div
      ref={ref}
      role="figure"
      aria-label={label}
      data-testid={testId}
      className="el-mafs-frame w-full overflow-hidden rounded-lg border border-border bg-surface"
      style={{ aspectRatio: `${1 / ratio}`, minHeight, maxHeight }}
    >
      {size.height > 0 && (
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
