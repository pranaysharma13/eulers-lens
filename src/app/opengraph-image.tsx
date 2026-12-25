import { HELIX_ASPECT, HelixPicture } from "@/lib/og/HelixPicture";
import { OG_SIZE, OgBrand, ogImage } from "@/lib/og/image";
import { hex, svgUri } from "@/lib/og/svg";
import { SITE_DESCRIPTION } from "@/lib/site";

/** Link preview image for the home page, and for any page without its own. */
export const alt = "Euler's Lens: look at an idea from every angle. A helix casts three shadows: a circle, a sine wave and a cosine wave.";
export const size = OG_SIZE;
export const contentType = "image/png";

const HELIX_W = 500;
const HELIX_H = Math.round(HELIX_W / HELIX_ASPECT);

export default async function Image() {
  return ogImage(
    <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "space-between", padding: "0 56px" }}>
      <div style={{ display: "flex", flexDirection: "column", width: 560, gap: 36 }}>
        {await OgBrand({ size: 48 })}
        <div style={{ fontFamily: "Serif", fontSize: 92, lineHeight: 0.98, letterSpacing: -2 }}>Look at an idea from every angle.</div>
        <div style={{ fontSize: 30, lineHeight: 1.4, color: hex("muted") }}>{SITE_DESCRIPTION}</div>
      </div>
      <img src={await svgUri(<HelixPicture />, HELIX_W, HELIX_H)} width={HELIX_W} height={HELIX_H} alt="" />
    </div>,
  );
}
