import type { Metadata } from "next";
import { BotsPage } from "@/components/bots/bots-page";
import { BOT_COMBINATIONS, CURATED_BOTS } from "@/lib/bots/curated";
import { formatCount } from "@/lib/bots/labels";

export const metadata: Metadata = {
  title: "Bots · Dahomey Design",
  description: `Des bots vivants en 3D temps réel pour tes agents IA et tes chatbots : ${CURATED_BOTS.length} agents prêts, ${formatCount(BOT_COMBINATIONS)} combinaisons, en React, PNG ou ligne de commande, aux couleurs de ton thème.`,
};

export default function Bots() {
  return <BotsPage />;
}
