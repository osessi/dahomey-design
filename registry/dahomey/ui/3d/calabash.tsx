"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "calabash" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const CALABASH_3D_SRC = "https://design.dahomey.dev/3d/calabash.glb";
export const CALABASH_3D_PICTURE = "https://design.dahomey.dev/3d/calabash.png";

/** Calebasse, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Calabash3D({ label = "Calebasse", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={CALABASH_3D_SRC} fallbackSrc={CALABASH_3D_PICTURE} label={label} {...props} />;
}
