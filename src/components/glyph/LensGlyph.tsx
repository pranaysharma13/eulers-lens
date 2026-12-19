import { GlyphSvg } from "./kit";

/** Fallback glyph for a concept that has no glyph.tsx yet: the site's lens, in ink only. */
export function LensGlyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      <path d="M100 18C72 30 72 90 100 102C128 90 128 30 100 18Z" fill="none" stroke="var(--el-muted)" strokeWidth={2} />
      <path d="M30 60H170" stroke="var(--el-muted)" strokeWidth={1.5} strokeDasharray="4 5" />
      <circle cx={100} cy={60} r={3.5} fill="var(--el-muted)" />
    </GlyphSvg>
  );
}
