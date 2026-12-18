"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "padlock" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const PADLOCK_3D_SRC = "https://design.dahomey.dev/3d/padlock.glb";
export const PADLOCK_3D_PICTURE = "https://design.dahomey.dev/3d/padlock.png";

/** Cadenas, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Padlock3D({ label = "Cadenas", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={PADLOCK_3D_SRC} fallbackSrc={PADLOCK_3D_PICTURE} label={label} {...props} />;
}
