import { ConceptSearch } from "@/components/ConceptSearch";
import { getConceptsByLevel } from "@/lib/concepts/registry";

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Euler&rsquo;s Lens</h1>
        <p className="max-w-2xl text-lg text-muted">See math move: drag, slide and watch each idea take shape.</p>
      </header>
      <ConceptSearch levels={getConceptsByLevel()} />
    </div>
  );
}
