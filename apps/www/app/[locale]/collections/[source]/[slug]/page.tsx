import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLabel } from "@/i18n/labels";
import { isLocale } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/metadata";
import { importedHref } from "@/lib/imported/href";
import { ImportedDetail } from "@/components/imported/detail";
import { IMPORTED_SOURCES, importedFiles, importedMeta } from "@/lib/imported/source";
import "@/components/site/item-page.css";
import { itemParams } from "@/i18n/static";

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const all = await Promise.all(IMPORTED_SOURCES.map(async (s) => ((await importedMeta(s.route))?.items ?? []).map((i) => ({ source: s.route, slug: i.slug }))));
  return itemParams(params, all.flat());
}

export async function generateMetadata({ params }: PageProps<"/[locale]/collections/[source]/[slug]">): Promise<Metadata> {
  const { source, slug, locale } = await params;
  const meta = await importedMeta(source);
  const item = meta?.items.find((i) => i.slug === slug);
  if (!meta || !item || !isLocale(locale)) return {};
  const tr = await getLabel(locale);
  return pageMetadata(locale, importedHref(source, slug), {
    title: `${item.title} · ${tr(meta.page.title)} · Dahomey Design`,
    description: item.description || tr(meta.page.lead),
  });
}

export default async function ImportedItemPage({ params }: PageProps<"/[locale]/collections/[source]/[slug]">) {
  const { source, slug } = await params;
  const meta = await importedMeta(source);
  const item = meta?.items.find((i) => i.slug === slug);
  if (!meta || !item) notFound();
  const files = await importedFiles(meta, slug);
  const { items, ...rest } = meta;
  const siblings = items.map(({ slug, title, category }) => ({ slug, title, category }));
  return <ImportedDetail meta={{ ...rest, siblings }} item={item} files={files} />;
}
