import type { Metadata } from "next";
import { GradientStudio } from "@/components/tools/gradient-studio";
import { GRADIENT_PRESETS } from "@/registry/dahomey/ui/lumieres/gradient-presets";

export async function generateMetadata({ params }: PageProps<"/[locale]/outils/degrades">): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en"
    ? {
        title: "Gradient studio · Dahomey Design",
        description: `Linear, radial, conic and animated mesh gradients: colour stops, harmonious random colours, palettes and images, CSS, Tailwind and JSX copy, PNG and JSON export. ${GRADIENT_PRESETS.length} ready gradients.`,
      }
    : {
        title: "Studio de dégradés · Dahomey Design",
        description: `Dégradés linéaires, radiaux, coniques et maillés animés : arrêts de couleur, tirage harmonieux, palettes et images, copie CSS, Tailwind et JSX, export PNG et JSON. ${GRADIENT_PRESETS.length} dégradés prêts.`,
      };
}

export default function DegradesPage() {
  return <GradientStudio />;
}
