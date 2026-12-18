import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DgDetail } from "@/components/diagrams/dg-detail";
import { DIAGRAM_META } from "@/lib/diagrams/meta";
import { itemParams } from "@/i18n/static";

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return itemParams(params, DIAGRAM_META.map((d) => ({ slug: d.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const meta = DIAGRAM_META.find((d) => d.slug === slug);
  return meta ? { title: `${meta.title} · Diagrammes · Dahomey Design`, description: meta.description } : {};
}

export default async function DiagramPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!DIAGRAM_META.some((d) => d.slug === slug)) notFound();
  return <DgDetail slug={slug} />;
}
