"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "djembe" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const DJEMBE_3D_SRC = "https://design.dahomey.dev/3d/djembe.glb";
export const DJEMBE_3D_PICTURE = "https://design.dahomey.dev/3d/djembe.png";

/** Djembé, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Djembe3D({ label = "Djembé", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={DJEMBE_3D_SRC} fallbackSrc={DJEMBE_3D_PICTURE} label={label} {...props} />;
}
