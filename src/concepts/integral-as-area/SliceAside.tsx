"use client";

import dynamic from "next/dynamic";
import { WhenSeen } from "@/components/theory/WhenSeen";

// The picture's code is loaded only when Going deeper is open and the picture comes into view.
const SlicePicture = dynamic(() => import("./SlicePicture"), { ssr: false });

export function SliceAside() {
  return (
    <WhenSeen className="min-h-[26rem]" testId="slice-aside">
      {() => <SlicePicture />}
    </WhenSeen>
  );
}
