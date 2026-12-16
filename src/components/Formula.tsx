import katex from "katex";
import { useMemo } from "react";
import { KATEX_PLACEHOLDERS, PALETTE_NAMES, type PaletteName } from "@/lib/palette";

export type ColorFn = (name: PaletteName, tex: string) => string;

interface FormulaProps {
  /** TeX, or a function that receives c(name, tex) to color parts of the formula. */
  tex: string | ((c: ColorFn) => string);
  display?: boolean;
  className?: string;
}

const color: ColorFn = (name, tex) => `\\textcolor{${KATEX_PLACEHOLDERS[name]}}{${tex}}`;

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const REPLACERS = PALETTE_NAMES.map((name) => ({
  style: new RegExp(`color:\\s*${escapeRe(KATEX_PLACEHOLDERS[name])}`, "gi"),
  mathml: new RegExp(`\\s*mathcolor="${escapeRe(KATEX_PLACEHOLDERS[name])}"`, "gi"),
  // The TeX source is kept in the MathML <annotation>; drop the color command there
  // and keep its braced group, which is still valid TeX.
  annotation: new RegExp(`\\\\textcolor\\{${escapeRe(KATEX_PLACEHOLDERS[name])}\\}`, "gi"),
  name,
}));

const ANY_PLACEHOLDER = new RegExp(
  PALETTE_NAMES.map((n) => escapeRe(KATEX_PLACEHOLDERS[n].slice(1))).join("|"),
  "i",
);

/** Exported for QA scripts. */
export function renderFormula(tex: string, display: boolean): string {
  let html = katex.renderToString(tex, {
    displayMode: display,
    output: "htmlAndMathml",
    trust: false,
    throwOnError: false,
    strict: "warn",
  });
  for (const r of REPLACERS) {
    // Visible HTML: placeholder → CSS variable, so formulas follow light/dark.
    html = html.replace(r.style, `color:var(--el-${r.name})`);
    // MathML is for screen readers; color carries no meaning there. Never put var() in mathcolor.
    html = html.replace(r.mathml, "");
    html = html.replace(r.annotation, "");
  }
  if (process.env.NODE_ENV !== "production" && ANY_PLACEHOLDER.test(html)) {
    console.warn("Formula: a KaTeX color placeholder survived post-processing", tex);
  }
  return html;
}

/** KaTeX formula. Only put numbers we formatted ourselves into TeX, never user text. */
export function Formula({ tex, display = false, className }: FormulaProps) {
  const source = typeof tex === "string" ? tex : tex(color);
  const html = useMemo(() => renderFormula(source, display), [source, display]);
  const Tag = display ? "div" : "span";
  return (
    <Tag
      className={["el-formula", className].filter(Boolean).join(" ")}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
