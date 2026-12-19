"use client";

import { Button } from "@/components/controls/Button";
import { SHOW_IN_EXPLORE_EVENT, type ShowInExploreDetail } from "@/lib/concepts/events";

/** A small client island inside the server-rendered Theory: loads a state into Explore and scrolls there. */
export function ShowInExplore({ slug, state, testId }: { slug: string; state: Record<string, unknown>; testId?: string }) {
  return (
    <Button
      data-testid={testId}
      onClick={() => {
        const detail: ShowInExploreDetail = { slug, state };
        window.dispatchEvent(new CustomEvent(SHOW_IN_EXPLORE_EVENT, { detail }));
      }}
    >
      Show in Explore ↑
    </Button>
  );
}
