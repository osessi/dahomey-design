"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "laptop" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const LAPTOP_3D_SRC = "https://design.dahomey.dev/3d/laptop.glb";
export const LAPTOP_3D_PICTURE = "https://design.dahomey.dev/3d/laptop.png";

/** Ordinateur portable, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Laptop3D({ label = "Ordinateur portable", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={LAPTOP_3D_SRC} fallbackSrc={LAPTOP_3D_PICTURE} label={label} {...props} />;
}
