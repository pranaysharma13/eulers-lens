import Link from "next/link";
import { Fragment } from "react";
import { getConceptsByLevel } from "@/lib/concepts/registry";

/** "A, B or C" */
function joinOr(items: { id: string; name: string }[]) {
  return items.map((l, i) => (
    <Fragment key={l.id}>
      {i === 0 ? "" : i === items.length - 1 ? " or " : ", "}
      <Link href={`/learn#level-${l.id}`} className="underline decoration-1 underline-offset-4 hover:decoration-2">
        {l.name.toLowerCase()}
      </Link>
    </Fragment>
  ));
}

/** Sentence-style navigation, then a large serif wordmark. Levels without concepts are left out. */
export function SiteFooter() {
  const levels = getConceptsByLevel().filter((l) => l.concepts.length > 0);
  return (
    <footer className="mt-16 overflow-hidden border-t border-border">
      <div className="mx-auto max-w-6xl px-4 pt-12">
        <p className="max-w-3xl font-serif text-2xl leading-snug sm:text-3xl">
          Start with {joinOr(levels)}, or{" "}
          <Link href="/learn#search" className="underline decoration-1 underline-offset-4 hover:decoration-2">
            search every concept
          </Link>
          . More levels are on their way.
        </p>
        <p aria-hidden="true" className="mt-10 -mb-[0.12em] text-center font-serif text-[clamp(4rem,16vw,15rem)] leading-[0.8] tracking-[-0.035em] whitespace-nowrap select-none">
          Euler&rsquo;s Lens
        </p>
      </div>
    </footer>
  );
}
