import type { Metadata } from "next";
import { FaCatalogue } from "@/components/fa-signs/fa-catalogue";
import { SIGN_TOTAL } from "@/lib/fa-signs/catalogue";

export const metadata: Metadata = {
  title: "Signes du Fa · Dahomey Design",
  description: `Les ${SIGN_TOTAL} signes du Fa, l'art divinatoire des Fon du Bénin : les seize signes principaux et leurs 240 combinaisons, avec leurs noms fon et yoruba, en SVG, en React ou en ligne de commande.`,
};

export default function SignesDuFaPage() {
  return <FaCatalogue />;
}
