import { notFound } from "next/navigation";
import { ComponentDetail } from "@/components/ComponentDetail";
import { CATALOG, bySlug } from "@/lib/catalog";

export function generateStaticParams() {
  return CATALOG.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = bySlug(slug);
  if (!c) return { title: "kinetic" };
  const description = `${c.name}: a free, open source animated ${c.category.toLowerCase().replace(/s$/, "")} component. One HTML file, no dependencies, no sign up. Copy it, download it, or let your agent add it with the Kinetic MCP.`;
  return { title: `${c.name} · kinetic`, description, alternates: { canonical: `/components/${c.slug}` }, openGraph: { title: `${c.name} · kinetic`, description, url: `/components/${c.slug}` } };
}

export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!bySlug(slug)) notFound();
  return <ComponentDetail slug={slug} />;
}
