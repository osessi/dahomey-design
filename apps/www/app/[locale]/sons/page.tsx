import type { Metadata } from "next";
import { SoundCatalogue } from "@/components/sounds/sound-catalogue";
import { readSoundSummary } from "@/lib/sounds/server";

const nf = new Intl.NumberFormat("fr-FR");

export function generateMetadata(): Metadata {
  const summary = readSoundSummary();
  return {
    title: "Sons",
    description: summary
      ? `${nf.format(summary.total)} sons libres (CC0) d'interface, d'impacts, de pas, de jingles et de voix : à écouter, télécharger en MP3 ou installer avec useSound.`
      : "Les sons de Dahomey Design.",
  };
}

export default function SonsPage() {
  const summary = readSoundSummary();
  if (!summary) {
    return <p className="px-4 pt-10 text-base text-muted-foreground">Les sons ne sont pas encore générés (node scripts/sounds/build.mjs).</p>;
  }
  return (
    <SoundCatalogue
      version={summary.v}
      total={summary.total}
      categories={summary.categories}
      credits={{ packs: summary.packs, source: summary.source }}
    />
  );
}
