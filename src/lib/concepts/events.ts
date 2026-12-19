/** Window event a "Show in Explore" button sends; the concept's playground listens for it. */
export const SHOW_IN_EXPLORE_EVENT = "el:show-in-explore";

export interface ShowInExploreDetail {
  slug: string;
  /** Merged over the concept's initial state, then normalized. */
  state: Record<string, unknown>;
}
