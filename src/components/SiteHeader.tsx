import Link from "next/link";
import { Logo } from "@/components/Logo";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
        <Link href="/" className="flex items-center gap-2 font-serif text-2xl leading-none tracking-tight">
          <Logo className="size-6" />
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
