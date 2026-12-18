import type { Metadata } from "next";
import { DgCatalogue } from "@/components/diagrams/dg-catalogue";
import { DIAGRAM_COUNT } from "@/lib/diagrams/count";

export const metadata: Metadata = {
  title: "Diagrammes · Dahomey Design",
  description: `${DIAGRAM_COUNT} diagrammes au trait animés et interactifs pour pages d'accueil et documentations : agents IA, architecture, DevOps, données, produit, intégrations, feuilles de route.`,
};

export default function DiagrammesPage() {
  return <DgCatalogue />;
}
