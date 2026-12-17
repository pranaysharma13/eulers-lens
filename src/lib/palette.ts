/**
 * Semantic color names shared by visuals AND formulas.
 * All color values live in one block at the top of src/app/globals.css
 * (light in :root, dark in the prefers-color-scheme block). No hex here.
 */
export const PALETTE_NAMES = [
  "curve",
  "point",
  "input",
  "output",
  "slope",
  "secant",
  "area",
  "basisI",
  "basisJ",
  "grid",
  "vector",
  "highlight",
  "limit",
  "eigen",
] as const;

export type PaletteName = (typeof PALETTE_NAMES)[number];

/** For Mafs, SVG and inline styles. */
export function cssVar(name: PaletteName): string {
  return `var(--el-${name})`;
}

/**
 * KaTeX's \textcolor only accepts hex or color names, never var(--…).
 * Each palette name gets a reserved placeholder hex that Formula swaps for
 * var(--el-<name>) after rendering. These hex values are never shown.
 */
export const KATEX_PLACEHOLDERS: Record<PaletteName, string> = {
  curve: "#01EE01",
  point: "#01EE02",
  input: "#01EE03",
  output: "#01EE04",
  slope: "#01EE05",
  secant: "#01EE06",
  area: "#01EE07",
  basisI: "#01EE08",
  basisJ: "#01EE09",
  grid: "#01EE0A",
  vector: "#01EE0B",
  highlight: "#01EE0C",
  limit: "#01EE0D",
  eigen: "#01EE0E",
};
