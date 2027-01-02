"use client";

import dynamic from "next/dynamic";
import { WhenSeen } from "@/components/theory/WhenSeen";

const TwentyQuestions = dynamic(() => import("./TwentyQuestions"), { ssr: false });

/** Loads the game only once "Going deeper" is open and the aside is near the screen. */
export function TwentyAside() {
  return (
    <WhenSeen className="min-h-[17rem]" testId="twenty-aside">
      {() => <TwentyQuestions />}
    </WhenSeen>
  );
}
