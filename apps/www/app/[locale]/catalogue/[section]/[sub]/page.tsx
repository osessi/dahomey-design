import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ImportedCatalogue } from "@/components/imported/catalogue";
import { getLabel } from "@/i18n/labels";
import { isLocale } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/metadata";
import { itemParams } from "@/i18n/static";
import { usagePage, usagePages } from "@/lib/usage/server";

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return itemParams(params, usagePages());
}

export async function generateMetadata({ params }: PageProps<"/[locale]/catalogue/[section]/[sub]">): Promise<Metadata> {
  const { section, sub, locale } = await params;
  const page = await usagePage(section, sub);
  if (!page || !isLocale(locale)) return {};
  const tr = await getLabel(locale);
  const t = await getTranslations({ locale, namespace: "collection" });
  const title = tr(page.meta.page.title, page.meta.id);
  const lead = t("usageLead", { collections: (page.meta.credits?.length ?? 0) + (page.house.length ? 1 : 0) });
  return pageMetadata(locale, `/catalogue/${section}/${sub}`, { title: `${title} · Dahomey Design`, description: `${page.meta.count} ${lead}` });
}

/** One usage sub-section of the sidebar: its items gathered from every collection, each keeping its own page and licence. */
export default async function UsagePage({ params }: PageProps<"/[locale]/catalogue/[section]/[sub]">) {
  const { section, sub } = await params;
  const page = await usagePage(section, sub);
  if (!page) notFound();
  return <ImportedCatalogue meta={page.meta} house={page.house} />;
}
