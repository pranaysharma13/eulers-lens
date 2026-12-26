import { notFound } from "next/navigation";
import { GLYPH_H, GLYPH_W } from "@/components/glyph/kit";
import { conceptGlyph } from "@/lib/concepts/glyphs";
import { CONCEPT_METAS, getConceptMeta } from "@/lib/concepts/registry";
import { LEVELS } from "@/lib/concepts/types";
import { OG_SIZE, OgBrand, ogImage } from "@/lib/og/image";
import { hex, svgUri } from "@/lib/og/svg";

/** Link preview image for a concept page: its level, title and library picture. Drawn at build time from the registry. */
export const alt = "The concept's title beside its picture from the Euler's Lens library.";
export const size = OG_SIZE;
export const contentType = "image/png";

export const dynamicParams = false;

export function generateStaticParams() {
  return CONCEPT_METAS.map((m) => ({ slug: m.slug }));
}

const PIC_W = 510;
const PIC_H = (PIC_W * GLYPH_H) / GLYPH_W;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const meta = getConceptMeta(slug);
  if (!meta) notFound();
  return ogImage(
    <div style={{ display: "flex", flex: 1, justifyContent: "space-between", padding: 56 }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 500 }}>
        {await OgBrand({ size: 40 })}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 26, color: hex("muted") }}>{LEVELS.find((l) => l.id === meta.level)?.name}</div>
          <div style={{ fontFamily: "Serif", fontSize: meta.title.length > 40 ? 64 : 76, lineHeight: 1, letterSpacing: -1.5 }}>{meta.title.replaceAll("'", "’")}</div>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 540,
          background: hex("surface"),
          border: `2px solid ${hex("border")}`,
          borderRadius: 32,
        }}
      >
        <img src={await svgUri(conceptGlyph(slug), PIC_W, PIC_H)} width={PIC_W} height={PIC_H} alt="" />
      </div>
    </div>,
  );
}
