import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IsoItemView } from "@/components/isometric/iso-item-view";
import { isLocale } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/metadata";
import { itemParams } from "@/i18n/static";
import { itemPageNeighbours, itemPageSlugs } from "@/lib/item-pages/families";
import "@/components/site/item-page.css";

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return itemParams(params, itemPageSlugs("isometriques"));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/isometriques/[slug]">): Promise<Metadata> {
  const { slug, locale } = await params;
  const around = itemPageNeighbours("isometriques", slug);
  if (!around || !isLocale(locale)) return {};
  return pageMetadata(locale, around.entry.href, { title: `${around.entry.title} · Isométriques · Dahomey Design`, description: around.entry.description });
}

export default async function IsoItemPage({ params }: PageProps<"/[locale]/isometriques/[slug]">) {
  const { slug } = await params;
  const around = itemPageNeighbours("isometriques", slug);
  if (!around) notFound();
  return <IsoItemView slug={slug} around={around} />;
}
