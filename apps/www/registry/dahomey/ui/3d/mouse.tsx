"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "mouse" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const MOUSE_3D_SRC = "https://design.dahomey.dev/3d/mouse.glb";
export const MOUSE_3D_PICTURE = "https://design.dahomey.dev/3d/mouse.png";

/** Souris, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Mouse3D({ label = "Souris", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={MOUSE_3D_SRC} fallbackSrc={MOUSE_3D_PICTURE} label={label} {...props} />;
}
