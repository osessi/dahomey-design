"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "rocket" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const ROCKET_3D_SRC = "https://design.dahomey.dev/3d/rocket.glb";
export const ROCKET_3D_PICTURE = "https://design.dahomey.dev/3d/rocket.png";

/** Fusée, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Rocket3D({ label = "Fusée", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={ROCKET_3D_SRC} fallbackSrc={ROCKET_3D_PICTURE} label={label} {...props} />;
}
