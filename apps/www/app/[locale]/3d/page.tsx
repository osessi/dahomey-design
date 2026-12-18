import type { Metadata } from "next";
import { ModelsPage } from "@/components/model-3d/models-page";
import { MODEL_3D_COUNT } from "@/lib/model-3d/count";

export const metadata: Metadata = {
  title: "Objets 3D · Dahomey Design",
  description: `${MODEL_3D_COUNT} objets 3D interactifs modélisés dans Blender et dessinés en direct par WebGL, aux couleurs de ton thème : en React, en .glb, en PNG ou en ligne de commande.`,
};

export default function ObjetsPage() {
  return <ModelsPage />;
}
