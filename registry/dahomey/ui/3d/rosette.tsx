"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "rosette" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const ROSETTE_3D_SRC = "https://design.dahomey.dev/3d/rosette.glb";
export const ROSETTE_3D_PICTURE = "https://design.dahomey.dev/3d/rosette.png";

/** Rosette Dahomey, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Rosette3D({ label = "Rosette Dahomey", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={ROSETTE_3D_SRC} fallbackSrc={ROSETTE_3D_PICTURE} label={label} {...props} />;
}
