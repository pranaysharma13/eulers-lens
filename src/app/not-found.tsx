import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-start gap-3 px-4 py-16">
      <h1 className="font-serif text-4xl">Page not found</h1>
      <p className="text-muted">That concept doesn&rsquo;t exist (yet).</p>
      <p className="flex flex-wrap gap-x-4">
        <Link href="/learn" className="underline underline-offset-4">
          Browse the library
        </Link>
        <Link href="/" className="underline underline-offset-4">
          Home
        </Link>
      </p>
    </div>
  );
}
