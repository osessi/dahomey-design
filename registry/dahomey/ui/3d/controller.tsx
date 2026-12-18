"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "controller" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const CONTROLLER_3D_SRC = "https://design.dahomey.dev/3d/controller.glb";
export const CONTROLLER_3D_PICTURE = "https://design.dahomey.dev/3d/controller.png";

/** Manette, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Controller3D({ label = "Manette", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={CONTROLLER_3D_SRC} fallbackSrc={CONTROLLER_3D_PICTURE} label={label} {...props} />;
}
