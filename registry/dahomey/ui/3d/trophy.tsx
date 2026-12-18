"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "trophy" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const TROPHY_3D_SRC = "https://design.dahomey.dev/3d/trophy.glb";
export const TROPHY_3D_PICTURE = "https://design.dahomey.dev/3d/trophy.png";

/** Trophée, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Trophy3D({ label = "Trophée", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={TROPHY_3D_SRC} fallbackSrc={TROPHY_3D_PICTURE} label={label} {...props} />;
}
