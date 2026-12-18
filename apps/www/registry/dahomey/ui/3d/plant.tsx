"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "plant" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const PLANT_3D_SRC = "https://design.dahomey.dev/3d/plant.glb";
export const PLANT_3D_PICTURE = "https://design.dahomey.dev/3d/plant.png";

/** Plante, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Plant3D({ label = "Plante", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={PLANT_3D_SRC} fallbackSrc={PLANT_3D_PICTURE} label={label} {...props} />;
}
