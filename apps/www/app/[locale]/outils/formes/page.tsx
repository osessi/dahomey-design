import type { Metadata } from "next";
import { ShapeStudio } from "@/components/tools/shape-studio";
import { SHAPE_NAMES } from "@/registry/dahomey/ui/shape-art/shapes";

export const metadata: Metadata = {
  title: "Studio de formes · Dahomey Design",
  description: `${SHAPE_NAMES.length} silhouettes organiques, géométriques, du Dahomey et du Fa : couleurs du thème, ombre portée, contour arrière, respiration, export SVG, PNG et React.`,
};

export default function FormesPage() {
  return <ShapeStudio />;
}
