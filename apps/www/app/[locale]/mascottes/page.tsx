import type { Metadata } from "next";
import { MascotsPage } from "@/components/mascots/mascots-page";
import { MASCOTS } from "@/lib/mascots/catalog";
import { MASCOT_MATERIALS, MASCOT_MOODS } from "@/registry/dahomey/ui/mascot/types";

export const metadata: Metadata = {
  title: "Mascottes · Dahomey Design",
  description: `Des mascottes vivantes dessinées en temps réel par WebGL : ${MASCOTS.length} personnages, ${MASCOT_MATERIALS.length} matières (peluche, terre cuite, céramique émaillée, feutre) et ${MASCOT_MOODS.length} humeurs, en React ou en PNG, aux couleurs de ton thème.`,
};

export default function Mascottes() {
  return <MascotsPage />;
}
