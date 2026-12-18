import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLabel } from "@/i18n/labels";
import { isLocale } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/metadata";
import { importedHref } from "@/lib/imported/href";
import { ImportedCatalogue } from "@/components/imported/catalogue";
import { IMPORTED_SOURCES, importedMeta } from "@/lib/imported/source";

export const dynamicParams = false;

export function generateStaticParams() {
  return IMPORTED_SOURCES.map((s) => ({ source: s.route }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/collections/[source]">): Promise<Metadata> {
  const { source, locale } = await params;
  const meta = await importedMeta(source);
  if (!meta || !isLocale(locale)) return {};
  const tr = await getLabel(locale);
  return pageMetadata(locale, importedHref(source), { title: `${tr(meta.page.title)} · Dahomey Design`, description: `${meta.count} ${tr(meta.page.lead)}` });
}

export default async function ImportedCataloguePage({ params }: PageProps<"/[locale]/collections/[source]">) {
  const { source } = await params;
  const meta = await importedMeta(source);
  if (!meta) notFound();
  return <ImportedCatalogue meta={meta} />;
}
