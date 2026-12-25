import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactElement } from "react";

/**
 * Turns the site's own SVG drawings into images a link preview can hold. Runs at build time only.
 * The image maker knows no CSS variables, so var(--el-…) becomes the light theme's hex value,
 * read from globals.css so that file stays the single source of every color.
 */
const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
const light = css.slice(css.indexOf(":root {"), css.indexOf("@media (prefers-color-scheme: dark)"));
const HEX = new Map([...light.matchAll(/--el-([\w-]+):\s*(#[0-9a-f]{6})\b/gi)].map((m) => [m[1], m[2]]));

/** The light theme's hex value for a token, e.g. hex("fg"). */
export function hex(token: string): string {
  const v = HEX.get(token);
  if (!v) throw new Error(`No hex value for --el-${token} in globals.css`);
  return v;
}

/** An <svg> element (plain, no hooks) as a data URI, drawn at width × height. */
export async function svgUri(el: ReactElement, width: number, height: number): Promise<string> {
  // Next refuses a static import of react-dom/server in app code; a dynamic one is fine.
  const { renderToStaticMarkup } = await import("react-dom/server");
  const markup = renderToStaticMarkup(el)
    .replace(/var\(--el-([\w-]+)\)/g, (_, token: string) => hex(token))
    .replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" `);
  return `data:image/svg+xml;base64,${Buffer.from(markup).toString("base64")}`;
}
