/**
 * The logo: a point starts at the right end of the bar and sweeps 312° around the circle, drawing an "e".
 * Same drawing as src/app/icon.svg, favicon.ico and apple-icon.png; change them together.
 */
const R = 18;
const END = (312 * Math.PI) / 180;
const EX = (32 + R * Math.cos(END)).toFixed(2);
const EY = (32 - R * Math.sin(END)).toFixed(2);

/** The mark on its rounded tile (viewBox 64 × 64). Plain SVG with no hooks, so link previews can draw it too. */
export function Logo({ className, tile = "var(--el-fg)", ink = "var(--el-bg)" }: { className?: string; tile?: string; ink?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <rect width={64} height={64} rx={14} fill={tile} />
      <path d={`M${32 - R} 32H${32 + R}A${R} ${R} 0 1 0 ${EX} ${EY}`} fill="none" stroke={ink} strokeWidth={8} strokeLinejoin="round" />
      <circle cx={EX} cy={EY} r={6.5} fill={ink} />
    </svg>
  );
}
