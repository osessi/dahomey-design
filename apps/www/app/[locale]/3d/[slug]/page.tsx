import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ModelItemView } from "@/components/model-3d/model-item-view";
import { isLocale } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/metadata";
import { itemParams } from "@/i18n/static";
import { itemPageNeighbours, itemPageSlugs } from "@/lib/item-pages/families";
import "@/components/site/item-page.css";

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return itemParams(params, itemPageSlugs("3d"));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/3d/[slug]">): Promise<Metadata> {
  const { slug, locale } = await params;
  const around = itemPageNeighbours("3d", slug);
  if (!around || !isLocale(locale)) return {};
  return pageMetadata(locale, around.entry.href, { title: `${around.entry.title} · Objets 3D · Dahomey Design`, description: around.entry.description });
}

export default async function ModelItemPage({ params }: PageProps<"/[locale]/3d/[slug]">) {
  const { slug } = await params;
  const around = itemPageNeighbours("3d", slug);
  if (!around) notFound();
  return <ModelItemView slug={slug} around={around} />;
}
