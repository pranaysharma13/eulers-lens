import { Axis, GlyphSvg, frame } from "@/components/glyph/kit";
import { cssVar } from "@/lib/palette";

/** f(x) = 1 + 0.5 sin x + 0.1x on [0, 6], with 6 midpoint rectangles of width 1. */
const f = (x: number) => 1 + 0.5 * Math.sin(x) + 0.1 * x;
const F = frame(-0.3, 6.3, -0.2, 2.3, { square: false });

export function Glyph({ className }: { className?: string }) {
  return (
    <GlyphSvg className={className}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const h = f(i + 0.5);
        return (
          <path
            key={i}
            d={F.poly([[i, 0], [i, h], [i + 1, h], [i + 1, 0]], true)}
            fill={cssVar("area")}
            fillOpacity={0.22}
            stroke={cssVar("area")}
            strokeWidth={1.5}
          />
        );
      })}
      <path d={F.plot(f, 0, 6)} fill="none" stroke={cssVar("curve")} strokeWidth={3} />
      <Axis x1={F.X(-0.3)} y1={F.Y(0)} x2={F.X(6.3)} y2={F.Y(0)} />
    </GlyphSvg>
  );
}
