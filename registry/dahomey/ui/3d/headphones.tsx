"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "headphones" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const HEADPHONES_3D_SRC = "https://design.dahomey.dev/3d/headphones.glb";
export const HEADPHONES_3D_PICTURE = "https://design.dahomey.dev/3d/headphones.png";

/** Casque audio, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Headphones3D({ label = "Casque audio", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={HEADPHONES_3D_SRC} fallbackSrc={HEADPHONES_3D_PICTURE} label={label} {...props} />;
}
