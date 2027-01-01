"use client";

import dynamic from "next/dynamic";
import { WhenSeen } from "@/components/theory/WhenSeen";

const BalancePicture = dynamic(() => import("./BalancePicture"), { ssr: false });

/** Loads the picture only once "Going deeper" is open and the aside is near the screen. */
export function BalanceAside() {
  return (
    <WhenSeen className="min-h-[28rem]" testId="balance-aside">
      {() => <BalancePicture />}
    </WhenSeen>
  );
}
