"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "cowrie" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const COWRIE_3D_SRC = "https://design.dahomey.dev/3d/cowrie.glb";
export const COWRIE_3D_PICTURE = "https://design.dahomey.dev/3d/cowrie.png";

/** Cauri, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Cowrie3D({ label = "Cauri", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={COWRIE_3D_SRC} fallbackSrc={COWRIE_3D_PICTURE} label={label} {...props} />;
}
