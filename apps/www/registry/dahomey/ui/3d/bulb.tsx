"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "bulb" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const BULB_3D_SRC = "https://design.dahomey.dev/3d/bulb.glb";
export const BULB_3D_PICTURE = "https://design.dahomey.dev/3d/bulb.png";

/** Ampoule, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Bulb3D({ label = "Ampoule", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={BULB_3D_SRC} fallbackSrc={BULB_3D_PICTURE} label={label} {...props} />;
}
