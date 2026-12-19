import type { Metadata } from "next";
import { Library } from "@/components/library/Library";
import { getConceptsByLevel } from "@/lib/concepts/registry";

export const metadata: Metadata = {
  title: "Library",
  description: "Every concept on Euler's Lens, by level, with search.",
};

export default function LearnPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 pt-10 pb-8 sm:pt-14">
      <header className="flex flex-col gap-3">
        <p className="el-label">[ The library ]</p>
        <h1 className="font-serif text-5xl leading-[1.02] tracking-tight sm:text-6xl">
          Pick a concept off the <em>shelf</em>.
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-muted">
          Every concept so far, from the coordinate plane up. Each one is a page you can play with.
        </p>
      </header>
      <Library levels={getConceptsByLevel()} />
    </div>
  );
}
