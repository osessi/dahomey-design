import type { Metadata } from "next";
import { MoCatalogue } from "@/components/motion/mo-catalogue";
import { MOTION_COUNT } from "@/lib/motion/count";
import { motionMainSources } from "@/lib/motion/source";

export const metadata: Metadata = {
  title: "Animations · Dahomey Design",
  description: `${MOTION_COUNT} animations et transitions sur Motion : apparitions, texte, nombres, défilement, curseur, transitions de page, chargement et IA. Toutes respectent le mouvement réduit.`,
};

export default async function AnimationsPage() {
  return <MoCatalogue sources={await motionMainSources()} />;
}
