import { notFound } from "next/navigation";
import { ComponentDetail } from "@/components/ComponentDetail";
import { CATALOG, bySlug } from "@/lib/catalog";

export function generateStaticParams() {
  return CATALOG.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = bySlug(slug);
  return { title: c ? `${c.name} · kinetic` : "kinetic" };
}

export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!bySlug(slug)) notFound();
  return <ComponentDetail slug={slug} />;
}
