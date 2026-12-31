"use client";

import dynamic from "next/dynamic";
import { WhenSeen } from "@/components/theory/WhenSeen";

// The picture's code is loaded only when Going deeper is open and the picture comes into view.
const ZoomPicture = dynamic(() => import("./ZoomPicture"), { ssr: false });

export function ZoomAside() {
  return (
    <WhenSeen className="min-h-[26rem]" testId="zoom-aside">
      {() => <ZoomPicture />}
    </WhenSeen>
  );
}
