// How the binomial and normal pages write a share. Pure, so Node can check it.

import { fmt } from "@/lib/format";
import { percentOf } from "@/lib/math/exact";

/** An exact share: "= 37.5%", "≈ 24.61%". A tiny or huge one is a bound, never "≈ 0%" or "≈ 100%". */
export function exactShare(f: { num: bigint; den: bigint; value: number }): string {
  return edge(f.value, f.num === BigInt(0) || f.num === f.den) ?? percentOf(f).full;
}

/** A computed share, always rounded: "≈ 68.27%". */
export const roundedShare = (v: number): string => edge(v, false) ?? `≈ ${fmt(100 * v).text}%`;

function edge(v: number, exact: boolean): string | null {
  if (exact) return null;
  return v < 0.0001 ? "under 0.01%" : v > 0.9999 ? "over 99.99%" : null;
}
