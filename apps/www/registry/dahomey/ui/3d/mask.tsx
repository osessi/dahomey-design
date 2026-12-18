"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "mask" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const MASK_3D_SRC = "https://design.dahomey.dev/3d/mask.glb";
export const MASK_3D_PICTURE = "https://design.dahomey.dev/3d/mask.png";

/** Masque géométrique, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Mask3D({ label = "Masque géométrique", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={MASK_3D_SRC} fallbackSrc={MASK_3D_PICTURE} label={label} {...props} />;
}
