import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FaItemView } from "@/components/fa-signs/fa-item-view";
import { isLocale } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/metadata";
import { itemParams } from "@/i18n/static";
import { itemPageNeighbours, itemPageSlugs } from "@/lib/item-pages/families";
import "@/components/site/item-page.css";

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return itemParams(params, itemPageSlugs("signes-du-fa"));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/signes-du-fa/[slug]">): Promise<Metadata> {
  const { slug, locale } = await params;
  const around = itemPageNeighbours("signes-du-fa", slug);
  if (!around || !isLocale(locale)) return {};
  return pageMetadata(locale, around.entry.href, { title: `${around.entry.title} · Signes du Fa · Dahomey Design`, description: around.entry.description });
}

export default async function FaItemPage({ params }: PageProps<"/[locale]/signes-du-fa/[slug]">) {
  const { slug } = await params;
  const around = itemPageNeighbours("signes-du-fa", slug);
  if (!around) notFound();
  return <FaItemView around={around} />;
}
