import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MascotItemView } from "@/components/mascots/mascot-item-view";
import { isLocale } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/metadata";
import { itemParams } from "@/i18n/static";
import { itemPageNeighbours, itemPageSlugs } from "@/lib/item-pages/families";
import "@/components/site/item-page.css";

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return itemParams(params, itemPageSlugs("mascottes"));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/mascottes/[slug]">): Promise<Metadata> {
  const { slug, locale } = await params;
  const around = itemPageNeighbours("mascottes", slug);
  if (!around || !isLocale(locale)) return {};
  return pageMetadata(locale, around.entry.href, { title: `${around.entry.title} · Mascottes · Dahomey Design`, description: around.entry.description });
}

export default async function MascotItemPage({ params }: PageProps<"/[locale]/mascottes/[slug]">) {
  const { slug } = await params;
  const around = itemPageNeighbours("mascottes", slug);
  if (!around) notFound();
  return <MascotItemView slug={slug} around={around} />;
}
