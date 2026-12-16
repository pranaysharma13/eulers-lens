import type { ConceptMeta } from "./types";

/** Case-insensitive match on title, summary and tags. Empty query matches everything. */
export function searchConcepts<M extends ConceptMeta>(metas: readonly M[], query: string): M[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...metas];
  return metas.filter(
    (m) =>
      m.title.toLowerCase().includes(q) ||
      m.summary.toLowerCase().includes(q) ||
      m.tags.some((t) => t.toLowerCase().includes(q)),
  );
}
