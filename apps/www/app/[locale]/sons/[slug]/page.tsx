import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SoundItemView } from "@/components/sounds/sound-item-view";
import { isLocale } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/metadata";
import { itemParams } from "@/i18n/static";
import { itemPageNeighbours, itemPageSlugs } from "@/lib/item-pages/families";
import { findSound, readSoundIndex } from "@/lib/sounds/server";
import "@/components/site/item-page.css";

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return itemParams(params, itemPageSlugs("sons"));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/sons/[slug]">): Promise<Metadata> {
  const { slug, locale } = await params;
  const around = itemPageNeighbours("sons", slug);
  if (!around || !isLocale(locale)) return {};
  // The sons layout adds « · Dahomey Design ».
  return pageMetadata(locale, around.entry.href, { title: `${around.entry.title} · Sons`, description: around.entry.description });
}

export default async function SoundItemPage({ params }: PageProps<"/[locale]/sons/[slug]">) {
  const { slug } = await params;
  const around = itemPageNeighbours("sons", slug);
  const index = readSoundIndex();
  const sound = findSound(slug);
  if (!around || !index || !sound) notFound();
  const { name, repo, license } = index.source;
  return (
    <SoundItemView
      around={around}
      sound={sound}
      category={index.categories[sound.cat]?.fr ?? ""}
      pack={index.packs[sound.pack]}
      source={{ name, repo, license }}
    />
  );
}
