import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BotItemView } from "@/components/bots/bot-item-view";
import { isLocale } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/metadata";
import { itemParams } from "@/i18n/static";
import { itemPageNeighbours, itemPageSlugs } from "@/lib/item-pages/families";
import "@/components/site/item-page.css";

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return itemParams(params, itemPageSlugs("bots"));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/bots/[slug]">): Promise<Metadata> {
  const { slug, locale } = await params;
  const around = itemPageNeighbours("bots", slug);
  if (!around || !isLocale(locale)) return {};
  return pageMetadata(locale, around.entry.href, { title: `${around.entry.title} · Bots · Dahomey Design`, description: around.entry.description });
}

export default async function BotItemPage({ params }: PageProps<"/[locale]/bots/[slug]">) {
  const { slug } = await params;
  const around = itemPageNeighbours("bots", slug);
  if (!around) notFound();
  return <BotItemView around={around} />;
}
