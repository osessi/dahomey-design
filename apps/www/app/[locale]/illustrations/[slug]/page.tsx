import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IlluItemView } from "@/components/illustrations/illu-item-view";
import { isLocale } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/metadata";
import { itemParams } from "@/i18n/static";
import { findIllustration } from "@/lib/illustrations/server";
import type { IlluIndexEntry } from "@/lib/illustrations/types";
import { itemPageNeighbours, itemPageSlugs } from "@/lib/item-pages/families";
import "@/components/site/item-page.css";

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return itemParams(params, itemPageSlugs("illustrations"));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/illustrations/[slug]">): Promise<Metadata> {
  const { slug, locale } = await params;
  const around = itemPageNeighbours("illustrations", slug);
  if (!around || !isLocale(locale)) return {};
  return pageMetadata(locale, around.entry.href, { title: `${around.entry.title} · Illustrations libres · Dahomey Design`, description: around.entry.description });
}

export default async function IlluItemPage({ params }: PageProps<"/[locale]/illustrations/[slug]">) {
  const { slug } = await params;
  const around = itemPageNeighbours("illustrations", slug);
  // The drawing's generated data (pnpm illustrations): its ratio and accent colours.
  const entry = around && findIllustration(slug);
  if (!around || !entry) notFound();
  const thumbs: Record<string, IlluIndexEntry> = {};
  for (const r of around.related) {
    const found = findIllustration(r.href.slice(r.href.lastIndexOf("/") + 1));
    if (found) thumbs[r.href] = found;
  }
  return <IlluItemView entry={entry} around={around} thumbs={thumbs} />;
}
