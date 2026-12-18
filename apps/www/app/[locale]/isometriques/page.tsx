import type { Metadata } from "next";
import { IsoCatalogue } from "@/components/isometric/iso-catalogue";
import { ISO_FIGURE_COUNT } from "@/lib/isometric/count";

export const metadata: Metadata = {
  title: "Isométriques · Dahomey Design",
  description: `${ISO_FIGURE_COUNT} dessins isométriques au trait qui répondent au pointeur : SVG, React ou ligne de commande, en cinq styles et aux couleurs de ton thème.`,
};

export default function IsometriquesPage() {
  return <IsoCatalogue />;
}
