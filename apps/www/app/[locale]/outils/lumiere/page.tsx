import type { Metadata } from "next";
import { LightStudio } from "@/components/tools/light-studio";

export async function generateMetadata({ params }: PageProps<"/[locale]/outils/lumiere">): Promise<Metadata> {
  const { locale } = await params;
  return locale === "fr"
    ? { title: "Studio de lumière · Dahomey Design", description: "Règle des rails de lumière en WebGL (éventail, spirale, cosmos, horizon, rayons, faisceaux, ondes) et exporte en PNG, vidéo WebM, JSON ou JSX." }
    : { title: "Light studio · Dahomey Design", description: "Tune WebGL light rails (fan, spiral, cosmos, horizon, rays, beams, waves) and export as PNG, WebM video, JSON or JSX." };
}

export default function LumierePage() {
  return <LightStudio />;
}
