import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl items-center px-4 py-3">
        <Link href="/" className="text-lg font-semibold tracking-tight hover:text-accent">
          Euler&rsquo;s Lens
        </Link>
      </div>
    </header>
  );
}
