"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "smartphone" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const SMARTPHONE_3D_SRC = "https://design.dahomey.dev/3d/smartphone.glb";
export const SMARTPHONE_3D_PICTURE = "https://design.dahomey.dev/3d/smartphone.png";

/** Smartphone, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Smartphone3D({ label = "Smartphone", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={SMARTPHONE_3D_SRC} fallbackSrc={SMARTPHONE_3D_PICTURE} label={label} {...props} />;
}
