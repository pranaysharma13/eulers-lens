import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactElement } from "react";
import { Logo } from "@/components/Logo";
import { SITE_NAME } from "@/lib/site";
import { hex, svgUri } from "./svg";

/** Size of every link preview image. */
export const OG_SIZE = { width: 1200, height: 630 };

const font = (file: string) => readFile(join(process.cwd(), "src/assets/fonts", file));

/** A 1200 × 630 PNG in the site's paper, ink and typefaces ("Serif" for titles, "Sans" for the rest). */
export async function ogImage(content: ReactElement) {
  const [serif, sans] = await Promise.all([font("InstrumentSerif-Regular.ttf"), font("Geist-Regular.ttf")]);
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: hex("bg"), color: hex("fg"), fontFamily: "Sans" }}>{content}</div>,
    {
      ...OG_SIZE,
      fonts: [
        { name: "Serif", data: serif, weight: 400, style: "normal" },
        { name: "Sans", data: sans, weight: 400, style: "normal" },
      ],
    },
  );
}

/** Logo and name, for the corner of every preview image. */
export async function OgBrand({ size }: { size: number }) {
  const px = Math.round(size * 1.15);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: "Serif", fontSize: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- this is drawn into a PNG, not sent to a browser */}
      <img src={await svgUri(<Logo />, px, px)} width={px} height={px} alt="" />
      {SITE_NAME.replace("'", "’")}
    </div>
  );
}
