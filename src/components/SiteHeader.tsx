import Link from "next/link";

/** A small lens: two arcs with the optical axis through them. Decorative. */
export function LensMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 30 20" aria-hidden="true" className={className}>
      <path d="M15 1.5C7 4 7 16 15 18.5C23 16 23 4 15 1.5Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M1 10H29" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2.5" />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
        <Link href="/" className="flex items-center gap-2 font-serif text-2xl leading-none tracking-tight">
          <LensMark className="h-5 w-7.5" />
          Euler&rsquo;s Lens
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1">
          <Link href="/learn" className="inline-flex min-h-9 items-center rounded-full px-3 text-sm text-muted hover:text-fg pointer-coarse:min-h-11">
            Learn
          </Link>
          <Link
            href="/learn#search"
            className="inline-flex min-h-9 items-center rounded-full bg-accent px-4 text-sm font-medium text-on-accent hover:opacity-90 pointer-coarse:min-h-11"
          >
            Search
          </Link>
        </nav>
      </div>
    </header>
  );
}
