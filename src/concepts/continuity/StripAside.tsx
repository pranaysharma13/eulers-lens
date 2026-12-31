"use client";

import dynamic from "next/dynamic";
import { WhenSeen } from "@/components/theory/WhenSeen";

// The picture's code is loaded only when Going deeper is open and the picture comes into view.
const StripPicture = dynamic(() => import("./StripPicture"), { ssr: false });

export function StripAside() {
  return (
    <WhenSeen className="min-h-[30rem]" testId="strip-aside">
      {() => <StripPicture />}
    </WhenSeen>
  );
}
