import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConceptShell } from "@/components/ConceptShell";
import { ConceptLoader } from "@/components/ConceptLoader";
import { GoingDeeper } from "@/components/theory/GoingDeeper";
import { TheorySection } from "@/components/theory/TheorySection";
import { THEORIES } from "@/lib/concepts/theories";
import { CONCEPT_METAS, getConceptMeta, isRegisteredSlug } from "@/lib/concepts/registry";

// Unknown slugs are 404s (Cache Components is off, so dynamicParams is available).
export const dynamicParams = false;

export function generateStaticParams() {
  return CONCEPT_METAS.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata(props: PageProps<"/concepts/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const meta = getConceptMeta(slug);
  if (!meta) return {};
  return { title: meta.title, description: meta.summary };
}

export default async function ConceptPage(props: PageProps<"/concepts/[slug]">) {
  const { slug } = await props.params;
  const meta = getConceptMeta(slug);
  if (!meta || !isRegisteredSlug(slug)) notFound();
  const theory = THEORIES[slug];
  return (
    <ConceptShell
      meta={meta}
      theory={theory ? <TheorySection slug={slug} theory={theory} /> : undefined}
      deeper={theory?.deeper ? <GoingDeeper deeper={theory.deeper} /> : undefined}
    >
      <ConceptLoader slug={slug} />
    </ConceptShell>
  );
}
