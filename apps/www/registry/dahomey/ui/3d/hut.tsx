"use client";

import { Model3D, type Model3DProps } from "@/components/dahomey/model-3d/model-3d";

/** The "hut" model of the Dahomey 3D collection: a meshopt .glb and its picture, served with CORS. */
export const HUT_3D_SRC = "https://design.dahomey.dev/3d/hut.glb";
export const HUT_3D_PICTURE = "https://design.dahomey.dev/3d/hut.png";

/** Case ronde, drawn live in the theme's colours; it plays its gesture on hover, focus or tap. */
export function Hut3D({ label = "Case ronde", ...props }: Omit<Model3DProps, "src">) {
  return <Model3D src={HUT_3D_SRC} fallbackSrc={HUT_3D_PICTURE} label={label} {...props} />;
}
