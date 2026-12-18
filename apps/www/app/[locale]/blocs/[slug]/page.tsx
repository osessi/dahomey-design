import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlockItemView } from "@/components/blocks/block-item-view";
import { consumerSource } from "@/components/site/consumer-paths";
import { highlightLines } from "@/components/site/highlight";
import { isLocale } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/metadata";
import { itemParams } from "@/i18n/static";
import { BLOCKS } from "@/lib/blocks/catalog";
import { itemPageNeighbours, itemPageSlugs } from "@/lib/item-pages/families";
import "@/components/site/item-page.css";

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return itemParams(params, itemPageSlugs("blocs"));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/blocs/[slug]">): Promise<Metadata> {
  const { slug, locale } = await params;
  const around = itemPageNeighbours("blocs", slug);
  if (!around || !isLocale(locale)) return {};
  return pageMetadata(locale, around.entry.href, { title: `${around.entry.title} · Blocs · Dahomey Design`, description: around.entry.description });
}

export default async function BlockItemPage({ params }: PageProps<"/[locale]/blocs/[slug]">) {
  const { slug } = await params;
  const around = itemPageNeighbours("blocs", slug);
  const block = BLOCKS.find((b) => b.slug === slug);
  if (!around || !block) notFound();
  // Read at build time only (the page is static).
  const code = consumerSource(await readFile(path.join(/* turbopackIgnore: true */ process.cwd(), "registry/dahomey/ui", block.file), "utf8"));
  return <BlockItemView source={{ slug, code, lines: highlightLines(code, block.file), target: `components/dahomey/${block.file}` }} around={around} />;
}
